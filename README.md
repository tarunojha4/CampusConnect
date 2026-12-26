# CampusConnect — Student Community Portal

A modern, responsive, zero-dependency student community portal built with semantic HTML5, CSS custom properties (light & dark mode), and modular JavaScript with full `localStorage` persistence.

## Features

- **Community Feed** — Share posts, questions, study tips, project showcases, and **interactive polls** with live percentage bars. Includes likes, bookmarks, expandable comment threads, category filters, tag filtering, sorting (Latest / Most Liked / Most Discussed), and pinned announcements.
- **Campus Events** — Browse upcoming events by category or `My RSVPs`, view rich detail modals, RSVP/cancel with live attendee counts, and host new events.
- **Clubs & Organizations** — Discover student clubs, join/leave orgs (joined clubs pin directly to the left sidebar), inspect club details, and launch a new club.
- **Study Groups** — Find course-based study pods (`CS 201`, `MATH 104`, `BIO 110`, etc.) with live seat capacity indicators, or create your own study group.
- **Campus Marketplace** — Buy, sell, trade textbooks, electronics, dorm gear, bikes, and tutoring. List items, mark your listings as sold/relisted, remove listings, or message sellers.
- **Student Directory** — Browse students by major area, inspect full student profiles, and connect/disconnect.
- **Saved & Profile** — Edit your profile (name, major, year, dorm, bio, interests, avatar color), manage saved posts, your posts, RSVPs, joined clubs, listings, and clear local data anytime.
- **Global Instant Search** — Press `/` (or use the topbar search) to filter across posts, events, clubs, marketplace items, and students simultaneously.
- **Notifications & Theme** — Unread notifications dropdown with automatic updates from your actions, plus a persistent Light/Dark mode toggle.
- **Responsive Design** — Three-column desktop workspace, collapsible tablet/mobile drawer, and thumb-friendly mobile bottom navigation bar.

## Quick Start

### Option 1: Open directly
Open `index.html` in any modern browser. All data is stored locally in `localStorage`.

### Option 2: Run with Node.js
```bash
npm start
```
Then visit `http://localhost:3000`.

### Syntax Check
```bash
npm run check
```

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
│   ├── renderers.js  # View templates for every section & right contextual rail
│   └── app.js        # Router, event delegation, modals, search & keyboard shortcuts
├── server.js         # Zero-dependency Node.js static file server
├── package.json
└── README.md
```
