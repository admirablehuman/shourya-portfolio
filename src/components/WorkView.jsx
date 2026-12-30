import { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Code2, ExternalLink } from 'lucide-react';
import { isAllowedHref, resolveAssetUrl } from '../lib/uploadHelper';
import TiltCard from './TiltCard';

export default function WorkView({ projects, initialFilter = 'All', onOpenProject }) {
  const [filter, setFilter] = useState(initialFilter);

  useEffect(() => {
    setFilter(initialFilter || 'All');
  }, [initialFilter]);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...uniq];
  }, [projects]);

  const filtered = useMemo(() => {
    if (filter === 'All') return projects;
    return projects.filter((p) => p.category === filter);
  }, [projects, filter]);

  return (
    <div className="stack-md">
      <div className="page-intro">
        <p className="section-eyebrow">Work &amp; Hackathons</p>
        <h1 className="page-title">What I&apos;ve Built</h1>
        <p className="page-sub">
          Personal web apps and hackathon work built while learning computer science fundamentals —
          click any card to view full preview and notes.
        </p>
      </div>

      <div className="filter-row" role="tablist" aria-label="Filter projects by category">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={filter === cat}
            className={`filter-pill${filter === cat ? ' is-active' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card card-pad">
          <p style={{ color: 'var(--text-muted)' }}>No items in this category yet.</p>
        </div>
      ) : (
        <div className="projects-grid">
          {filtered.map((project) => (
            <TiltCard
              as="article"
              className="project-card"
              key={project.id}
              id={`work-card-${project.id}`}
              maxTilt={3.2}
            >
              {project.imageUrl ? (
                <button
                  type="button"
                  className="browser-preview"
                  onClick={() => onOpenProject(project)}
                  aria-label={`Inspect ${project.title} preview`}
                >
                  <div className="browser-top" aria-hidden="true">
                    <span className="browser-dots">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="browser-url">{project.displayUrl || project.title}</span>
                  </div>
                  <img
                    src={resolveAssetUrl(project.imageUrl)}
                    alt={`${project.title} preview`}
                    className="browser-img"
                  />
                </button>
              ) : (
                <div
                  style={{
                    padding: '1.25rem',
                    background: 'linear-gradient(125deg, var(--navy), var(--teal-dark))',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.7rem',
                  }}
                >
                  <Award size={26} />
                  <div>
                    <p style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', opacity: 0.8 }}>
                      {project.category} · {project.year}
                    </p>
                    <p style={{ fontWeight: 800, fontSize: '1.05rem' }}>{project.subtitle}</p>
                  </div>
                </div>
              )}

              <div className="project-card-body">
                <div className="project-top-meta">
                  <span className="badge badge--teal">{project.category}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {project.year}
                  </span>
                </div>

                <div>
                  <h2 className="project-card-title">{project.title}</h2>
                  <p className="project-card-sub">{project.subtitle}</p>
                </div>

                <p className="project-card-desc">{project.summary}</p>

                <ul className="project-highlights">
                  {(project.highlights || []).map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={14} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pill-list">
                  {(project.stack || []).map((tech) => (
                    <span className="skill-pill" key={tech} style={{ fontSize: '0.75rem', padding: '0.26rem 0.62rem' }}>
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="project-actions">
                  {project.liveUrl && (
                    <a
                      href={isAllowedHref(project.liveUrl) ? project.liveUrl : '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-teal btn-sm"
                    >
                      Demo <ExternalLink size={13} />
                    </a>
                  )}
                  {project.repoUrl && (
                    <a
                      href={isAllowedHref(project.repoUrl) ? project.repoUrl : '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      <Code2 size={14} /> Code
                    </a>
                  )}
                  <button
                    type="button"
                    className="btn btn-navy btn-sm"
                    id={`work-details-${project.id}`}
                    onClick={() => onOpenProject(project)}
                  >
                    Case Study
                  </button>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      )}
    </div>
  );
}
