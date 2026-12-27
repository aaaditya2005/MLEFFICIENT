# ML Efficient Website

This repository contains the ML Efficient event website and its admin panel. The frontend is a React app built with Vite and TypeScript. A small Express server supports local development; Vercel API functions handle production admin and configuration requests.

## Getting Started

Requirements: Node.js 20 or newer and npm.

```powershell
npm ci
```

The local server requires admin credentials. Create a `.env` file in the repository root; it is ignored by Git:

```env
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=paste-a-bcrypt-hash-here
SESSION_SECRET=paste-a-random-secret-of-at-least-32-characters-here
```

Generate a password hash in PowerShell. Enter your chosen password when prompted; paste the printed hash into `.env`.

```powershell
$env:NEW_ADMIN_PASSWORD = Read-Host "Admin password"
node --input-type=module -e "import bcrypt from 'bcryptjs'; console.log(await bcrypt.hash(process.env.NEW_ADMIN_PASSWORD, 12));"
Remove-Item Env:NEW_ADMIN_PASSWORD
```

Generate a session secret:

```powershell
node --input-type=module -e "import { randomBytes } from 'node:crypto'; console.log(randomBytes(32).toString('hex'));"
```

Start the frontend and local API together:

```powershell
npm run dev
```

Open `http://localhost:5173` for the website or `http://localhost:5173/admin` for the admin panel. The default admin username is `admin` unless `ADMIN_USERNAME` is set. Use the password that matches `ADMIN_PASSWORD_HASH`.

## Project Map

- `src/main.tsx`: React entry point; selects the homepage or `/admin`.
- `src/HomePage.tsx`: Loads shared configuration, computes dates and registration status, and composes the homepage.
- `src/siteConfig.ts`: Shared types, defaults, old-config migrations, schedule, and date helpers.
- `src/AdminPanel.tsx`: Admin sign-in and controls for event dates, registration, location, and problem-statement releases.
- `src/*Section.tsx`, `src/SiteHeader.tsx`, `src/SiteFooter.tsx`: Focused UI components for homepage sections.
- `src/Countdown.tsx`, `src/NeuralBackground.tsx`: Countdown and animated background components.
- `src/index.css`: Global styles for the public site and admin panel.
- `public/assets/`: Static images and logos referenced by the UI.
- `server.js`: Local Express API and session handling.
- `api/index.js`, `api/[...path].js`: Vercel API handler and catch-all route.
- `vite.config.ts`: Vite setup and local `/api` proxy to port `4173`.
- `vercel.json`: SPA rewrite for `/admin` and other frontend routes.

## How Configuration Works

`siteConfig.ts` defines the initial event configuration and types. The homepage and admin load saved config from `GET /api/config`, then merge it with defaults so new fields can be added without breaking older saved data.

The admin saves the full config with `PUT /api/config`. Problem statements have a title, description, optional document URL, and release toggle. Only released statements appear publicly. Add or change the default schedule in `defaultSchedule` in `siteConfig.ts`; the displayed dates are calculated from the Day 1 and Day 2 dates.

Local development persists admin changes in the ignored `data/site-config.json` file. Vercel deployments use Vercel Blob instead. Configure these environment variables in the Vercel project settings:

- `ADMIN_USERNAME` (optional; defaults to `admin`)
- `ADMIN_PASSWORD_HASH`
- `SESSION_SECRET` (at least 32 characters)
- `BLOB_READ_WRITE_TOKEN` (required for production config reads and saves)

Never commit `.env`, passwords, password hashes, session secrets, or storage tokens. `data/site-config.json`, `dist/`, and `node_modules/` are also ignored by Git.

## Build and Preview

```powershell
npm run build
npm run preview
```

`npm run build` creates the production frontend in `dist/`. `npm run preview` serves that build locally. There is no automated test script configured yet; run the production build after frontend or API changes.

## Registration responses

The registration API uses the deployed Google Apps Script to save responses in Sheets and receipts in Drive. Set `REGISTRATION_SCRIPT_URL` and `REGISTRATION_SCRIPT_KEY` on the server and restart it after changing them.
