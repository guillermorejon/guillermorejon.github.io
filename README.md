# Guillermo Rejón Roldán · Portfolio

Portfolio of a backend developer (Java and Spring Boot) based in Granada, Spain.

**Live site:** https://guillermorejon.github.io

## What's inside

- **About me, Experience, Projects, Stack, Education and Contact**, in Spanish and English.
- **CiviDesk**: a case study of a desk-booking backend built with hexagonal architecture, with a step-by-step walk through the system. [Source code](https://github.com/guillermorejon/desk-app-backend).
- **GESCOM**: the CRM from my master's final project, with links to its [backend](https://github.com/guillermorejon/crm-backend) and [frontend](https://github.com/guillermorejon/crm-frontend).
- **Downloadable CV** in Spanish and English.

## How it works

The page is its own hexagonal system: the domain is me and every section is a port. Sections open from the hexagon diagram or from the tabs, which are styled as API endpoints (`GET /api/profile`, `POST /api/contact`…).

- **Preview / JSON**: every response can be read as a page or as JSON.
- **Console**: type requests (`GET /api/projects`, `curl …`). Unknown routes return a 404 in Spring Boot's error format, and a wrong method returns 405.
- **Hidden routes** for Spring Boot people: `/actuator/health`, `/swagger-ui`, `/v3/api-docs` and `/api/cv`.
- **Contact**: `POST /api/contact` is a real form, with validation that answers 400 like Bean Validation.
- **Response headers** and the real render time.
- Light and dark themes, keyboard and screen-reader friendly, a print version, and content that is visible without JavaScript.

## Built with

- Plain HTML, CSS and JavaScript, with no frameworks, in a single `index.html`
- Canvas API for the animated background and SVG for the diagram
- Self-hosted fonts (Space Grotesk, Inter, JetBrains Mono · SIL OFL)
- GitHub Pages

## Development

The site has no build step: open `index.html` or serve the folder. The dev tools use Node and Playwright:

```bash
npm install
npx playwright install chromium
npm run prerender   # regenerates the static content (SEO / no-JS) after editing section texts
npm test            # checks the prerender is up to date and runs the smoke tests
```

Pending files and settings (in Spanish): [`assets/README.md`](assets/README.md).
