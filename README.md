# Reel

A repertory film catalogue with search, genre filters, a watchlist, and a keyboard-accessible detail dialog.

Live demo: https://irfandroid.github.io/demos/reel/

## Stack

React 19, TypeScript, Vite, Phosphor icons.

## Run

```bash
npm install
npm run dev
npm run build
```

## What works

- 12 sample films with CSS-only poster art, metadata, and synopsis.
- Search by title or director; filter by genre.
- Watchlist toggle on cards and in the detail dialog; persists under `reel-watchlist-v1`.
- Detail dialog traps focus, closes on Escape, and returns focus to the opening card.
- Empty states for search results and the watchlist.

## Limits

Demo catalogue. Film metadata and ratings are hand-written sample data, not licensed from a ratings database. No streaming, accounts, or network.
