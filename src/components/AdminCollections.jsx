import { useState } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { addDoc, collection, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { compressImageToDataUrl } from '../lib/uploadHelper';

const EMPTY_PROJECT = {
  title: '',
  subtitle: '',
  category: 'Web App',
  year: '2026',
  summary: '',
  highlightsText: '',
  stackText: '',
  imageUrl: '',
  displayUrl: '',
  liveUrl: '',
  repoUrl: '',
  noteWhy: '',
  noteArchitecture: '',
  noteNext: '',
  featured: false,
  order: 10,
};

const EMPTY_JOURNEY = {
  period: '',
  title: '',
  organization: '',
  detail: '',
  type: 'Education',
  order: 10,
};

const EMPTY_BLOG = {
  title: '',
  category: 'Web Dev',
  excerpt: '',
  content: '',
  date: 'Dec 2026',
  readTime: '3 min read',
  published: true,
  order: 10,
};

export function SkillsManager({ skills, onRefresh, onToast }) {
  const [editingId, setEditingId] = useState(null);
  const [category, setCategory] = useState('');
  const [itemsText, setItemsText] = useState('');
  const [order, setOrder] = useState(skills.length + 1);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setCategory('');
    setItemsText('');
    setOrder(skills.length + 1);
  };

  const handleEdit = (s) => {
    setEditingId(s.id);
    setCategory(s.category);
    setItemsText((s.items || []).join(', '));
    setOrder(s.order ?? 1);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      category: category.trim(),
      items: itemsText
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 20),
      order: Number(order) || 1,
    };
    try {
      if (editingId) {
        await setDoc(doc(db, 'skills', editingId), payload);
      } else {
        await addDoc(collection(db, 'skills'), payload);
      }
      await onRefresh();
      reset();
      onToast('Skills saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'skills');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this skill group?')) return;
    try {
      await deleteDoc(doc(db, 'skills', id));
      await onRefresh();
      onToast('Skill group deleted');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `skills/${id}`);
    }
  };

  return (
    <div className="stack-md">
      <form className="card card-pad stack-md" onSubmit={handleSave}>
        <h3 className="section-h2">{editingId ? 'Edit Skill Group' : 'Add Skill Group'}</h3>
        <div className="admin-grid-2">
          <label className="field">
            <span className="field-label">Category Name</span>
            <input className="input" required maxLength={80} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Programming" />
          </label>
          <label className="field">
            <span className="field-label">Display Order</span>
            <input className="input" type="number" min={0} max={10000} value={order} onChange={(e) => setOrder(e.target.value)} />
          </label>
        </div>
        <label className="field">
          <span className="field-label">Skills (comma separated)</span>
          <input className="input" required value={itemsText} onChange={(e) => setItemsText(e.target.value)} placeholder="Java (DSA), JavaScript, Python (Basic)" />
        </label>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-teal btn-sm" disabled={saving}>
            <Plus size={14} /> {editingId ? 'Update Category' : 'Add Category'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline btn-sm" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card card-pad stack-md">
        <h3 className="section-h2">Current Skill Groups</h3>
        {skills.map((s) => (
          <div className="admin-item-row" key={s.id}>
            <div>
              <p style={{ fontWeight: 800, color: 'var(--navy)' }}>
                #{s.order} {s.category}
              </p>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {(s.items || []).join(' · ')}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(s)}>
                <Pencil size={13} /> Edit
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectsManager({ projects, onRefresh, onToast }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [uploadErr, setUploadErr] = useState('');

  const reset = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PROJECT, order: projects.length + 1 });
    setUploadErr('');
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setForm({
      title: p.title || '',
      subtitle: p.subtitle || '',
      category: p.category || 'Web App',
      year: p.year || '2026',
      summary: p.summary || '',
      highlightsText: (p.highlights || []).join('\n'),
      stackText: (p.stack || []).join(', '),
      imageUrl: p.imageUrl || '',
      displayUrl: p.displayUrl || '',
      liveUrl: p.liveUrl || '',
      repoUrl: p.repoUrl || '',
      noteWhy: p.noteWhy || '',
      noteArchitecture: p.noteArchitecture || '',
      noteNext: p.noteNext || '',
      featured: Boolean(p.featured),
      order: p.order ?? 1,
    });
    setUploadErr('');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr('');
    try {
      const dataUrl = await compressImageToDataUrl(file, 1024, 0.78);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      onToast('Screenshot compressed & ready');
    } catch (err) {
      setUploadErr(err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      category: form.category.trim(),
      year: form.year.trim(),
      summary: form.summary.trim(),
      highlights: form.highlightsText.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 12),
      stack: form.stackText.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 20),
      imageUrl: form.imageUrl.trim(),
      displayUrl: form.displayUrl.trim(),
      liveUrl: form.liveUrl.trim(),
      repoUrl: form.repoUrl.trim(),
      noteWhy: form.noteWhy.trim(),
      noteArchitecture: form.noteArchitecture.trim(),
      noteNext: form.noteNext.trim(),
      featured: Boolean(form.featured),
      order: Number(form.order) || 1,
    };
    try {
      if (editingId) {
        await setDoc(doc(db, 'projects', editingId), payload);
      } else {
        await addDoc(collection(db, 'projects'), payload);
      }
      await onRefresh();
      reset();
      onToast('Project saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'projects');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project permanently?')) return;
    try {
      await deleteDoc(doc(db, 'projects', id));
      await onRefresh();
      onToast('Project deleted');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `projects/${id}`);
    }
  };

  return (
    <div className="stack-md">
      <form className="card card-pad stack-md" onSubmit={handleSave}>
        <h3 className="section-h2">{editingId ? 'Edit Project' : 'Add Project'}</h3>
        <div className="admin-grid-2">
          <label className="field">
            <span className="field-label">Title</span>
            <input className="input" required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label className="field">
            <span className="field-label">Subtitle</span>
            <input className="input" maxLength={160} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
          </label>
          <label className="field">
            <span className="field-label">Category</span>
            <input className="input" required maxLength={60} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Web App / React + Firebase / Hackathon" />
          </label>
          <label className="field">
            <span className="field-label">Year &amp; Order</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input className="input" maxLength={20} value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="2026" />
              <input className="input" type="number" min={0} max={10000} value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} style={{ width: '90px' }} />
            </div>
          </label>
        </div>

        <label className="field">
          <span className="field-label">Short Summary</span>
          <textarea className="textarea" required maxLength={600} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
        </label>

        <div className="admin-grid-2">
          <label className="field">
            <span className="field-label">Highlights (one per line)</span>
            <textarea className="textarea" value={form.highlightsText} onChange={(e) => setForm({ ...form, highlightsText: e.target.value })} />
          </label>
          <label className="field">
            <span className="field-label">Tech Stack (comma separated)</span>
            <textarea className="textarea" value={form.stackText} onChange={(e) => setForm({ ...form, stackText: e.target.value })} placeholder="React, Vite, Firebase, Vercel" />
          </label>
        </div>

        <div className="admin-grid-2">
          <label className="field">
            <span className="field-label">Live Demo URL</span>
            <input className="input" type="url" value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} placeholder="https://..." />
          </label>
          <label className="field">
            <span className="field-label">GitHub Repo URL</span>
            <input className="input" type="url" value={form.repoUrl} onChange={(e) => setForm({ ...form, repoUrl: e.target.value })} placeholder="https://github.com/..." />
          </label>
        </div>

        <div className="admin-grid-2">
          <label className="field">
            <span className="field-label">Screenshot URL (or upload below)</span>
            <input className="input" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="/bazaarbook-preview.png or https://..." />
          </label>
          <label className="field">
            <span className="field-label">Browser Bar Label</span>
            <input className="input" maxLength={160} value={form.displayUrl} onChange={(e) => setForm({ ...form, displayUrl: e.target.value })} placeholder="myapp.vercel.app" />
          </label>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Upload Screenshot
            <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem', fontWeight: 600 }}>
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
            Feature on Home page
          </label>
          {uploadErr && <span style={{ color: 'var(--danger)', fontSize: '0.82rem' }}>{uploadErr}</span>}
        </div>

        <div className="admin-grid-2">
          <label className="field">
            <span className="field-label">Case Study — Why I built it</span>
            <textarea className="textarea" maxLength={1500} value={form.noteWhy} onChange={(e) => setForm({ ...form, noteWhy: e.target.value })} />
          </label>
          <label className="field">
            <span className="field-label">Case Study — How it works</span>
            <textarea className="textarea" maxLength={1500} value={form.noteArchitecture} onChange={(e) => setForm({ ...form, noteArchitecture: e.target.value })} />
          </label>
        </div>

        <label className="field">
          <span className="field-label">Case Study — What I&apos;d improve next</span>
          <input className="input" maxLength={1500} value={form.noteNext} onChange={(e) => setForm({ ...form, noteNext: e.target.value })} />
        </label>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-teal btn-sm" disabled={saving}>
            <Plus size={14} /> {editingId ? 'Update Project' : 'Add Project'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline btn-sm" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card card-pad stack-md">
        <h3 className="section-h2">All Projects ({projects.length})</h3>
        {projects.map((p) => (
          <div className="admin-item-row" key={p.id}>
            <div>
              <p style={{ fontWeight: 800, color: 'var(--navy)' }}>
                #{p.order} {p.title} {p.featured && <span className="badge badge--green" style={{ marginLeft: '0.35rem' }}>Featured</span>}
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {p.category} · {p.year}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(p)}>
                <Pencil size={13} /> Edit
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function JourneyManager({ journey, onRefresh, onToast }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_JOURNEY);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setForm({ ...EMPTY_JOURNEY, order: journey.length + 1 });
  };

  const handleEdit = (j) => {
    setEditingId(j.id);
    setForm({
      period: j.period || '',
      title: j.title || '',
      organization: j.organization || '',
      detail: j.detail || '',
      type: j.type || 'Education',
      order: j.order ?? 1,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      period: form.period.trim(),
      title: form.title.trim(),
      organization: form.organization.trim(),
      detail: form.detail.trim(),
      type: form.type.trim(),
      order: Number(form.order) || 1,
    };
    try {
      if (editingId) {
        await setDoc(doc(db, 'journey', editingId), payload);
      } else {
        await addDoc(collection(db, 'journey'), payload);
      }
      await onRefresh();
      reset();
      onToast('Journey entry saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'journey');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry?')) return;
    try {
      await deleteDoc(doc(db, 'journey', id));
      await onRefresh();
      onToast('Entry deleted');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `journey/${id}`);
    }
  };

  return (
    <div className="stack-md">
      <form className="card card-pad stack-md" onSubmit={handleSave}>
        <h3 className="section-h2">{editingId ? 'Edit Education / Role' : 'Add Education / Role'}</h3>
        <div className="admin-grid-2">
          <label className="field">
            <span className="field-label">Title</span>
            <input className="input" required maxLength={140} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label className="field">
            <span className="field-label">Period</span>
            <input className="input" required maxLength={60} value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} placeholder="2026 – 2030" />
          </label>
          <label className="field">
            <span className="field-label">Institution / Organization</span>
            <input className="input" maxLength={140} value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
          </label>
          <label className="field">
            <span className="field-label">Type &amp; Order</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <select className="select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="Education">Education</option>
                <option value="Campus Role">Campus Role</option>
                <option value="Internship">Internship</option>
                <option value="Hackathon">Hackathon</option>
              </select>
              <input className="input" type="number" min={0} max={10000} value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} style={{ width: '90px' }} />
            </div>
          </label>
        </div>
        <label className="field">
          <span className="field-label">Details</span>
          <textarea className="textarea" maxLength={800} value={form.detail} onChange={(e) => setForm({ ...form, detail: e.target.value })} />
        </label>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button type="submit" className="btn btn-teal btn-sm" disabled={saving}>
            <Plus size={14} /> {editingId ? 'Update Entry' : 'Add Entry'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline btn-sm" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card card-pad stack-md">
        <h3 className="section-h2">Timeline Entries</h3>
        {journey.map((j) => (
          <div className="admin-item-row" key={j.id}>
            <div>
              <p style={{ fontWeight: 800, color: 'var(--navy)' }}>
                {j.title} <span className="badge badge--teal" style={{ marginLeft: '0.35rem' }}>{j.type}</span>
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {j.period} · {j.organization}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(j)}>
                <Pencil size={13} /> Edit
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(j.id)}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BlogsManager({ blogs, onRefresh, onToast }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_BLOG);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setForm({ ...EMPTY_BLOG, order: blogs.length + 1 });
  };

  const handleEdit = (b) => {
    setEditingId(b.id);
    setForm({
      title: b.title || '',
      category: b.category || 'Web Dev',
      excerpt: b.excerpt || '',
      content: b.content || '',
      date: b.date || 'Dec 2026',
      readTime: b.readTime || '3 min read',
      published: Boolean(b.published),
      order: b.order ?? 1,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      category: form.category.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      date: form.date.trim(),
      readTime: form.readTime.trim(),
      published: Boolean(form.published),
      order: Number(form.order) || 1,
    };
    try {
      if (editingId) {
        await setDoc(doc(db, 'blogs', editingId), payload);
      } else {
        await addDoc(collection(db, 'blogs'), payload);
      }
      await onRefresh();
      reset();
      onToast('Note saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'blogs');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await deleteDoc(doc(db, 'blogs', id));
      await onRefresh();
      onToast('Note deleted');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `blogs/${id}`);
    }
  };

  return (
    <div className="stack-md">
      <form className="card card-pad stack-md" onSubmit={handleSave}>
        <h3 className="section-h2">{editingId ? 'Edit Note / Blog Post' : 'Write New Note'}</h3>
        <div className="admin-grid-2">
          <label className="field">
            <span className="field-label">Title</span>
            <input className="input" required maxLength={180} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label className="field">
            <span className="field-label">Category</span>
            <input className="input" required maxLength={60} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Java & DSA / Web Dev / Firebase" />
          </label>
          <label className="field">
            <span className="field-label">Date</span>
            <input className="input" maxLength={40} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} placeholder="Dec 2026" />
          </label>
          <label className="field">
            <span className="field-label">Read Time &amp; Order</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input className="input" maxLength={30} value={form.readTime} onChange={(e) => setForm({ ...form, readTime: e.target.value })} placeholder="3 min read" />
              <input className="input" type="number" min={0} max={10000} value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} style={{ width: '90px' }} />
            </div>
          </label>
        </div>

        <label className="field">
          <span className="field-label">Short Excerpt</span>
          <input className="input" required maxLength={400} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
        </label>

        <label className="field">
          <span className="field-label">Content (blank line starts a new paragraph)</span>
          <textarea className="textarea" required maxLength={12000} style={{ minHeight: '160px' }} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
        </label>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem', fontWeight: 600 }}>
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
          Published (visible to visitors)
        </label>

        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button type="submit" className="btn btn-teal btn-sm" disabled={saving}>
            <Plus size={14} /> {editingId ? 'Update Post' : 'Save Post'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline btn-sm" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card card-pad stack-md">
        <h3 className="section-h2">All Notes ({blogs.length})</h3>
        {blogs.map((b) => (
          <div className="admin-item-row" key={b.id}>
            <div>
              <p style={{ fontWeight: 800, color: 'var(--navy)' }}>
                {b.title}{' '}
                <span className={`badge ${b.published ? 'badge--green' : 'badge--muted'}`} style={{ marginLeft: '0.35rem' }}>
                  {b.published ? 'Published' : 'Draft'}
                </span>
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {b.category} · {b.date} · {b.readTime}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(b)}>
                <Pencil size={13} /> Edit
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(b.id)}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
