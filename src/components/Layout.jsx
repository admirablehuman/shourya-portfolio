import {
  BookOpen,
  Briefcase,
  GraduationCap,
  Home,
  Mail,
  MessageCircle,
  Moon,
  Phone,
  Share2,
  Sun,
} from 'lucide-react';
import { isAllowedHref, resolveAssetUrl } from '../lib/uploadHelper';

const CURRENT_YEAR = new Date().getFullYear();

const NAV_TABS = [
  { id: 'home', path: '/', label: 'Home', Icon: Home },
  { id: 'work', path: '/work', label: 'Work', Icon: Briefcase },
  { id: 'journey', path: '/journey', label: 'Journey', Icon: GraduationCap },
  { id: 'blog', path: '/blog', label: 'Blog', Icon: BookOpen },
  { id: 'contact', path: '/contact', label: 'Contact', Icon: Mail },
];

export default function Layout({
  profile,
  route,
  colorMode,
  onToggleColorMode,
  onNavigate,
  onShare,
  onWhatsAppClick,
  onResumeClick,
  children,
}) {
  const waHref = `https://wa.me/${(profile.whatsapp || '919258976920').replace(/[^\d]/g, '')}`;
  const phoneHref = `tel:${(profile.phone || '').replace(/[^\d+]/g, '')}`;
  const resumeHref = resolveAssetUrl(
    isAllowedHref(profile.resumeUrl) ? profile.resumeUrl : '/Shourya_Maheshwari_Resume.pdf'
  );
  const hasLogo =
    typeof profile.logoUrl === 'string' &&
    (profile.logoUrl.startsWith('/') ||
      profile.logoUrl.startsWith('https://') ||
      profile.logoUrl.startsWith('data:image/'));

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="container header-inner">
          <button
            type="button"
            className="brand-btn"
            id="brand-home-btn"
            onClick={() => onNavigate('home')}
          >
            <span className={`brand-avatar${hasLogo ? ' brand-avatar--logo' : ''}`} aria-hidden="true">
              {hasLogo ? (
                <img src={resolveAssetUrl(profile.logoUrl)} alt="" className="brand-logo-img" />
              ) : (
                profile.monogram || 'SM'
              )}
              <span className="brand-dot" />
            </span>
            <span className="brand-text">
              <span className="brand-name">{profile.shortName || profile.name}</span>
              <span className="brand-sub">{profile.subtitle}</span>
            </span>
          </button>

          <nav className="header-nav-desktop" aria-label="Main navigation">
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                id={`desktop-nav-${tab.id}`}
                className={`header-nav-btn${route === tab.id ? ' is-active' : ''}`}
                onClick={() => onNavigate(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              id="header-whatsapp-btn"
              className="icon-pill-btn icon-pill-btn--green"
              aria-label="WhatsApp Shourya"
              onClick={onWhatsAppClick}
            >
              <MessageCircle size={18} />
            </a>
            <a
              href={phoneHref}
              id="header-call-btn"
              className="icon-pill-btn"
              aria-label="Call Shourya"
            >
              <Phone size={17} />
            </a>
            <button
              type="button"
              id="header-share-btn"
              className="icon-pill-btn"
              aria-label="Share portfolio"
              onClick={onShare}
            >
              <Share2 size={17} />
            </button>
            <button
              type="button"
              id="header-theme-toggle"
              className="icon-pill-btn"
              aria-label={colorMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={colorMode === 'dark' ? 'Light mode' : 'Dark mode'}
              onClick={onToggleColorMode}
            >
              {colorMode === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main className="page-main">
        <div className="container view-enter" key={route}>
          {children}
        </div>
      </main>

      {route !== 'admin' && (
        <footer className="site-footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <p style={{ color: '#FFFFFF', fontWeight: 800, fontSize: '1.05rem' }}>
                  {profile.name}
                </p>
                <p style={{ marginTop: '0.3rem', fontSize: '0.88rem', maxWidth: '34ch' }}>
                  {profile.role} · {profile.semester} at {profile.university}, {profile.location}.
                </p>
                <p style={{ marginTop: '0.55rem', fontSize: '0.84rem', fontStyle: 'italic', color: 'rgba(255,255,255,0.68)' }}>
                  &ldquo;{profile.tagline}&rdquo;
                </p>
              </div>

              <div>
                <p className="footer-heading">Quick Links</p>
                <ul className="footer-links">
                  {NAV_TABS.map((tab) => (
                    <li key={tab.id}>
                      <button type="button" onClick={() => onNavigate(tab.id)}>
                        {tab.label}
                      </button>
                    </li>
                  ))}
                  <li>
                    <a
                      href={resumeHref}
                      target="_blank"
                      rel="noreferrer"
                      onClick={onResumeClick}
                    >
                      Download Resume (PDF)
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="footer-heading">Connect</p>
                <ul className="footer-links">
                  <li>
                    <a href={`mailto:${profile.email}`}>{profile.email}</a>
                  </li>
                  <li>
                    <a href={phoneHref}>{profile.phone}</a>
                  </li>
                  <li>
                    <a href={waHref} target="_blank" rel="noreferrer" onClick={onWhatsAppClick}>
                      WhatsApp Chat
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="footer-bottom">
              <span>© {CURRENT_YEAR} {profile.name}</span>
              <span>Student Portfolio · {profile.location}</span>
            </div>
          </div>
        </footer>
      )}

      <nav className="bottom-nav" aria-label="Mobile bottom navigation">
        {NAV_TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            id={`bottom-nav-${id}`}
            className={`bottom-nav-item${route === id ? ' is-active' : ''}`}
            onClick={() => onNavigate(id)}
          >
            <Icon size={19} strokeWidth={route === id ? 2.4 : 2} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
