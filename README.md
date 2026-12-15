# Intechrest Indonesia — Website Project

A **complete, functional, zero-build static website** for Intechrest Indonesia, a
fictional software studio in Jakarta offering B2C/B2B service booking and project
inquiries across six practice areas: website development, mobile apps, desktop
apps, UI/UX design, IT consulting & cybersecurity, and IoT development.

**Everything runs client-side**: public landing site + booking flow, and a full
admin panel (login, dashboard, CRUD, booking management, customers) — no backend,
no build step, no npm install.

- **Stack:** HTML5 · CSS3 · Vanilla JavaScript (ES6) · Three.js (CDN, optional)
- **Persistence:** browser `localStorage` (demo only — see [Limitations](#-limitations-of-localstorage-demo))
- **Deployment:** static hosting — Vercel / Netlify / GitHub Pages, all three work with **zero code changes**

---

## 1. Quick start (local)

**Option A — just open it**

Open `index.html` by double-clicking it. Everything works, including the admin
panel (`admin.html`), Three.js excepted: the 3D hero uses a CDN script, so when
opening via `file://` while offline it gracefully falls back to a static SVG
illustration (by design).

**Option B — tiny static server (recommended)**

```bash
# any of these, from inside this folder:
python3 -m http.server 8080        # then visit http://localhost:8080
npx serve .                        # if you have Node installed
```

No build tools, no package.json, no dependencies to install. The `js/` and
`css/` files are the source — there is nothing to compile.

---

## 2. Demo login — admin panel

Open `admin.html` (or the *Admin Panel →* link in the site footer).

| Field    | Value                    |
| -------- | ------------------------ |
| Email    | `admin@intechrest.id`    |
| Password | `demo123`                |

> ⚠️ **This authentication is a browser-side demo only.** The credentials are
> visible in `js/storage.js` to anyone who opens dev tools. It exists purely so
> you can tour the panel. Never ship client-side auth like this to production —
> use a real backend with server-side sessions.

The demo session is stored in `localStorage`, so refreshing keeps you logged in;
*Log out* (with confirmation) ends it.

---

## 3. What is inside

### Public site — `index.html` (12 sections)

1. **Header** — sticky, blur, mobile hamburger menu, *Start a Project* CTA, scroll-progress bar
2. **Hero** — editorial headline + lightweight **Three.js** 3D visual (wireframe icosahedrons + particle field) that reacts to scroll and pointer; static SVG fallback if Three.js/WebGL is unavailable
3. **About** — studio story, values, key facts
4. **Services** — bento grid rendered **dynamically from localStorage** (6 categories, 25 sub-services, indicative pricing); click a card for a detail modal
5. **Why Choose Us** — 4 differentiators
6. **Portfolio** — filterable grid (6 seeded projects, SVG cover art), case-study modals
7. **How It Works** — 6-step timeline from inquiry to delivery
8. **Booking form (core)** — 10 fields: Full Name, Email, WhatsApp, Company (optional), Service Categories (multi-select), Project Name, Description, Budget, Expected Completion Date, Notes. Inline validation → unique booking reference (`INT-2026-XXXXX`) → stored → **confirmation panel** with summary + WhatsApp follow-up link
9. **Testimonials** — 3 entries, **clearly labelled as demo content**
10. **Microblog** — latest posts from localStorage, read-in-modal
11. **Contact** — WhatsApp / email / address / hours + stylised map
12. **Footer** — links, services, admin access

### Admin panel — `admin.html` (8 modules)

1. **Login** — show/hide password, demo credentials hint, security warning
2. **Dashboard** — 6 summary cards (services, portfolio, total / pending / approved / completed requests), status distribution + category charts (pure CSS), 5 most recent requests
3. **Services CRUD** — full editor incl. dynamic sub-service rows (name / description / price), icon, order, featured flag
4. **Portfolio CRUD** — title, category, year, client, stack, summary, case study, image URL (with generated SVG fallback), featured/published flags
5. **Microblog CRUD** — posts with tag, author, date, read time, excerpt, content, draft/published
6. **Bookings management** — the 8-state workflow (`New Request → Under Review → Discussion → Quotation Sent → Approved → In Development → Completed / Rejected`) with colored badges, status updates, internal notes, search (name / email / project / ID), filters (status × service category), delete with confirmation, one-click WhatsApp customer contact
7. **Customers** — auto-collected from booking submissions (upserted per email), with request counts and last activity; *Sync from bookings* rebuilds the list
8. **Data & Storage** — export/import JSON, reset demo seed, clear-all danger zone, storage usage, localStorage limitations

Every destructive action (delete, reset, clear, import, logout) asks for
confirmation; every mutation confirms with a toast notification; empty and
error states are designed for.

---

## 4. Project structure

```
intechrest-indonesia/
├── index.html              # Public landing page (12 sections)
├── admin.html              # Admin panel (login + 7 views)
├── README.md               # This file
├── vercel.json             # Vercel config (clean URLs, headers)
├── netlify.toml            # Netlify config (publish root, security headers)
├── .nojekyll               # GitHub Pages marker (bypass Jekyll)
├── css/
│   ├── style.css           # Public design system (~1,300 lines)
│   ├── admin.css           # Admin design system
│   └── responsive.css      # Breakpoints: 1100 / 1024 / 768 / 480 / 380px
├── js/
│   ├── storage.js          # localStorage data layer + seed data + session
│   ├── components.js       # Toasts, modals, confirm dialogs, icons, helpers
│   ├── navigation.js       # Sticky header, mobile menu, progress bar
│   ├── animations.js       # Three.js hero (+ fallback), reveals, counters
│   ├── services.js         # Services bento grid + detail modal
│   ├── portfolio.js        # Portfolio grid, filters, case-study modal
│   ├── microblog.js         # Blog cards + read modal
│   ├── booking.js          # Booking form, validation, confirmation panel
│   ├── admin.js            # Admin panel controller (all views + CRUD)
│   ├── dashboard.js        # Dashboard stats & charts
│   └── main.js             # Public page orchestrator
└── assets/
    ├── images/             # 6 SVG portfolio cover art files
    ├── icons/              # favicon.svg
    └── logo/               # logo.svg
```

### Design system (memo) — matched to the official Intechrest Instagram branding

The palette mirrors the company's Instagram identity: signature sky blue + white +
charcoal navy, with playful coral accents (as seen across their social media
portfolio tiles).

| Token           | Value     | Role                                        |
| --------------- | --------- | ------------------------------------------- |
| Mist            | `#E8F1F8` | ~60% backgrounds (light sky-tinted)        |
| Sky             | `#62AEE0` | ~30% surfaces, icons, tags, timeline       |
| Sky-light       | `#7EC8E3` | signature brand sky — strokes on dark      |
| Intechrest blue | `#1E5FA8` | ~10% CTAs, links, focus (AA with white)    |
| Coral           | `#F08A6B` | playful brand accent, demo badges, logo    |
| Ink             | `#13233F` | charcoal-navy text, dark sections, footer  |

Type: **Playfair Display** for editorial headings, **Inter** for body/UI —
loaded from Google Fonts with system-font fallbacks.

---

## 5. Deployment (zero code changes)

All paths inside the HTML are **relative** (`css/…`, `js/…`, `assets/…`,
`admin.html`), so the same files work at a domain root *and* under a sub-path
like `username.github.io/repository-name/`.

### Vercel

1. Push the folder contents to a Git repository (GitHub/GitLab/Bitbucket).
2. Vercel → *New Project* → import the repo.
3. Vercel auto-detects a static site — **no build command, no output directory** needed.
4. `vercel.json` adds clean URLs + security headers. Deploy.

Or drag-and-drop: `vercel deploy` from the folder with the Vercel CLI.

### Netlify

1. Netlify → *Add new site* → *Deploy manually* → **drag & drop the folder** — done.
2. Or connect the Git repo: `netlify.toml` already sets `publish = "."`, no build command.
3. Security headers (X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) come from `netlify.toml`.

### GitHub Pages

1. Create a repository and push these files to the default branch (e.g. `main`).
2. Repo **Settings → Pages → Build and deployment → Source: *Deploy from a branch*** → branch `main`, folder `/ (root)`.
3. Site goes live at `https://<username>.github.io/<repo-name>/`.
4. `.nojekyll` tells GitHub Pages to serve files as-is (no Jekyll processing — required so `assets/` and dotfiles are served verbatim).

---

## 6. ⚠️ Limitations of localStorage (demo)

This project uses **localStorage as a demo persistence layer** so the full
product can run with zero infrastructure. Be aware:

- **Per-browser, per-device.** Data saved by a visitor on their laptop is invisible to everyone else — including you. The admin panel edits *your* browser's copy only.
- **No real multi-user admin.** Two admins on different machines never see each other's changes.
- **Fragile storage.** Clearing browser data, private/incognito windows, storage quota pressure, or some browser cleanup tools can wipe everything with no recovery.
- **No privacy / no integrity.** Anyone with dev tools can read or rewrite the data. Client-side "auth" is a tour guide, not a lock.
- **~5 MB quota.** Fine for hundreds of records; not for real workloads.

**For production:** move the data layer behind an API (`storage.js` is the only
file that touches `localStorage`; swap it for `fetch()` calls to a backend —
Supabase, Firebase, PocketBase, or your own API — and replace the demo login
with server-side sessions).

---

## 7. Performance & accessibility notes

- Three.js is a single CDN `<script defer>`; if it fails to load (offline, blocked), `animations.js` detects the missing `window.THREE` and shows the static SVG fallback — the site is never broken by the 3D layer.
- `prefers-reduced-motion` disables the 3D animation loop (renders one static frame), float animations, reveal transitions and smooth scrolling.
- The hero renderer caps `devicePixelRatio` at 2, pauses when the tab is hidden, and uses `powerPreference: low-power`.
- Semantic landmarks (`header/main/section/footer/nav`), skip-link, focus-visible styles, labelled form fields, `aria-expanded` on toggles, `role=dialog` modals with Escape-to-close, `aria-live` toast region, and AA-checked color contrast on text and CTAs.
- Responsive at 1024 / 768 / 480 / 380px; tables scroll horizontally on small screens; the admin sidebar becomes a drawer.

---

## 8. Browser support

Latest Chrome, Edge, Firefox, and Safari. Uses CSS custom properties, `color-mix()`
(for status badges), flex/grid, and classic scripts — no ES modules, so it also
runs when opened directly from disk.

---

## 9. Troubleshooting

| Symptom | Cause & fix |
| --- | --- |
| 3D hero shows a flat illustration | Three.js CDN is blocked/offline — **intended fallback**, nothing to fix. |
| Admin data looks "reset" | You switched browsers / cleared storage — localStorage is per-browser by design. |
| Bookings from the public form don't appear in admin | Both pages must be the same origin (same protocol + host + port). Serve them from one static server rather than mixing `file://` and `http://`. |
| Fonts look generic | Google Fonts CDN blocked — system fallbacks are already in place. |
| Want the original demo content back | Admin → **Data & Storage → Reset demo data**. |

---

© 2026 Intechrest Indonesia (demo project). All names, clients, and figures in
the seed data are illustrative.
