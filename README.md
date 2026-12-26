# khelahost-web

Next.js (App Router, TypeScript/TSX, Tailwind CSS) web app for **KhelaHost** — mirroring the Flutter mobile app's tournament hosting, live room credentials, virtual coin economy, winner claims, legal policies, and self-service account deletion.

## Features

- **Authentication**: Email/password sign-in, account creation (`+50` Welcome Coins), and read-only Guest mode via Firebase Auth.
- **Public Tournaments & Search**: Live Firestore lobby stream, search, and 8-game category filter chips.
- **Host Tournament**: Kickoff scheduling, "Set Room ID & Password Later", automated credential reveal timers, player capacity (`2–100`), prize pool, rules, and atomic `50` Coin deduction.
- **Live Tournament Rooms**: Real-time countdown, access-locked Room ID/Password with mask/copy/share, join (`50` Coins) & leave controls, host match management, and 3-hour winner claim window.
- **Winner Claims & Upload Proxy**: Screenshot upload via `/api/upload` (Freeimage.host primary, Catbox.moe fallback, compressed JPEG canvas fallback), payout wallet selection (`bKash`, `Nagad`, `Rocket`, `Upay`, `Bank`, `Other`), zoomable proof viewer, and approve/reject review dialogs.
- **Coins & Rewards Wallet**: Daily login bonus (`+15`), interactive 10-second rewarded ad modal (`+10`, up to `5/day`), and real-time transaction history.
- **Legal & Account Deletion**: `/privacy-policy`, `/terms-and-conditions`, and `/delete-account` (with self-service password re-authentication & permanent deletion of Auth user, wallet, and transaction ledger), plus permanent redirects for legacy `.html` URLs.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run dev` — Start local development server
- `npm run typecheck` — Run TypeScript type check
- `npm run lint` — Run ESLint
- `npm run build` — Build for production
- `npm run start` — Start production server

Optional environment overrides are listed in `.env.example`.
