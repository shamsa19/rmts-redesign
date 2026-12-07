# RMTS Redesign

Part 3 of the HCI course project for **ITU BLG 551E**.

RMTS is a rheumatoid-arthritis monitoring system with two parts: a **patient mobile app** and a **doctor web dashboard**. This repository holds our redesign as a demo that runs on a laptop in one browser window:

- the patient app inside a phone-sized frame (390×844) on the left
- the doctor dashboard on the right

Both halves share one in-browser data store, so an appointment booked in the app shows up on the doctor's schedule. There is no backend: data lives in React context, is saved to `localStorage`, and is synced between tabs with `BroadcastChannel`.

## Run it

Needs [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173/rmts-redesign/).

| Route | Shows |
| --- | --- |
| `#/` | Demo page: phone frame + dashboard side by side |
| `#/app` | Patient app only |
| `#/dashboard` | Doctor dashboard only |

The app uses hash routes (`#/app`) so the same build works on GitHub Pages and from a local folder without server rewrites.

## Build static files (for a USB stick)

```bash
npm run build
```

This writes the finished site to `dist/`. Copy the project folder (or just `dist/` plus `package.json`) to the USB stick.

On the presentation laptop, serve it with:

```bash
npm run preview
```

and open http://localhost:4173/rmts-redesign/. Browsers block JavaScript modules opened straight from `file://`, so double-clicking `dist/index.html` will show a blank page. Use `npm run preview` (or any static server) instead.

The Inter font loads from Google Fonts. Offline, the page falls back to the system font.

## Live version

Every push to `main` builds and deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## Folder ownership

```
src/
  app/          patient mobile app      owner: Sham
  dashboard/    doctor dashboard        owner: Shams
  shared/       store.ts, theme.css     shared, agree changes together
  DemoPage.tsx  phone frame + dashboard layout
```

- `src/shared/store.ts`: demo patients, readings and appointments, with seed data. Use the `useStore()` hook; `resetDemo()` restores the seed data.
- `src/shared/theme.css`: colour variables and base styles. Body text in the app is at least 17px.

No Firebase, no Expo, no backend. Everything runs with `npm run dev`.
