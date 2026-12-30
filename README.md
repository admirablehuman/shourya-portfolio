# Shourya Maheshwari — Portfolio

Mobile-first personal portfolio for **Shourya Maheshwari** (B.Tech CSE, Invertis University, Bareilly, UP) featuring a Teal & Dark Navy theme with Light/Dark mode, subtle 3D tilt cards, fixed 5-tab navigation (`Home`, `Work`, `Journey`, `Blog`, `Contact`), live project previews, AIORI 3 Hackathon entry, PDF resume download, Firebase Auth + Firestore live sync, and live contact inbox + analytics.

## Live Demo
- **GitHub Pages:** https://shouryaguptaaaa.github.io/shourya-portfolio/

## Highlights
- **Home:** Portrait hero card, tagline, Personal Space link, Projects & Hackathon summary cards, categorized technical skills, featured projects, and Resume PDF card.
- **Work:** Category filters, browser-framed screenshots, live demo & repo links, case-study modals, and AIORI 3 Hackathon (`Team Hackgen`).
- **Journey:** About bio, Education & Class Representative (CR) timeline, and Resume download.
- **Blog / Notes:** Search, category filters, and article reader modal.
- **Contact:** WhatsApp, Call, copyable Email, and live contact form backed by Firestore.
- **Firebase Integration:** Connects to Cloud Firestore (`shourya-portfolio-db`) and Firebase Google Sign-In so profile updates, projects, skills, journey, blog posts, theme changes, messages, and analytics stay live in real time.

## Deployment
This repository builds and deploys automatically to **GitHub Pages** via `.github/workflows/pages.yml` (`base: '/shourya-portfolio/'` with `public/404.html` SPA redirect).

## Local Scripts
- `npm run dev` — Vite dev server
- `npm run build` — Production static build into `dist/`
- `npm run lint` — Oxlint check
- `npm run preview` — Preview built site locally
