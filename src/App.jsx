import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { onAuthStateChanged } from 'firebase/auth';
import AdminView from './components/AdminView';
import BlogView from './components/BlogView';
import ContactView from './components/ContactView';
import HomeView from './components/HomeView';
import JourneyView from './components/JourneyView';
import Layout from './components/Layout';
import ProjectModal from './components/ProjectModal';
import WorkView from './components/WorkView';
import { auth, trackEvent } from './lib/firebase';
import { isStaticGitHubPages } from './lib/uploadHelper';
import {
  DEFAULT_BLOGS,
  DEFAULT_JOURNEY,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
  DEFAULT_THEME,
} from './lib/seedData';

const BASE_PATH = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

const PATH_TO_ROUTE = {
  '/': 'home',
  '/work': 'work',
  '/journey': 'journey',
  '/blog': 'blog',
  '/contact': 'contact',
  '/admin': 'admin',
};

const ROUTE_TO_PATH = {
  home: '/',
  work: '/work',
  journey: '/journey',
  blog: '/blog',
  contact: '/contact',
  admin: '/admin',
};

function stripBasePath(pathname) {
  if (BASE_PATH && pathname.startsWith(BASE_PATH)) {
    return pathname.slice(BASE_PATH.length) || '/';
  }
  return pathname || '/';
}

function readInitialRoute() {
  const params = new URLSearchParams(window.location.search);
  const redirected = params.get('p');
  if (redirected) {
    const clean = redirected.split('?')[0].split('#')[0] || '/';
    return PATH_TO_ROUTE[clean] || 'home';
  }
  return PATH_TO_ROUTE[stripBasePath(window.location.pathname)] || 'home';
}

function readInitialColorMode() {
  try {
    const saved = window.localStorage.getItem('portfolio-theme-mode');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage restriction
  }
  return 'light';
}

function applyThemeTokens(theme, mode) {
  const root = document.documentElement;
  root.dataset.theme = mode;

  if (!theme) return;
  if (/^#[0-9a-fA-F]{6}$/.test(theme.teal || '')) {
    root.style.setProperty('--teal', theme.teal);
  }
  if (/^#[0-9a-fA-F]{6}$/.test(theme.green || '')) {
    root.style.setProperty('--green', theme.green);
  }

  // Only apply custom light-mode surface tokens when in light mode so Dark Mode stays high-contrast.
  if (mode === 'light') {
    if (/^#[0-9a-fA-F]{6}$/.test(theme.navy || '')) root.style.setProperty('--navy', theme.navy);
    if (/^#[0-9a-fA-F]{6}$/.test(theme.bg || '')) root.style.setProperty('--bg', theme.bg);
  } else {
    root.style.removeProperty('--navy');
    root.style.removeProperty('--bg');
  }
}

export default function App() {
  const [route, setRoute] = useState(readInitialRoute);
  const [workFilter, setWorkFilter] = useState('All');
  const [colorMode, setColorMode] = useState(readInitialColorMode);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [skills, setSkills] = useState(DEFAULT_SKILLS);
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [journey, setJourney] = useState(DEFAULT_JOURNEY);
  const [blogs, setBlogs] = useState(DEFAULT_BLOGS);
  const [activeProject, setActiveProject] = useState(null);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 2400);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const redirected = params.get('p');
    if (redirected) {
      const clean = redirected.split('?')[0].split('#')[0] || '/';
      const normalized = `${BASE_PATH}${clean === '/' ? '/' : clean}`;
      window.history.replaceState({}, '', normalized);
    }
  }, []);

  const loadPortfolio = useCallback(async () => {
    if (isStaticGitHubPages()) return;
    try {
      const res = await fetch('/api/portfolio');
      if (!res.ok) return;
      const data = await res.json();
      if (data.profile) setProfile(data.profile);
      if (data.theme) {
        setTheme(data.theme);
        applyThemeTokens(data.theme, colorMode);
      }
      if (Array.isArray(data.skills) && data.skills.length) setSkills(data.skills);
      if (Array.isArray(data.projects) && data.projects.length) setProjects(data.projects);
      if (Array.isArray(data.journey) && data.journey.length) setJourney(data.journey);
      if (Array.isArray(data.blogs)) setBlogs(data.blogs);
    } catch {
      // Initial fallback stays visible if offline.
    }
  }, [colorMode]);

  useEffect(() => {
    applyThemeTokens(theme, colorMode);
  }, [theme, colorMode]);

  useEffect(() => {
    loadPortfolio();
    trackEvent('page_view');
  }, [loadPortfolio]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(readInitialRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleToggleColorMode = useCallback(() => {
    setColorMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem('portfolio-theme-mode', next);
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  const handleNavigate = useCallback((nextRoute, nextFilter) => {
    if (nextRoute === 'work' && nextFilter) {
      setWorkFilter(nextFilter);
    } else if (nextRoute === 'work') {
      setWorkFilter('All');
    }
    setRoute(nextRoute);
    const relPath = ROUTE_TO_PATH[nextRoute] || '/';
    const nextPath = `${BASE_PATH}${relPath}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleShare = async () => {
    const url = `${window.location.origin}${BASE_PATH}/`;
    try {
      if (navigator.share) {
        await navigator.share({ title: profile.name, text: profile.tagline, url });
        return;
      }
    } catch {
      // Fall back to copy
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Ignore restricted clipboard
    }
    showToast('Portfolio link copied');
  };

  const handleOpenProject = (project) => {
    setActiveProject(project);
    trackEvent('project_view', project.id);
  };

  const handleOpenBlog = (blog) => {
    trackEvent('blog_view', blog.id);
  };

  const handleWhatsAppClick = () => {
    trackEvent('whatsapp_click');
  };

  const handleResumeClick = () => {
    trackEvent('resume_download');
  };

  return (
    <Layout
      profile={profile}
      route={route}
      colorMode={colorMode}
      onToggleColorMode={handleToggleColorMode}
      onNavigate={handleNavigate}
      onShare={handleShare}
      onWhatsAppClick={handleWhatsAppClick}
      onResumeClick={handleResumeClick}
    >
      {route === 'home' && (
        <HomeView
          profile={profile}
          skills={skills}
          projects={projects}
          onNavigate={handleNavigate}
          onOpenProject={handleOpenProject}
          onResumeClick={handleResumeClick}
          onWhatsAppClick={handleWhatsAppClick}
        />
      )}

      {route === 'work' && (
        <WorkView
          projects={projects}
          initialFilter={workFilter}
          onOpenProject={handleOpenProject}
        />
      )}

      {route === 'journey' && (
        <JourneyView
          profile={profile}
          journey={journey}
          onResumeClick={handleResumeClick}
        />
      )}

      {route === 'blog' && (
        <BlogView blogs={blogs} onOpenBlog={handleOpenBlog} />
      )}

      {route === 'contact' && (
        <ContactView
          profile={profile}
          onWhatsAppClick={handleWhatsAppClick}
          onToast={showToast}
        />
      )}

      {route === 'admin' && (
        <AdminView
          user={user}
          authLoading={authLoading}
          profile={profile}
          theme={theme}
          skills={skills}
          projects={projects}
          journey={journey}
          onRefreshPublic={loadPortfolio}
          onThemePreview={(next) => {
            setTheme(next);
            applyThemeTokens(next, colorMode);
          }}
          onToast={showToast}
        />
      )}

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />

      {toast &&
        createPortal(
          <div className="toast" role="status">
            {toast}
          </div>,
          document.body
        )}
    </Layout>
  );
}
