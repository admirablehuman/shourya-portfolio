import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Check,
  Code2,
  ExternalLink,
  GraduationCap,
  Inbox,
  LogOut,
  Palette,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  db,
  getStandaloneUrl,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutAdmin,
} from '../lib/firebase';
import { ADMIN_EMAIL, DEFAULT_THEME } from '../lib/seedData';
import {
  compressImageToDataUrl,
  compressLogoToDataUrl,
  readSmallPdfToDataUrl,
} from '../lib/uploadHelper';
import {
  BlogsManager,
  JourneyManager,
  ProjectsManager,
  SkillsManager,
} from './AdminCollections';

const TABS = [
  { id: 'overview', label: 'Analytics', Icon: BarChart3 },
  { id: 'profile', label: 'Profile & Resume', Icon: User },
  { id: 'skills', label: 'Skills', Icon: Code2 },
  { id: 'projects', label: 'Projects', Icon: Briefcase },
  { id: 'journey', label: 'Journey', Icon: GraduationCap },
  { id: 'blogs', label: 'Blog / Notes', Icon: BookOpen },
  { id: 'messages', label: 'Messages', Icon: Inbox },
  { id: 'theme', label: 'Theme', Icon: Palette },
];

export default function AdminView({
  user,
  authLoading,
  profile,
  theme,
  skills,
  projects,
  journey,
  onRefreshPublic,
  onThemePreview,
  onToast,
}) {
  const [tab, setTab] = useState('overview');
  const [authError, setAuthError] = useState('');
  const [showBrowserLink, setShowBrowserLink] = useState(
    () => typeof window !== 'undefined' && window.self !== window.top
  );

  const [adminBlogs, setAdminBlogs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [analytics, setAnalytics] = useState({
    pageViews: 0,
    projectViews: 0,
    blogViews: 0,
    resumeDownloads: 0,
    whatsappClicks: 0,
    projectCounts: {},
    blogCounts: {},
  });

  const [profileForm, setProfileForm] = useState(profile);
  const [themeForm, setThemeForm] = useState(theme);
  const [socialDraft, setSocialDraft] = useState({ label: '', handle: '', href: '' });
  const [saving, setSaving] = useState(false);
  const [uploadErr, setUploadErr] = useState('');

  const isAdmin = Boolean(user && user.email === ADMIN_EMAIL && user.emailVerified);

  useEffect(() => {
    setProfileForm(profile);
  }, [profile]);

  useEffect(() => {
    setThemeForm(theme);
  }, [theme]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [blogsSnap, analyticsSnap] = await Promise.all([
        getDocs(collection(db, 'blogs')),
        getDoc(doc(db, 'analytics', 'summary')),
      ]);
      setAdminBlogs(
        blogsSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      );
      if (analyticsSnap.exists()) {
        setAnalytics((prev) => ({ ...prev, ...analyticsSnap.data() }));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'admin_data');
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) {
      setMessages([]);
      setAdminBlogs([]);
      return undefined;
    }

    loadAdminData();
    const unsubMessages = onSnapshot(
      collection(db, 'messages'),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
        setMessages(list);
      },
      (err) => {
        console.warn('Messages listener warning:', err.message);
      }
    );

    return () => unsubMessages();
  }, [isAdmin, loadAdminData]);

  const handleLogin = async () => {
    setAuthError('');
    if (typeof window !== 'undefined' && window.ShouryaAndroid?.openInBrowser) {
      window.ShouryaAndroid.openInBrowser('https://admirablehuman.github.io/shourya-portfolio/admin');
      return;
    }
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/unauthorized-domain'
      ) {
        setShowBrowserLink(true);
      }
      setAuthError(err?.message || 'Sign-in could not complete.');
    }
  };

  const handleRefreshAll = async () => {
    await onRefreshPublic();
    await loadAdminData();
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setUploadErr('');
    const totalMediaBytes =
      String(profileForm.portraitUrl || '').length +
      String(profileForm.resumeUrl || '').length +
      String(profileForm.logoUrl || '').length;
    if (totalMediaBytes > 900_000) {
      setUploadErr('Combined photo, logo, and PDF size is too large. Use a smaller PDF/photo or paste HTTPS URLs.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...profileForm,
        logoUrl: typeof profileForm.logoUrl === 'string' ? profileForm.logoUrl.trim() : '',
        socials: Array.isArray(profileForm.socials) ? profileForm.socials.slice(0, 12) : [],
        updatedAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'settings', 'profile'), payload);
      await onRefreshPublic();
      onToast('Profile, logo & resume saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr('');
    try {
      const dataUrl = await compressImageToDataUrl(file, 720, 0.82);
      setProfileForm((p) => ({ ...p, portraitUrl: dataUrl }));
      onToast('Photo compressed — click Save Profile');
    } catch (err) {
      setUploadErr(err.message);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr('');
    try {
      const dataUrl = await compressLogoToDataUrl(file);
      setProfileForm((p) => ({ ...p, logoUrl: dataUrl }));
      onToast('Logo ready — click Save Profile');
    } catch (err) {
      setUploadErr(err.message);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr('');
    try {
      const dataUrl = await readSmallPdfToDataUrl(file);
      setProfileForm((p) => ({ ...p, resumeUrl: dataUrl }));
      onToast('PDF ready — click Save Profile');
    } catch (err) {
      setUploadErr(err.message);
    }
  };

  const handleAddSocial = () => {
    if (!socialDraft.label.trim() || !socialDraft.href.trim()) return;
    const id = socialDraft.label.trim().toLowerCase().replace(/[^a-z0-9]/g, '') || `link-${Date.now()}`;
    setProfileForm((p) => ({
      ...p,
      socials: [
        ...(p.socials || []),
        {
          id,
          label: socialDraft.label.trim(),
          handle: socialDraft.handle.trim() || socialDraft.label.trim(),
          href: socialDraft.href.trim(),
        },
      ],
    }));
    setSocialDraft({ label: '', handle: '', href: '' });
  };

  const handleRemoveSocial = (idx) => {
    setProfileForm((p) => ({
      ...p,
      socials: (p.socials || []).filter((_, i) => i !== idx),
    }));
  };

  const handleSaveTheme = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...themeForm, updatedAt: new Date().toISOString() };
      await setDoc(doc(db, 'settings', 'theme'), payload);
      onThemePreview(payload);
      onToast('Theme colors updated');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/theme');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMessage = async (msg) => {
    const next = msg.status === 'unread' ? 'read' : 'unread';
    try {
      await updateDoc(doc(db, 'messages', msg.id), { status: next });
      onToast(`Marked as ${next}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `messages/${msg.id}`);
    }
  };

  const handleDeleteMessage = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await deleteDoc(doc(db, 'messages', id));
      onToast('Message deleted');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `messages/${id}`);
    }
  };

  if (authLoading) {
    return (
      <div className="card card-pad">
        <p style={{ color: 'var(--text-muted)' }}>Checking sign-in status...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="card card-pad stack-md" style={{ maxWidth: '520px', margin: '1rem auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span className="quick-icon quick-icon--teal">
            <ShieldCheck size={22} />
          </span>
          <div>
            <h1 className="section-h2">Admin Dashboard</h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Sign in with the owner Google account to manage your portfolio.
            </p>
          </div>
        </div>

        {authError && <div className="alert alert--error">{authError}</div>}

        <button type="button" id="admin-google-signin" className="btn btn-navy" onClick={handleLogin}>
          Sign in with Google
        </button>

        {showBrowserLink && (
          <a
            href={getStandaloneUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
          >
            Open in Browser to Sign In <ExternalLink size={14} />
          </a>
        )}
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="card card-pad stack-md" style={{ maxWidth: '520px', margin: '1rem auto' }}>
        <h1 className="section-h2">Access Denied</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
          Signed in as <strong>{user.email}</strong>, which is not authorized to edit this portfolio.
        </p>
        <button type="button" className="btn btn-outline btn-sm" onClick={signOutAdmin}>
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    );
  }

  const unreadCount = messages.filter((m) => m.status === 'unread').length;
  const maxProjViews = Math.max(1, ...Object.values(analytics.projectCounts || {}));

  return (
    <div className="stack-md">
      <div className="card card-pad" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.85rem' }}>
        <div>
          <p className="section-eyebrow">Admin Panel</p>
          <h1 className="section-h2">Manage Portfolio</h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{user.email}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleRefreshAll}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button type="button" className="btn btn-navy btn-sm" onClick={signOutAdmin}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </div>

      <div className="admin-shell">
        <aside className="admin-sidebar" aria-label="Admin sections">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              id={`admin-tab-${id}`}
              className={`admin-tab${tab === id ? ' is-active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={15} />
              <span>{label}</span>
              {id === 'messages' && unreadCount > 0 && (
                <span className="badge badge--green" style={{ marginLeft: 'auto', padding: '0.1rem 0.45rem' }}>
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </aside>

        <div>
          {tab === 'overview' && (
            <div className="stack-md">
              <div className="stats-grid">
                <div className="stat-card">
                  <span className="stat-value">{analytics.pageViews || 0}</span>
                  <span className="stat-label">Page Views</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">{analytics.projectViews || 0}</span>
                  <span className="stat-label">Project Views</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">{analytics.resumeDownloads || 0}</span>
                  <span className="stat-label">Resume Opens</span>
                </div>
                <div className="stat-card">
                  <span className="stat-value">{unreadCount}</span>
                  <span className="stat-label">Unread Messages</span>
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="card card-pad stack-md">
                  <h3 className="section-h2">Project Views</h3>
                  {projects.map((p) => {
                    const count = analytics.projectCounts?.[p.id] || 0;
                    const pct = Math.round((count / maxProjViews) * 100);
                    return (
                      <div className="bar-row" key={p.id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', fontWeight: 600 }}>
                          <span>{p.title}</span>
                          <span>{count}</span>
                        </div>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="card card-pad stack-md">
                  <h3 className="section-h2">Content Summary</h3>
                  <div className="stack-md" style={{ gap: '0.5rem', fontSize: '0.92rem' }}>
                    <div className="admin-item-row"><span>Skill Categories</span><strong>{skills.length}</strong></div>
                    <div className="admin-item-row"><span>Projects</span><strong>{projects.length}</strong></div>
                    <div className="admin-item-row"><span>Education &amp; Role Entries</span><strong>{journey.length}</strong></div>
                    <div className="admin-item-row"><span>Blog Posts (Total / Live)</span><strong>{adminBlogs.length} / {adminBlogs.filter((b) => b.published).length}</strong></div>
                    <div className="admin-item-row"><span>WhatsApp Clicks</span><strong>{analytics.whatsappClicks || 0}</strong></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <form className="card card-pad stack-md" onSubmit={handleSaveProfile}>
              <h3 className="section-h2">Profile, Photo, Links &amp; Resume</h3>

              <div className="admin-grid-2">
                <label className="field">
                  <span className="field-label">Full Name</span>
                  <input className="input" required maxLength={100} value={profileForm.name || ''} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
                </label>
                <label className="field">
                  <span className="field-label">Header Short Name &amp; Monogram</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input className="input" required maxLength={60} value={profileForm.shortName || ''} onChange={(e) => setProfileForm({ ...profileForm, shortName: e.target.value })} />
                    <input className="input" required maxLength={4} value={profileForm.monogram || ''} onChange={(e) => setProfileForm({ ...profileForm, monogram: e.target.value })} style={{ width: '68px' }} />
                  </div>
                </label>
                <label className="field">
                  <span className="field-label">Header Subtitle</span>
                  <input className="input" maxLength={80} value={profileForm.subtitle || ''} onChange={(e) => setProfileForm({ ...profileForm, subtitle: e.target.value })} />
                </label>
                <label className="field">
                  <span className="field-label">Role</span>
                  <input className="input" maxLength={120} value={profileForm.role || ''} onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })} />
                </label>
                <label className="field">
                  <span className="field-label">Semester Badge</span>
                  <input className="input" maxLength={80} value={profileForm.semester || ''} onChange={(e) => setProfileForm({ ...profileForm, semester: e.target.value })} />
                </label>
                <label className="field">
                  <span className="field-label">University</span>
                  <input className="input" maxLength={120} value={profileForm.university || ''} onChange={(e) => setProfileForm({ ...profileForm, university: e.target.value })} />
                </label>
                <label className="field">
                  <span className="field-label">Location</span>
                  <input className="input" maxLength={100} value={profileForm.location || ''} onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })} />
                </label>
                <label className="field">
                  <span className="field-label">Email</span>
                  <input className="input" type="email" required value={profileForm.email || ''} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} />
                </label>
                <label className="field">
                  <span className="field-label">Phone</span>
                  <input className="input" maxLength={30} value={profileForm.phone || ''} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
                </label>
                <label className="field">
                  <span className="field-label">WhatsApp Digits (e.g. 919258976920)</span>
                  <input className="input" maxLength={20} value={profileForm.whatsapp || ''} onChange={(e) => setProfileForm({ ...profileForm, whatsapp: e.target.value })} />
                </label>
              </div>

              <label className="field">
                <span className="field-label">Tagline</span>
                <input className="input" maxLength={200} value={profileForm.tagline || ''} onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })} />
              </label>

              <label className="field">
                <span className="field-label">Short Hero Intro</span>
                <textarea className="textarea" maxLength={500} value={profileForm.intro || ''} onChange={(e) => setProfileForm({ ...profileForm, intro: e.target.value })} />
              </label>

              <label className="field">
                <span className="field-label">About Bio (blank line splits paragraphs)</span>
                <textarea className="textarea" maxLength={4000} style={{ minHeight: '130px' }} value={profileForm.bio || ''} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} />
              </label>

              <div className="field">
                <span className="field-label">Header Logo Image (replaces {profileForm.monogram || 'SM'} circle · &le; 140 KB or HTTPS URL)</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                  <span className={`brand-avatar${profileForm.logoUrl ? ' brand-avatar--logo' : ''}`} style={{ width: '48px', height: '48px' }}>
                    {profileForm.logoUrl ? (
                      <img src={profileForm.logoUrl} alt="Logo preview" className="brand-logo-img" />
                    ) : (
                      profileForm.monogram || 'SM'
                    )}
                  </span>
                  <input
                    className="input"
                    style={{ flex: 1, minWidth: '200px' }}
                    placeholder="Leave empty to use monogram, or paste HTTPS image URL"
                    value={profileForm.logoUrl || ''}
                    onChange={(e) => setProfileForm({ ...profileForm, logoUrl: e.target.value })}
                  />
                  <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> Upload Logo
                    <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                  </label>
                  {profileForm.logoUrl && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setProfileForm({ ...profileForm, logoUrl: '' })}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="admin-grid-2">
                <div className="field">
                  <span className="field-label">Portrait Photo URL or Upload</span>
                  <input className="input" value={profileForm.portraitUrl || ''} onChange={(e) => setProfileForm({ ...profileForm, portraitUrl: e.target.value })} />
                  <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', width: 'fit-content' }}>
                    <Upload size={14} /> Upload Photo
                    <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                  </label>
                </div>

                <div className="field">
                  <span className="field-label">Resume PDF URL or Upload (&le; 380 KB)</span>
                  <input className="input" value={profileForm.resumeUrl || ''} onChange={(e) => setProfileForm({ ...profileForm, resumeUrl: e.target.value })} />
                  <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', width: 'fit-content' }}>
                    <Upload size={14} /> Upload PDF
                    <input type="file" accept="application/pdf" hidden onChange={handleResumeUpload} />
                  </label>
                </div>
              </div>

              {uploadErr && <div className="alert alert--error">{uploadErr}</div>}

              <div className="stack-md" style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                <span className="field-label">Social Links</span>
                {(profileForm.socials || []).map((s, idx) => (
                  <div className="admin-item-row" key={`${s.id}-${idx}`}>
                    <div>
                      <strong>{s.label}</strong> · <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{s.handle}</span>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', wordBreak: 'break-all' }}>{s.href}</p>
                    </div>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleRemoveSocial(idx)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                <div className="admin-grid-2">
                  <input className="input" placeholder="Platform (e.g. YouTube)" value={socialDraft.label} onChange={(e) => setSocialDraft({ ...socialDraft, label: e.target.value })} />
                  <input className="input" placeholder="Handle (e.g. @shourya)" value={socialDraft.handle} onChange={(e) => setSocialDraft({ ...socialDraft, handle: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <input className="input" placeholder="https://..." style={{ flex: 1, minWidth: '200px' }} value={socialDraft.href} onChange={(e) => setSocialDraft({ ...socialDraft, href: e.target.value })} />
                  <button type="button" className="btn btn-outline btn-sm" onClick={handleAddSocial}>
                    Add Link
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-teal" disabled={saving}>
                <Save size={15} /> {saving ? 'Saving...' : 'Save Profile & Resume'}
              </button>
            </form>
          )}

          {tab === 'skills' && (
            <SkillsManager skills={skills} onRefresh={handleRefreshAll} onToast={onToast} />
          )}

          {tab === 'projects' && (
            <ProjectsManager projects={projects} onRefresh={handleRefreshAll} onToast={onToast} />
          )}

          {tab === 'journey' && (
            <JourneyManager journey={journey} onRefresh={handleRefreshAll} onToast={onToast} />
          )}

          {tab === 'blogs' && (
            <BlogsManager blogs={adminBlogs} onRefresh={handleRefreshAll} onToast={onToast} />
          )}

          {tab === 'messages' && (
            <div className="card card-pad stack-md">
              <h3 className="section-h2">Visitor Messages ({messages.length})</h3>
              {messages.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No messages yet.</p>
              ) : (
                messages.map((msg) => (
                  <div className="card card-pad stack-md" key={msg.id} style={{ background: msg.status === 'unread' ? 'var(--surface-alt)' : 'var(--surface)', boxShadow: 'none' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <div>
                        <p style={{ fontWeight: 800, color: 'var(--navy)' }}>
                          {msg.subject}{' '}
                          <span className={`badge ${msg.status === 'unread' ? 'badge--green' : 'badge--muted'}`} style={{ marginLeft: '0.3rem' }}>
                            {msg.status}
                          </span>
                        </p>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          From {msg.name} ({msg.email}) · {new Date(msg.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <a className="btn btn-teal btn-sm" href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}>
                          Reply
                        </a>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleToggleMessage(msg)}>
                          <Check size={13} /> {msg.status === 'unread' ? 'Mark Read' : 'Unread'}
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteMessage(msg.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                      {msg.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'theme' && (
            <form className="card card-pad stack-md" onSubmit={handleSaveTheme}>
              <div>
                <h3 className="section-h2">Theme Colors</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  Customize the live palette without touching CSS files.
                </p>
              </div>

              <div className="admin-grid-2">
                {[
                  { key: 'teal', label: 'Primary Accent (Teal)' },
                  { key: 'navy', label: 'Dark Navy Headings & Nav' },
                  { key: 'bg', label: 'Page Background' },
                  { key: 'green', label: 'Action Green (WhatsApp / Resume)' },
                ].map(({ key, label }) => (
                  <label className="field" key={key}>
                    <span className="field-label">{label}</span>
                    <div className="color-picker-row">
                      <input
                        type="color"
                        className="color-swatch"
                        value={themeForm[key] || DEFAULT_THEME[key]}
                        onChange={(e) => {
                          const next = { ...themeForm, [key]: e.target.value };
                          setThemeForm(next);
                          onThemePreview(next);
                        }}
                      />
                      <input
                        className="input"
                        pattern="^#[0-9a-fA-F]{6}$"
                        value={themeForm[key] || DEFAULT_THEME[key]}
                        onChange={(e) => setThemeForm({ ...themeForm, [key]: e.target.value })}
                      />
                    </div>
                  </label>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-teal btn-sm" disabled={saving}>
                  <Save size={14} /> Save Theme
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setThemeForm(DEFAULT_THEME);
                    onThemePreview(DEFAULT_THEME);
                  }}
                >
                  <RotateCcw size={14} /> Reset Default
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
