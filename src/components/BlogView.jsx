import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Clock, Search, X } from 'lucide-react';

export default function BlogView({ blogs, onOpenBlog }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [activeBlog, setActiveBlog] = useState(null);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(blogs.map((b) => b.category).filter(Boolean)));
    return ['All', ...uniq];
  }, [blogs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogs.filter((b) => {
      const matchCat = category === 'All' || b.category === category;
      const matchQuery =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [blogs, query, category]);

  const handleOpen = (blog) => {
    setActiveBlog(blog);
    onOpenBlog?.(blog);
  };

  return (
    <div className="stack-md">
      <div className="page-intro">
        <p className="section-eyebrow">Learning Journal</p>
        <h1 className="page-title">Notes &amp; Blog</h1>
        <p className="page-sub">
          Short write-ups about what I&apos;m learning in Java (DSA), web dev, Firebase, and student projects.
        </p>
      </div>

      <div className="search-box">
        <Search size={17} />
        <input
          type="search"
          id="blog-search-input"
          className="input search-input"
          placeholder="Search notes by title, topic, or keyword..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="filter-row" role="tablist" aria-label="Filter articles">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            className={`filter-pill${category === cat ? ' is-active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card card-pad">
          <p style={{ color: 'var(--text-muted)' }}>No matching notes found.</p>
        </div>
      ) : (
        <div className="blogs-grid">
          {filtered.map((post) => (
            <button
              key={post.id}
              type="button"
              id={`blog-card-${post.id}`}
              className="blog-card"
              onClick={() => handleOpen(post)}
            >
              <div className="blog-meta">
                <span className="badge badge--teal">{post.category}</span>
                <span>{post.date}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={12} /> {post.readTime}
                </span>
              </div>
              <h2 className="blog-title">{post.title}</h2>
              <p className="blog-excerpt">{post.excerpt}</p>
              <span className="link-more" style={{ marginTop: 'auto', paddingTop: '0.35rem' }}>
                Read note <ArrowRight size={14} />
              </span>
            </button>
          ))}
        </div>
      )}

      {activeBlog &&
        createPortal(
          <div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="blog-modal-title"
            onClick={() => setActiveBlog(null)}
          >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="blog-meta" style={{ marginBottom: '0.35rem' }}>
                  <span className="badge badge--teal">{activeBlog.category}</span>
                  <span>{activeBlog.date}</span>
                  <span>{activeBlog.readTime}</span>
                </div>
                <h3 className="project-card-title" id="blog-modal-title">
                  {activeBlog.title}
                </h3>
              </div>
              <button
                type="button"
                className="icon-pill-btn"
                aria-label="Close article"
                onClick={() => setActiveBlog(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <div className="bio-prose">
                {(activeBlog.content || '').split(/\n\s*\n/).filter(Boolean).map((para) => (
                  <p key={para.slice(0, 28)} style={{ fontSize: '0.98rem', lineHeight: 1.72 }}>
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </div>
  );
}
