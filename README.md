# CampusConnect — Student Community Portal

A modern, responsive, zero-dependency student community portal built with semantic HTML5, CSS custom properties (light & dark mode), and modular JavaScript with automatic `localStorage` persistence.

- **Live Demo:** https://campus-connect-qnst.vercel.app/
- **GitHub Repository:** https://github.com/tarunojha4/CampusConnect

## Features

- **Community Feed & Q&A** — Share posts, questions, study tips, project showcases, and **interactive polls** with live percentage bars. Includes likes, bookmarks, expandable comment threads, category & tag filters, sorting (Most Recent / Most Liked / Most Discussed), and pinned announcements.
- **Campus Events** — Browse upcoming events by category or `Going`, view event detail modals, RSVP/cancel with live attendee counts, and host new events.
- **Clubs & Organizations** — Discover student clubs, join/leave orgs (joined clubs appear directly in the left sidebar), inspect club details, and launch new clubs.
- **Study Groups** — Create and join course-based study pods with live seat capacity indicators and open-spot filtering.
- **Campus Marketplace** — Buy, sell, or share textbooks, electronics, dorm gear, bikes, and tutoring. List items, mark listings as sold/available, remove listings, or message sellers.
- **Student Directory** — Browse students by major, inspect profiles, and connect/disconnect.
- **Saved & Profile** — Edit your profile (name, handle auto-update, major, class year, dorm/area, bio, interests, avatar accent), manage saved posts, your posts, RSVPs, joined clubs, study groups, listings, and clear all local data anytime.
- **Global Instant Search** — Press `/` (or use the topbar search) to search across posts, events, clubs, study groups, marketplace items, and students simultaneously.
- **Notifications & Theme** — Unread notifications dropdown updated automatically by your actions, plus a persistent Light/Dark mode toggle.
- **Responsive Design** — Three-column desktop workspace, collapsible mobile drawer, and thumb-friendly mobile bottom navigation bar.

## Tech Stack

- **Frontend:** HTML5, CSS3 (design tokens + dark mode), Vanilla JavaScript (ES6+)
- **Storage:** Browser `localStorage` (starts completely clean and ready to use)
- **Local Server:** Zero-dependency Node.js static file server (`server.js`)
- **Hosting:** Vercel (configured via `vercel.json` and `.vercelignore`)

## Quick Start

### Option 1: Open directly
Open `index.html` in any modern browser. No build step or installation is required.

### Option 2: Run locally with Node.js
```bash
git clone https://github.com/tarunojha4/CampusConnect.git
cd CampusConnect
npm start
```
Then visit **http://localhost:3000**.

### Syntax Check
```bash
npm run check
```

## Deployment

### Vercel
This repository includes [vercel.json](vercel.json) (static hosting + security headers) and [.vercelignore](.vercelignore):
1. Open [vercel.com/new](https://vercel.com/new) and import `tarunojha4/CampusConnect`.
2. Click **Deploy** — Vercel serves the static site automatically on every push to `main`.

### GitHub Pages
In **Settings → Pages**, select **Deploy from a branch** → `main` / `/ (root)` → **Save**.

## Project Structure

```text
CampusConnect/
├── index.html        # App shell, header, sidebars, bottom nav, native <dialog>
├── css/
│   └── styles.css    # Design system tokens, light/dark themes, responsive layout
├── js/
│   ├── utils.js      # HTML escaping, timestamps, avatars, tags, toast helper
│   ├── data.js       # Clean initial state & date helper
│   ├── store.js      # localStorage-backed state store & actions
│   ├── renderers.js  # View templates, right contextual rail, search & modals
│   └── app.js        # Hash router, event delegation, modals & shortcuts
├── server.js         # Zero-dependency Node.js static file server
├── vercel.json       # Vercel static deployment & security headers config
├── .vercelignore     # Files excluded from Vercel uploads
├── package.json      # Scripts (start, check)
└── README.md
```

## Note on Data Persistence

All posts, events, clubs, study groups, listings, and profile details are currently stored locally in each user's browser (`localStorage`). To share data live across multiple students and accounts, a backend (such as Firebase Auth + Firestore) can be connected next.

## License

MIT
