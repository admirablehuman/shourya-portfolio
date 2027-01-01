# Shourya Maheshwari — Portfolio App

Mobile-first personal portfolio & installable app for **Shourya Maheshwari** (B.Tech CSE, Invertis University, Bareilly, UP) featuring a Teal & Dark Navy theme with Light/Dark mode, subtle 3D tilt cards, fixed 5-tab navigation (`Home`, `Work`, `Journey`, `Blog`, `Contact`), live project previews, AIORI 3 Hackathon entry, PDF resume viewer, Firebase Auth + Firestore live sync, live contact inbox + analytics, and offline-ready PWA support.

## Live App
- **Web App / Installable PWA:** https://admirablehuman.github.io/shourya-portfolio/
- **Android Install:** Open the link in Chrome / Samsung Internet → tap **Install App** (or menu → **Add to Home screen / Install app**). You can also install the signed APK from GitHub Releases.

## Highlights
- **Full Live Firebase Data:** Profile, custom avatar logo, custom portrait, custom Resume PDF, skills, projects, journey timeline, blog notes, theme colors, messages inbox, and analytics sync live from Cloud Firestore (`shourya-portfolio-db`).
- **Offline Ready:** Service worker (`sw.js`), `localStorage` live cache, and embedded public snapshot keep all portfolio data viewable offline.
- **PWA + Android Friendly:** Web App Manifest (`manifest.webmanifest`), rounded Teal/Navy app icons, standalone fullscreen launch, and hardware Back/PDF/Share native bridges.

## Deployment
Builds and deploys automatically to **GitHub Pages** via `.github/workflows/pages.yml` (`base: '/shourya-portfolio/'` with `public/404.html` SPA redirect).

## Local Scripts
- `npm run dev` — Vite dev server
- `npm run build` — Production static build into `dist/`
- `npm run lint` — Oxlint check
- `npm run preview` — Preview built site locally
