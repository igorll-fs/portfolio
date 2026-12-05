# Dev Works — Igor Luiz

**[Visit the live portfolio](https://dev-works.tech/)**

My full-stack developer portfolio, with project case studies and a bilingual interface. This repository contains the portfolio itself, not the applications featured in it.

![Dev Works homepage with navigation, a dark hero section, and links to services, projects, and contact](docs/images/dev-works-home.webp)

## Highlights

- **Project case studies:** [BarberBLinders](https://dev-works.tech/barberblinders.html), a scheduling and management tool for barbershops, and [TradingBot Enterprise](https://dev-works.tech/bottrading.html), an automated trading project.
- **Portuguese and English:** both languages use the same React components. A shared language context manages the selected language.
- **Chat without a backend:** the portfolio assistant uses predefined answers in both languages. Chat messages stay in the browser, and unfamiliar questions lead to suggested topics or contact links.
- **Static build:** Vite builds three HTML entry points together: the homepage and the two case studies. The site can be served without a Node.js server.

## Run locally

Use Node.js 22.13 or later in the Node 22 series, or Node.js 24 LTS. From the repository root:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173/`.

## Verify

```bash
node --test
npm run build
```

The tests exercise the chat's response selection, language handling, project links, and contact options. The build writes the static site to `dist/`.

## Code map

- [`src/components/`](src/components/) — site sections, interactions, and chat widget
- [`src/i18n/`](src/i18n/) — Portuguese and English copy and language context
- [`src/chat/replies.js`](src/chat/replies.js) — local chat response catalog and routing
- [`tests/chat-replies.test.js`](tests/chat-replies.test.js) — tests for the response router

**Stack:** React, Vite, Tailwind CSS, and Motion (Framer Motion).

**Contact:** [Portfolio contact section](https://dev-works.tech/#contato) · [GitHub](https://github.com/igorll-fs)
