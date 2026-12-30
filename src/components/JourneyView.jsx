import { FileDown, GraduationCap, MapPin, User } from 'lucide-react';
import { isAllowedHref, resolveAssetUrl } from '../lib/uploadHelper';

export default function JourneyView({ profile, journey, onResumeClick }) {
  const paragraphs = (profile.bio || '').split(/\n\s*\n/).filter(Boolean);
  const resumeHref = resolveAssetUrl(
    isAllowedHref(profile.resumeUrl) ? profile.resumeUrl : '/Shourya_Maheshwari_Resume.pdf'
  );

  return (
    <div className="stack-lg">
      <div className="page-intro">
        <p className="section-eyebrow">About &amp; Journey</p>
        <h1 className="page-title">Who I Am &amp; Education</h1>
        <p className="page-sub">
          A quick snapshot of my background as a fresher CS student at {profile.university}.
        </p>
      </div>

      <section className="card card-pad stack-md">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span className="badge badge--teal">
            <GraduationCap size={13} /> {profile.semester}
          </span>
          <span className="badge badge--muted">
            <MapPin size={13} /> {profile.location}
          </span>
          <span className="badge badge--navy">
            <User size={13} /> Class Representative (CR)
          </span>
        </div>

        <div className="bio-prose">
          {paragraphs.map((p) => (
            <p key={p.slice(0, 28)}>{p}</p>
          ))}
        </div>
      </section>

      <section aria-labelledby="journey-timeline-heading">
        <div className="section-bar">
          <div>
            <p className="section-eyebrow">Timeline</p>
            <h2 className="section-h2" id="journey-timeline-heading">
              Education &amp; Campus Role
            </h2>
          </div>
        </div>

        <div className="timeline">
          {journey.map((item) => (
            <article className="timeline-card" key={item.id}>
              <div className="timeline-top">
                <span className="badge badge--teal">{item.type}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {item.period}
                </span>
              </div>
              <h3 className="timeline-title">{item.title}</h3>
              <p className="timeline-org">{item.organization}</p>
              {item.detail && <p className="timeline-detail">{item.detail}</p>}
            </article>
          ))}
        </div>
      </section>

      <section className="resume-card" aria-label="Resume download">
        <div>
          <h3>Want the PDF copy?</h3>
          <p>Open or download my latest resume with my education, role, hackathon, and stack.</p>
        </div>
        <a
          href={resumeHref}
          target="_blank"
          rel="noreferrer"
          id="journey-resume-btn"
          className="btn btn-green"
          onClick={onResumeClick}
        >
          <FileDown size={17} /> Download Resume
        </a>
      </section>
    </div>
  );
}
