# Inbox Guardian & Email Architect Suite

A premium dark-mode email deliverability platform with an AI warm-up mentor and an AI-powered email architect. **Frontend-only** — no backend required. All user data, passwords, and templates are encrypted and stored locally in the browser.

## Features

- **Multi-user auth** — register / login with email + password, hashed with PBKDF2 + per-user salt, encrypted at rest in `localStorage`
- **AI Guardian** — 3-stage warm-up mentor with a jitter algorithm
- **Email Architect** — compose emails and get AI scoring, tone analysis, and suggestions via Groq (`llama-3.3-70b-versatile`)
- **ARIA chat bot** — global animated AI assistant available on every page; can draft email templates and hand them off to the Architect
- **Glassmorphism UI** with neon blue/violet accents, Framer Motion animations, custom Syne / JetBrains Mono / Inter typography

## Setup

```bash
npm install
cp .env.example .env
# Edit .env and add your Groq API key (free at https://console.groq.com/keys)
npm run dev
```

Open http://localhost:5173 — register an account and you're in.

## Build & Deploy to Vercel

```bash
npm run build
```

Or deploy directly:

1. Push this repo to GitHub
2. Import into [Vercel](https://vercel.com/new)
3. Vercel will auto-detect Vite — no config needed (`vercel.json` is included for SPA routing)
4. Add `VITE_GROQ_API_KEY` as an environment variable in the Vercel dashboard
5. Deploy

## Tech Stack

- React 19 + Vite 7 + TypeScript
- Tailwind CSS v4 + shadcn/ui + Radix UI
- Framer Motion, Recharts, Wouter (router)
- crypto-js for AES + PBKDF2 client-side encryption
- Groq SDK (via `fetch`) for AI

## Security Notes

- Passwords are hashed with PBKDF2 (10,000 iterations, per-user salt) before storage
- The user vault is then AES-encrypted in `localStorage`
- Because everything lives in the browser, **data is per-device** — clearing browser storage will remove all accounts on that device
- This is suitable for personal / single-device use; for true multi-device sync you would need a backend

## Scripts

- `npm run dev` — start dev server on port 5173
- `npm run build` — production build to `dist/`
- `npm run preview` — preview production build locally
- `npm run typecheck` — type-check without emitting

## License

MIT
