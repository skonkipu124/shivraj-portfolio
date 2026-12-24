# Shivraj Konkipudi — Healthcare Product Engineer & UX/UI Portfolio

React + TypeScript + Tailwind CSS + Framer Motion + Lucide React (Vite).

## Run
npm install
npm run dev            # local dev server
npm run build          # production build in dist/ (deploy to Vercel/Netlify; SPA rewrites included)
npm run build:preview  # single-file index.html in dist-preview/ (used for the hosted preview)

## Before deploying — fill in src/config.ts
- linkedinUrl   — LinkedIn profile URL (LinkedIn buttons show as "not configured" until set)
- githubUrl     — GitHub profile URL (GitHub links are hidden when empty)
- location, workPreference — shown in the hero, contact menu, footer, About page and resume
- resumeUrl     — resume PDF, e.g. put Shivraj-Konkipudi-Resume.pdf in /public and use '/Shivraj-Konkipudi-Resume.pdf'
                  (until set, "Download Resume" opens the printable resume view)
- reelVideoUrl  — 15-second UI motion reel (MP4/WebM) for the About page slot

## Where content lives
- src/data/cases.ts    — all three case studies (copy, metrics, flows, outcomes)
- src/data/profile.ts  — experience timeline and core stack
- src/components/sandboxes/ — interactive demos (synthetic data only)
- src/data/automation.ts — steps shown on the n8n delivery automation canvas (invented order)
