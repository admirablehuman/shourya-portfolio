import {
  ArrowRight,
  Award,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  FileDown,
  FolderGit2,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { PERSONAL_SPACE_URL } from '../lib/seedData';
import { isAllowedHref, resolveAssetUrl } from '../lib/uploadHelper';
import TiltCard from './TiltCard';

function SocialBadgeIcon({ id }) {
  if (id === 'github') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.84c.85 0 1.7.11 2.5.33 1.9-1.29 2.74-1.02 2.74-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
      </svg>
    );
  }
  if (id === 'linkedin') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
      </svg>
    );
  }
  if (id === 'instagram') {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5" />
        <circle cx="12" cy="12" r="4.1" />
        <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (id === 'x') {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117Z" />
      </svg>
    );
  }
  return <ExternalLink size={14} />;
}

export default function HomeView({
  profile,
  skills,
  projects,
  onNavigate,
  onOpenProject,
  onResumeClick,
  onWhatsAppClick,
}) {
  const featured = projects.filter((p) => p.featured).slice(0, 2);
  const waHref = `https://wa.me/${(profile.whatsapp || '919258976920').replace(/[^\d]/g, '')}`;
  const resumeHref = resolveAssetUrl(
    isAllowedHref(profile.resumeUrl) ? profile.resumeUrl : '/Shourya_Maheshwari_Resume.pdf'
  );

  const hackathonCount = projects.filter((p) =>
    String(p.category || '').toLowerCase().includes('hackathon')
  ).length;
  const projectCount = projects.length - hackathonCount;

  return (
    <div className="stack-lg">
      <TiltCard as="section" className="card hero-card" maxTilt={2.2} aria-label="Introduction">
        <div className="hero-grid">
          <div className="hero-photo-wrap">
            <TiltCard className="hero-photo-frame" maxTilt={6}>
              <img
                src={resolveAssetUrl(profile.portraitUrl || '/shourya-portrait.jpg')}
                alt={`Portrait of ${profile.name}`}
              />
            </TiltCard>
          </div>

          <div>
            <div className="hero-badges">
              <span className="badge badge--teal">{profile.semester}</span>
              <span className="badge badge--muted">
                <MapPin size={12} /> {profile.location}
              </span>
              <span className="badge badge--green">{profile.university}</span>
            </div>

            <h1 className="hero-name">{profile.name}</h1>
            <p className="hero-role">{profile.role}</p>

            <blockquote className="hero-tagline">
              &ldquo;{profile.tagline}&rdquo;
            </blockquote>

            <p className="hero-intro">{profile.intro}</p>

            <div className="hero-cta-row">
              <button
                type="button"
                id="hero-view-projects"
                className="btn btn-teal"
                onClick={() => onNavigate('work', 'All')}
              >
                View Projects <ArrowRight size={16} />
              </button>
              <button
                type="button"
                id="hero-contact-btn"
                className="btn btn-navy"
                onClick={() => onNavigate('contact')}
              >
                Contact Me
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                id="hero-whatsapp-btn"
                className="btn btn-green"
                onClick={onWhatsAppClick}
              >
                <MessageCircle size={16} /> WhatsApp
              </a>
              <a
                href={PERSONAL_SPACE_URL}
                target="_blank"
                rel="noreferrer"
                id="hero-personal-space-btn"
                className="btn btn-space"
              >
                <Compass size={16} /> Personal Space <ExternalLink size={13} />
              </a>
            </div>

            <div className="hero-socials">
              {(profile.socials || []).map((social) => (
                <a
                  key={social.id || social.label}
                  href={isAllowedHref(social.href) ? social.href : '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="social-chip"
                >
                  <SocialBadgeIcon id={social.id} />
                  <span>{social.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </TiltCard>

      <section aria-label="Portfolio summary">
        <div className="stats-grid stats-grid--two">
          <TiltCard
            as="button"
            type="button"
            id="stat-projects-btn"
            className="stat-card stat-card--interactive"
            maxTilt={4.5}
            onClick={() => onNavigate('work', 'All')}
          >
            <span className="stat-icon-chip stat-icon-chip--teal">
              <FolderGit2 size={20} />
            </span>
            <div>
              <span className="stat-value">{projectCount}</span>
              <span className="stat-label">{projectCount === 1 ? 'Project' : 'Projects'}</span>
            </div>
            <ArrowRight size={16} className="stat-arrow" />
          </TiltCard>

          <TiltCard
            as="button"
            type="button"
            id="stat-hackathons-btn"
            className="stat-card stat-card--interactive"
            maxTilt={4.5}
            onClick={() => onNavigate('work', 'Hackathon')}
          >
            <span className="stat-icon-chip stat-icon-chip--green">
              <Award size={20} />
            </span>
            <div>
              <span className="stat-value">{hackathonCount}</span>
              <span className="stat-label">{hackathonCount === 1 ? 'Hackathon' : 'Hackathons'}</span>
            </div>
            <ArrowRight size={16} className="stat-arrow" />
          </TiltCard>
        </div>
      </section>

      <section aria-labelledby="home-skills-heading">
        <div className="section-bar">
          <div>
            <p className="section-eyebrow">Toolbox</p>
            <h2 className="section-h2" id="home-skills-heading">
              Technical Skills
            </h2>
          </div>
        </div>

        <div className="skills-grid">
          {skills.map((group) => (
            <TiltCard className="skill-group-card" key={group.id} maxTilt={3.2}>
              <h3 className="skill-group-title">{group.category}</h3>
              <div className="pill-list">
                {(group.items || []).map((skill) => (
                  <span className="skill-pill" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      <section aria-labelledby="home-work-heading">
        <div className="section-bar">
          <div>
            <p className="section-eyebrow">Portfolio</p>
            <h2 className="section-h2" id="home-work-heading">
              Featured Projects
            </h2>
          </div>
          <button
            type="button"
            className="link-more"
            onClick={() => onNavigate('work', 'All')}
          >
            All work <ArrowRight size={15} />
          </button>
        </div>

        <div className="projects-grid">
          {featured.map((project) => (
            <TiltCard as="article" className="project-card" key={project.id} maxTilt={3.2}>
              {project.imageUrl && (
                <button
                  type="button"
                  className="browser-preview"
                  onClick={() => onOpenProject(project)}
                  aria-label={`Open ${project.title} details`}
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
              )}

              <div className="project-card-body">
                <div className="project-top-meta">
                  <span className="badge badge--teal">{project.category}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {project.year}
                  </span>
                </div>

                <div>
                  <h3 className="project-card-title">{project.title}</h3>
                  <p className="project-card-sub">{project.subtitle}</p>
                </div>

                <p className="project-card-desc">{project.summary}</p>

                <ul className="project-highlights">
                  {(project.highlights || []).slice(0, 2).map((h) => (
                    <li key={h}>
                      <CheckCircle2 size={14} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="pill-list">
                  {(project.stack || []).slice(0, 5).map((tech) => (
                    <span className="skill-pill" key={tech} style={{ fontSize: '0.74rem', padding: '0.24rem 0.6rem' }}>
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
                      Live Demo <ExternalLink size={13} />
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
                    className="btn btn-outline btn-sm"
                    onClick={() => onOpenProject(project)}
                  >
                    Details
                  </button>
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      <TiltCard as="section" className="resume-card" maxTilt={2.2} aria-label="Resume download">
        <div>
          <h3>Download My Resume</h3>
          <p>
            Fresher B.Tech CSE resume with my education, Class Representative role, hackathon
            participation, and technical skills.
          </p>
        </div>
        <a
          href={resumeHref}
          target="_blank"
          rel="noreferrer"
          id="home-resume-download"
          className="btn btn-green"
          onClick={onResumeClick}
        >
          <FileDown size={17} /> View / Download PDF
        </a>
      </TiltCard>
    </div>
  );
}
