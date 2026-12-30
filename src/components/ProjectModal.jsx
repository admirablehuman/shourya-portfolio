import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Code2, ExternalLink, X } from 'lucide-react';
import { isAllowedHref, resolveAssetUrl } from '../lib/uploadHelper';

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  return createPortal(
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', marginBottom: '0.3rem' }}>
              <span className="badge badge--teal">{project.category}</span>
              <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                {project.year}
              </span>
            </div>
            <h3 className="project-card-title" id="project-modal-title">
              {project.title}
            </h3>
            <p className="project-card-sub">{project.subtitle}</p>
          </div>
          <button
            type="button"
            className="icon-pill-btn"
            id="project-modal-close"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {project.imageUrl && (
            <div style={{ border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
              <img src={resolveAssetUrl(project.imageUrl)} alt={`${project.title} full preview`} className="browser-img" />
            </div>
          )}

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem' }}>{project.summary}</p>

          <div className="stack-md" style={{ gap: '0.75rem' }}>
            {project.noteWhy && (
              <div className="modal-note-box">
                <h4>Why I built it</h4>
                <p>{project.noteWhy}</p>
              </div>
            )}
            {project.noteArchitecture && (
              <div className="modal-note-box">
                <h4>How it works</h4>
                <p>{project.noteArchitecture}</p>
              </div>
            )}
            {project.noteNext && (
              <div className="modal-note-box">
                <h4>What I&apos;d improve next</h4>
                <p>{project.noteNext}</p>
              </div>
            )}
          </div>

          <div className="pill-list">
            {(project.stack || []).map((t) => (
              <span className="skill-pill" key={t}>
                {t}
              </span>
            ))}
          </div>

          <div className="project-actions" style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            {project.liveUrl && (
              <a
                href={isAllowedHref(project.liveUrl) ? project.liveUrl : '#'}
                target="_blank"
                rel="noreferrer"
                className="btn btn-teal"
              >
                Open Live Demo <ExternalLink size={15} />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={isAllowedHref(project.repoUrl) ? project.repoUrl : '#'}
                target="_blank"
                rel="noreferrer"
                className="btn btn-navy"
              >
                <Code2 size={15} /> View Source Code
              </a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
