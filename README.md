# Shivraj Konkipudi: Healthcare Product Engineer & UX/UI Designer

My portfolio site: three healthcare case studies, each with something you can try in the browser.

**[View the live site](https://shivraj-portfolio-one.vercel.app)** · [LinkedIn](https://www.linkedin.com/in/shivraj-konkipudi/)

[![Portfolio home page in dark mode](docs/home.webp)](https://shivraj-portfolio-one.vercel.app)

## Case studies

| Project | What it is | Try it |
| --- | --- | --- |
| [Authcare](https://shivraj-portfolio-one.vercel.app/work/authcare) | A docked panel that puts the faxes, voicemails and prior authorizations for each prescription in one place. Product concept and prototype. | Dock the panel, filter the inbox, hold Alt to see through it |
| [Pharmacy Delivery Automation](https://shivraj-portfolio-one.vercel.app/work/pharmacy-automation) | An n8n automation that reads order receipts and prepares delivery slips. In production at four pharmacy locations. | Step through the workflow and the receipt parser |
| [EnlightenME](https://shivraj-portfolio-one.vercel.app/work/enlighten-me) | An AI companion concept for young adults' mental wellbeing, taken from 11 interviews to a high-fidelity prototype in 4 weeks. | Click through the Figma prototype |

Every patient, order and address shown in the demos is invented.

## Built with

React 19, TypeScript, Vite, Tailwind CSS, Framer Motion and React Router. Deployed on Vercel.

- **Accessibility:** a skip link, support for reduced-motion settings, and light and dark themes
- **Loading:** the home page ships first, and the other pages load when they are opened

## Run it locally

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the local development server |
| `npm run build` | Type-checks and builds the site into `dist/` |
| `npm run lint` | Runs oxlint |
| `npm run build:preview` | Builds the site as a single HTML file |

## Where things live

| Path | Contents |
| --- | --- |
| `src/config.ts` | Contact links, location and resume link |
| `src/data/` | Case study copy, experience and demo data |
| `src/pages/` | Home, About and the case study page |
| `src/components/sandboxes/` | Authcare demo and Figma prototype embed |
| `src/components/automation/` | Pharmacy workflow demos |

## Rights

The code, writing and design work here are shared for viewing. Please ask before reusing them.
