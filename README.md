# Shourya Maheshwari — 2D Portfolio (GitHub Pages)

Mobile-first personal portfolio for **Shourya Maheshwari** (B.Tech CSE, Invertis University, Bareilly, UP) featuring a Teal & Dark Navy theme with Light/Dark mode, subtle 3D tilt cards, fixed 5-tab navigation (`Home`, `Work`, `Journey`, `Blog`, `Contact`), live project previews, AIORI 3 Hackathon entry, and PDF resume download.

## Live Demo
- **GitHub Pages (Static):** https://shouryaguptaaaa.github.io/shourya-portfolio-2d/

## Highlights
- **Home:** Portrait hero card, tagline, Personal Space link, Projects & Hackathon summary cards, categorized technical skills, featured projects, and Resume PDF card.
- **Work:** Category filters, browser-framed screenshots, live demo & repo links, case-study modals, and AIORI 3 Hackathon (`Team Hackgen`).
- **Journey:** About bio, Education & Class Representative (CR) timeline, and Resume download.
- **Blog / Notes:** Search, category filters, and article reader modal.
- **Contact:** WhatsApp, Call, copyable Email, and contact form (opens a prefilled email draft on static GitHub Pages).

## Deployment Note
This repository builds and deploys automatically to **GitHub Pages** via `.github/workflows/pages.yml` (`base: '/shourya-portfolio-2d/'` with `public/404.html` SPA redirect). Because GitHub Pages serves static files only, server-side endpoints (`server.js` for live inbox writes and analytics) run on the separate full-stack deployment.

## Local Scripts
- `npm run dev` — Vite dev server
- `npm run build` — Production static build into `dist/`
- `npm run lint` — Oxlint check
- `npm run preview` — Preview built site locally
