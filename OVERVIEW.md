# Modus — Complete Project Overview

> **Mood-based, transition-aware music player** — *"Sequence Your Soul"*

Modus is a full-stack web application that scores tracks across **six emotional presets** (`romantic`, `energetic`, `thrill`, `chill`, `feel_good`, `melancholic`) and sequences playlists for smooth harmonic, rhythmic, and timbral flow using the **Camelot Wheel**, BPM proximity, and timbre matching.

The repository is organized into three projects:

| Folder | Role | Tech |
|---|---|---|
| [`FE/`](FE/) | **Primary React Frontend** | React 18, React Router 7, Vite 8, Tailwind CSS 3, GSAP 3, Vitest 5 |
| [`CE2/`](CE2/) | **Backend REST API & Pipeline** | Node.js, Express 5, Mongoose 9 (MongoDB), JWT, bcryptjs, Vercel serverless |
| [`CE1/`](CE1/) | **Vanilla JS Frontend** | Multi-page HTML/CSS/ES Modules + `CE1/serve.cjs` static dev server |

---

## Table of Contents

1. [High-Level Architecture & Deployment](#1-high-level-architecture--deployment)
2. [Current Directory Layout](#2-current-directory-layout)
3. [CE2 — Backend API & Data Pipeline](#3-ce2--backend-api--data-pipeline)
   - [Server, Middleware & Serverless Entry](#server-middleware--serverless-entry)
   - [Database Models (User, Song, Playlist)](#database-models)
   - [REST API Routes](#rest-api-routes)
   - [Audio Feature Extraction, Mood Scoring & Sequencing Pipeline](#audio-feature-extraction-mood-scoring--sequencing-pipeline)
4. [FE — React Single-Page Application](#4-fe--react-single-page-application)
   - [Bootstrapping, Providers & Route Map](#bootstrapping-providers--route-map)
   - [Pages & Feature Modules](#pages--feature-modules)
   - [Hooks, Helpers & API Client](#hooks-helpers--api-client)
   - ["Wine & Sand" Design System & UI Kit](#wine--sand-design-system--ui-kit)
5. [CE1 — Vanilla Frontend](#5-ce1--vanilla-frontend)
6. [End-to-End Application Flows](#6-end-to-end-application-flows)
7. [Preset Scoring & Camelot Wheel Reference](#7-preset-scoring--camelot-wheel-reference)
8. [Tech Stack, Environment Variables & Scripts](#8-tech-stack-environment-variables--scripts)

---

## 1. High-Level Architecture & Deployment

```text
                        ┌────────────────────────────────────┐
                        │           Vercel Edge              │
                        │          (vercel.json)             │
                        └─────────┬───────────────┬──────────┘
                                  │               │
         /api, /api/*             │               │  all other routes
    ┌─────────────────────────────▼───┐       ┌───▼───────────────────────────┐
    │      CE2 Serverless Wrapper     │       │     FE Static Build (FE/dist) │
    │         CE2/api/index.js        │       │    React 18 + React Router 7  │
    └─────────────────────────────┬───┘       └───────────────┬───────────────┘
                                  │                           │
                                  ▼                           │ REST + Bearer JWT
    ┌─────────────────────────────────────────────────────────▼───────────────┐
    │                      CE2 Express 5 Application                          │
    │                         (CE2/server.js)                                 │
    │   helmet ─▶ cors ─▶ morgan ─▶ rateLimit ─▶ connectDB + seed ─▶ routes   │
    └──────┬──────────────────────┬──────────────────────────┬────────────────┘
           │                      │                          │
           ▼                      ▼                          ▼
     MongoDB Atlas         CE2/pipeline/              FreqBlog API
   (users, songs,      (PlaylistSequencer,         (on-demand track
     playlists)          thresholds, Song)         audio extraction)
```

- **Unified Deployment ([`vercel.json`](vercel.json))**: Installs `CE2` and `FE` dependencies, builds `FE/` into `FE/dist`, routes `/api` and `/api/(.*)` to `CE2/api/index.js` (`maxDuration: 30`), and rewrites all other paths to `/index.html` for React Router.
- **Standalone Configs**: Dedicated Vercel configs also exist at `FE/vercel.json`, `CE2/vercel.json`, and `CE1/vercel.json`.
- **Live Deployments**:
  - React Frontend (`FE`): `https://modus-frontend-react.vercel.app/`
  - Express API (`CE2`): `https://modus-ygx3.vercel.app/`

---

## 2. Current Directory Layout

```text
Modus/
├── FE/                                 # React SPA (Vite, JavaScript)
│   ├── index.html                      # Mounts #root and loads /src/main.jsx
│   ├── .env.example                    # Optional VITE_API_BASE override instructions
│   ├── package.json                    # dev, build, preview, lint, test
│   ├── vite.config.js                  # Vite dev server (port 5500) + Vitest config
│   ├── tailwind.config.js              # Maps theme.css RGB triplets to Tailwind utilities
│   ├── postcss.config.js               # Tailwind + Autoprefixer
│   ├── eslint.config.js                # ESLint flat config for React
│   ├── vercel.json                     # SPA fallback rewrite for standalone FE deploy
│   ├── public/static/logo.png          # Static icon served at /static/logo.png
│   └── src/
│       ├── main.jsx                    # StrictMode + RouterProvider + font/CSS imports
│       ├── App.jsx                     # AuthProvider + keyed PlayerProvider + MiniPlayer
│       ├── routes.jsx                  # Route table, guards, and legacy *.html redirects
│       ├── api/
│       │   ├── client.js               # Fetch wrapper, JWT headers, 401 handler, storage helpers
│       │   └── endpoints.js            # Typed endpoint wrappers (/api/auth, /songs, /playlists)
│       ├── assets/hero_image.png       # Default artwork bundled via Vite
│       ├── context/
│       │   ├── AuthContext.jsx         # Auth state, cross-tab sync, login/signup/recover/logout
│       │   └── PlayerContext.jsx       # useReducer queue + 1s TICK timer + sessionStorage sync
│       ├── hooks/
│       │   ├── useDocumentTitle.js     # Sets & restores document.title per page
│       │   ├── usePlaylist.js          # Fetches one playlist; auto-fills empty default playlist
│       │   └── usePlaylists.js         # Fetches user playlists; ensures Dummy Playlist exists
│       ├── components/
│       │   ├── layout/                 # AppLayout, AppNavbar, PublicNavbar, AppFooter, Brand, GuestRoute, ProtectedRoute
│       │   ├── player/                 # MiniPlayer (persistent docked player)
│       │   └── ui/                     # Alert, Button, Card, Chip, ConfirmDialog, CoverImage, EmptyState, Field, Icon, IconButton, Kicker, Menu, Modal, ProgressBar, ScoreBadge, SegmentedNav, Select, Slider, Spinner, StatusBar, ui.test.jsx
│       ├── features/
│       │   ├── landing/                # MoodSequencerDemo.jsx, presets.js
│       │   ├── auth/                   # AuthHeading, LoginForm, SignupForm, ForgotForm, StrengthMeter, auth.test.jsx
│       │   ├── library/                # LibrarySkeleton, PlaylistCard, PlaylistRow
│       │   ├── playlist/               # PlaylistHero, TrackTable
│       │   ├── sequencer/              # SourcePanel, EnginePanel, PreviewPanel, ExportModal, algorithms.js, sequencer.test.jsx
│       │   └── player/                 # NowPlayingPanel, TrackDetails, QueuePanel
│       ├── lib/
│       │   ├── sequencer/              # Client-side PlaylistSequencer.js & thresholds.js
│       │   ├── cover.js, cx.js, defaultPlaylist.js, format.js, library.js, moods.js,
│       │   │   navigation.js, playerReducer.js, playlistMeta.js, slider.js,
│       │   │   songDetails.js, validation.js, volume.js
│       ├── pages/
│       │   ├── LandingPage.jsx, AuthPage.jsx, LibraryPage.jsx, PlaylistViewPage.jsx,
│       │   │   SequencerPage.jsx, PlayerPage.jsx, NotFoundPage.jsx, ThemePreview.jsx
│       └── styles/
│           └── theme.css, base.css, tailwind.css
│
├── CE2/                                # Express + MongoDB REST API (MVC)
│   ├── api/index.js                    # Vercel serverless wrapper exporting Express app
│   ├── config/
│   │   ├── env.js                      # Loads CE2/.env then root .env; exports config object
│   │   └── db.js                       # Cached Mongoose connection (global.mongoose)
│   ├── models/
│   │   ├── User.js                     # User schema, bcrypt hashing (12 rounds), comparePassword()
│   │   ├── Song.js                     # 3-layer track schema, text/preset indexes, findOrCreate/upsert/search
│   │   └── Playlist.js                 # Per-user playlist schema, computeTopMood(), updateStats(), toPublic()
│   ├── controllers/                    # auth, song, playlist, admin HTTP controllers
│   ├── services/                       # auth, song, playlist, seed business logic
│   ├── routes/                         # auth, song, playlist, admin Express routers
│   ├── middleware/                     # auth.middleware (protect, adminOnly), validate.middleware, error.middleware
│   ├── utils/                          # ApiError.js, asyncHandler.js
│   ├── pipeline/                       # FreqBlogClient.js, Song.js, SongStore.js, PlaylistSequencer.js, thresholds.js
│   ├── data/music_features.json        # 20 curated demo tracks with features & preset scores
│   ├── server.js                       # Express app initialization & local HTTP server
│   ├── vercel.json                     # Standalone CE2 serverless routing
│   ├── README.md                       # Backend API documentation
│   └── package.json                    # start, dev, test, seed scripts
│
├── CE1/                                # Vanilla HTML/CSS/JS Frontend
│   ├── index.html                      # Redirects to landing.html
│   ├── landing.html, login.html, library.html, playlist_view.html, resequence.html, player.html
│   ├── css/                            # landing.css, library.css, login.css, resequence.css
│   ├── js/                             # api.js, auth.js, validation.js, pages/*, utils/playerLauncher.js
│   ├── pipeline/                       # Browser ES-module PlaylistSequencer.js & thresholds.js
│   ├── static/                         # hero_image.png, logo.png
│   ├── serve.cjs                       # Static HTTP server on port 5500
│   └── vercel.json                     # Standalone CE1 cleanUrls config
│
├── .gitignore                          # Ignores .env, node_modules, tests, artifacts, .claude/, etc.
├── LICENSE
├── OVERVIEW.md                         # This technical reference
├── README.md                           # Quickstart & repository guide
├── package.json                        # Root scripts delegating to CE2, FE, and CE1
└── vercel.json                         # Root full-stack Vercel build & routing config
```

---

## 3. CE2 — Backend API & Data Pipeline

### Server, Middleware & Serverless Entry

- **`CE2/server.js`**: Builds and exports the Express 5 `app` (and `start()` when executed directly).
  - **Security & Parsing**: `helmet()`, `cors()` (allows dev/localhost, `CLIENT_ORIGIN`, `.vercel.app` origins), `morgan()` (skipped when `NODE_ENV === 'test'`), `express.json({ limit: '1mb' })`, `express.urlencoded({ extended: true })`.
  - **Rate Limiting**: `globalLimiter` (200 requests / 15 min per IP across all routes) and `authLimiter` (20 requests / 15 min per IP on `/api/auth`).
  - **Health Endpoints**: `GET /`, `GET /api`, `GET /health`, and `GET /api/health` return service metadata, DB connection state, and presence flags for `MONGODB_URI` and `JWT_SECRET`.
  - **DB & Seed Middleware**: Before hitting API routes, ensures `connectDB()` succeeds (returning `503` if MongoDB is unreachable) and triggers `ensureSongsSeeded()` asynchronously.
  - **Dual Route Mounts**: Mounts routers at both `/api/*` and unprefixed aliases (`/auth`, `/songs`, `/playlists`, `/admin`), followed by a 404 JSON handler and `errorMiddleware`.
- **`CE2/api/index.js`**: Imports and exports `CE2/server.js` directly for Vercel serverless functions.
- **`CE2/config/db.js`**: Uses `global.mongoose` connection caching across serverless invocations with 5s `serverSelectionTimeoutMS` and `connectTimeoutMS`.

### Database Models

1. **`User` (`CE2/models/User.js`)**
   - Fields: `username` (unique, 3–30 chars), `email` (unique, lowercase), `passwordHash` (`select: false`), `role` (`'user' | 'admin'`).
   - Pre-save hook hashes modified passwords with `bcryptjs` (`SALT_ROUNDS = 12`).
   - Methods: `comparePassword(plain)`, `toPublic()`.

2. **`Song` (`CE2/models/Song.js`)**
   - **Layer 1 (Identity)**: `isrc` (sparse unique index), `mbid`, `name`, `artist`, `album`, `release_date`, `duration_ms`, `genre`, `fetched_at`.
   - **Layer 2 (`features`)**: `happiness`, `sadness`, `aggression`, `party`, `acousticness`, `danceability`, `bpm`, `key`, `mode` (`'major' | 'minor'`), `loudness`, `timbre` (`'bright' | 'dark'`), `vocalness`, `instrumentalness`, `electronicness`, `energy`.
   - **Layer 3 (`presets`)**: `romantic`, `energetic`, `thrill`, `chill`, `feel_good`, `melancholic` (indexed descending for preset queries, plus text index on `name` + `artist`).
   - Statics: `findOrCreate(songData)`, `upsert(songData)`, `search(q, limit)`.

3. **`Playlist` (`CE2/models/Playlist.js`)**
   - Fields: `userId` (ref `User`, indexed), `name` (unique per user via compound index `{ userId: 1, name: 1 }`), `description`, `coverImage`, `tags`, `algorithm` (`[...PRESET_KEYS, 'manual', 'mixed', null]`), `isDefault`, `songs` (ordered array of `Song` ObjectIds), cached `trackCount`, `totalDurationMs`, and `topMood` (`{ key, name, score }`).
   - Virtual: `totalDurationLabel` (`"Xh Ym"` or `"Ym"`).
   - Statics & Methods: `computeTopMood(songs)`, `updateStats(playlist)`, `toPublic()`.

### REST API Routes

| Prefix | Route | Auth | Controller / Purpose |
|---|---|---|---|
| Health | `GET /`, `GET /api`, `GET /health`, `GET /api/health` | Public | Operational & database status |
| Auth (`CE2/routes/auth.routes.js`) | `POST /api/auth/signup` | Public (`authLimiter`) | Validate & create user, return JWT + user |
| | `POST /api/auth/login` | Public (`authLimiter`) | Login via `identifier` (email or username) + password |
| | `POST /api/auth/forgot-password` | Public (`authLimiter`) | Password recovery request |
| | `GET /api/auth/me` | JWT (`protect`) | Current authenticated user profile |
| | `POST /api/auth/logout` | JWT (`protect`) | Stateless logout acknowledgement |
| Songs (`CE2/routes/song.routes.js`) | `GET /api/songs?q=&limit=` | JWT (`protect`) | Auto-seeds if < 20 songs; searches MongoDB catalog |
| | `GET /api/songs/:id` | JWT (`protect`) | Fetch single track by ObjectId |
| | `POST /api/songs/search` | JWT (`protect`) | Check DB cache first, else fetch from FreqBlog & cache |
| | `POST /api/songs/bulk` | JWT (`protect`) | Batch lookup / FreqBlog extraction |
| Playlists (`CE2/routes/playlist.routes.js`) | `GET /api/playlists` | JWT (`protect`) | Fetch user playlists; auto-creates/populates Dummy Playlist with 20 demo songs |
| | `POST /api/playlists` | JWT (`protect`) | Create playlist |
| | `GET /api/playlists/:id` | JWT (`protect`) | Fetch populated playlist (auto-populates Dummy Playlist if empty) |
| | `PUT /api/playlists/:id` | JWT (`protect`) | Update metadata |
| | `DELETE /api/playlists/:id` | JWT (`protect`) | Delete user playlist |
| | `POST /api/playlists/:id/songs` | JWT (`protect`) | Add song & recompute stats |
| | `DELETE /api/playlists/:id/songs/:songId` | JWT (`protect`) | Remove song & recompute stats |
| | `POST /api/playlists/:id/resequence` | JWT (`protect`) | Run `PlaylistSequencer` for requested `algorithm` |
| | `POST /api/playlists/:id/export` & `/export` | JWT (`protect`) | Export ordered sequence as a new playlist |
| Admin (`CE2/routes/admin.routes.js`) | `POST /api/admin/seed` | `adminOnly` (`X-Admin-Secret` or admin role) | Upsert tracks from `CE2/data/music_features.json` |
| | `POST /api/admin/extract` | `adminOnly` | Trigger FreqBlog extraction for `{ tracks }` |

### Audio Feature Extraction, Mood Scoring & Sequencing Pipeline

- **`CE2/services/seed.service.js`**: Requires `CE2/data/music_features.json` directly so Vercel's bundler includes it. Exports `getDemoSongs()` and `ensureSongsSeeded()` (idempotent upsert of all 20 tracks).
- **`CE2/pipeline/FreqBlogClient.js`**: Sends batches of ≤ 50 tracks sequentially to `https://api.freqblog.com/bulk`, handles HTTP 429 retries via `Retry-After`, re-queues `"processing"` items, splits keys like `"C#-Major"` into `{ keyName, modeName }`, and approximates `electronicness`.
- **`CE2/pipeline/Song.js`**: Computes derived features (`sadness`, `vocalness`, `energy`) and the 6 mood preset scores (`_computePresets()`, null-safe `_score()`).
- **`CE2/pipeline/SongStore.js`**: Flat-file JSON store with atomic `.tmp`-then-rename writes.
- **`CE2/pipeline/PlaylistSequencer.js` & `thresholds.js`**: Filters tracks by `PRESET_THRESHOLDS` and orders them using greedy nearest-neighbour selection. In `CE2/services/playlist.service.js`, if no tracks meet the strict preset threshold, `resequencePlaylist()` falls back to `_sequence(plainSongs, algo)` across all tracks in the playlist.

---

## 4. FE — React Single-Page Application

### Bootstrapping, Providers & Route Map

- **`FE/index.html` → `FE/src/main.jsx`**: Imports self-hosted `@fontsource-variable/inter` and `@fontsource-variable/fraunces`, loads `theme.css`, `base.css`, and `tailwind.css`, and mounts `<StrictMode><RouterProvider router={router} /></StrictMode>`.
- **`FE/src/App.jsx`**:
  - `AuthProvider` wraps `Providers`.
  - `Providers` renders `<PlayerProvider key={String(isAuthenticated)}>`, so signing out or hitting a `401` immediately tears down and resets the player state.
  - Inside `PlayerProvider`, `<Outlet />` renders the active page alongside `<MiniPlayer />`.
- **`FE/src/routes.jsx`**:

| Path | Guard / Wrapper | Component | Notes |
|---|---|---|---|
| `/` | — | `LandingPage` | Public home |
| `/login`, `/signup`, `/forgot` | `GuestRoute` | `AuthPage` (`mode`) | Redirects signed-in users to `state.from` or `/library` |
| `/library` | `ProtectedRoute` → `AppLayout` | `LibraryPage` | Uses sticky `AppNavbar` + `AppFooter` |
| `/playlists/:id` | `ProtectedRoute` → `AppLayout` | `PlaylistViewPage` | Uses sticky `AppNavbar` + `AppFooter` |
| `/sequencer` | `ProtectedRoute` | `SequencerPage` | Custom viewport-height 3-column layout without footer |
| `/player` | `ProtectedRoute` | `PlayerPage` | Custom 2-column player layout; `MiniPlayer` hides here |
| `*.html` | — | `<Navigate replace />` | Redirects `/index.html`, `/landing.html`, `/login.html`, `/library.html`, `/resequence.html`, `/player.html` |
| `/__theme` | — (dev only) | `ThemePreview` | Registered only when `import.meta.env.DEV` |
| `*` | — | `NotFoundPage` | Catch-all 404 |

### Pages & Feature Modules

- **`LandingPage` (`FE/src/pages/LandingPage.jsx`)**: `PublicNavbar`, hero with `hero_image.png`, interactive `MoodSequencerDemo` (`Focus`, `Hype`, `Mellow`, `Chill` sample presets in `features/landing/presets.js`), and `AppFooter`.
- **`AuthPage` (`FE/src/pages/AuthPage.jsx`)**: Renders `LoginForm`, `SignupForm` (with `StrengthMeter` scoring 0–4), or `ForgotForm` keyed by `mode`.
- **`LibraryPage` (`FE/src/pages/LibraryPage.jsx`)**: Search input (`Field`), sort pills (`Latest Flows` vs. `Mellow Spectrum`), grid/list toggle persisted in `localStorage['modus_library_view']` (`PlaylistCard` vs. `PlaylistRow`), `LibrarySkeleton`, `EmptyState`, `StatusBar`, and `ConfirmDialog` (delete confirmation via `Modal` portal).
- **`PlaylistViewPage` (`FE/src/pages/PlaylistViewPage.jsx`)**: `PlaylistHero` (cover art, mood score badge, tags, Play / Re-Sequence / Delete buttons, duration/tracks/engine metadata) and `TrackTable` (highlights currently playing track, click any row to launch `/player`).
- **`SequencerPage` (`FE/src/pages/SequencerPage.jsx`)**: `SequencerWorkspace` (keyed on `playlistId`) containing `SourcePanel` (playlist selector + clickable song list), `EnginePanel` (6 mood algorithm radio cards + Generate button), `PreviewPanel` (`idle`, `song` detail, `loading` spinner, or `sequence` list with inline expandable track cards), and `ExportModal` (saves sequence via `POST /api/playlists/:id/export` and navigates to `/playlists/:newId`).
- **`PlayerPage` (`FE/src/pages/PlayerPage.jsx`)**: Redirects to `/library` if no queue exists. Renders `NowPlayingPanel` (mood hue gradient wash, artwork, seek `Slider`, play/pause, skip prev/next, shuffle, repeat, volume, minimize button), `TrackDetails` (BPM, key, loudness, feature progress bars, mood scores, album/release facts), and sticky `QueuePanel`.

### Hooks, Helpers & API Client

- **`FE/src/api/client.js`**: Resolves `API_BASE` from `import.meta.env.VITE_API_BASE` if set, otherwise `DEFAULT_API_BASE` (`https://modus-ygx3.vercel.app`). Attaches `Authorization: Bearer <token>` from `localStorage['modus_token']` and triggers `unauthorizedHandler()` on non-credential `401` responses.
- **`FE/src/context/PlayerContext.jsx` & `FE/src/lib/playerReducer.js`**: Pure reducer managing `START`, `CLEAR`, `TICK`, `TOGGLE_PLAY`, `NEXT`, `PREV` (restarts track if `elapsed > 3`), `SELECT`, `SEEK`, `TOGGLE_SHUFFLE`, `CYCLE_REPEAT` (`off` → `one` → `all`), and `SET_VOLUME`, persisted to `sessionStorage['modus_player_queue']`.
- **`FE/src/hooks/usePlaylists.js` & `usePlaylist.js`**: Fetch playlist data and delegate default starter creation/backfill to `FE/src/lib/defaultPlaylist.js` (uses an `inFlight` lock so React `StrictMode` double-effects in dev never create duplicate Dummy Playlists).
- **Vitest Unit Tests**: `FE/src/components/ui/ui.test.jsx`, `FE/src/features/auth/auth.test.jsx`, and `FE/src/features/sequencer/sequencer.test.jsx`.

### "Wine & Sand" Design System & UI Kit

- **Palette (`FE/src/styles/theme.css`)**: Light sand surfaces (`#f4ead8` page background, `#faf4e9` cards, `#f6eddd` bars), wine-tinted near-black text (`#2b1218`), deep wine-red primary accent (`#721c2e`), 1px `outline-variant` borders (`#d9c9ae`), and 2px focus rings.
- **Typography**: Self-hosted `Fraunces Variable` (display headings), `Inter Variable` (body), `Geist Mono` (labels/telemetry), and `Material Symbols Outlined` (icons).
- **Mood Data Hues (`FE/src/lib/moods.js`)**: High-contrast hues (`romantic` `#be185d`, `energetic` `#c2410c`, `thrill` `#7e22ce`, `chill` `#0e7490`, `feel_good` `#854d0e`, `melancholic` `#1d4ed8`, `mix` `#7a1f33`) used across chips, progress bars, queue scores, and player washes.

---

## 5. CE1 — Vanilla Frontend

`CE1/` preserves the original multi-page HTML/CSS/ES-Module frontend wired to the `CE2` REST API:

- **Pages**: `index.html` (redirects to `landing.html`), `landing.html`, `login.html`, `library.html`, `playlist_view.html`, `resequence.html`, `player.html`.
- **Scripts (`CE1/js/`)**: `api.js` (auto-resolves `localhost:5000`, same-origin `modus-ygx3`, or `https://modus-ygx3.vercel.app`), `auth.js`, `validation.js`, page controllers in `js/pages/`, and `js/utils/playerLauncher.js`.
- **Sequencer (`CE1/pipeline/`)**: Browser ES-module `PlaylistSequencer.js` and `thresholds.js`.
- **Local Server (`CE1/serve.cjs`)**: Zero-dependency Node HTTP server on port `5500` supporting clean URLs and ES-module MIME types.

---

## 6. End-to-End Application Flows

### Authentication & Session Flow
1. Guest opens `/login` (or `/signup` / `/forgot`) via `GuestRoute`.
2. Client validates fields (`FE/src/lib/validation.js`), sends `POST /api/auth/login` (or `/signup`), and stores JWT + user in `localStorage` (`modus_token`, `modus_user`) and `sessionStorage` (`modus_user`).
3. `AuthContext` updates `isAuthenticated = true`; `GuestRoute` redirects to `/library` (or `location.state.from`).
4. On any `401` response or Sign Out, `clearSession()` clears tokens and `modus_player_queue`, `AuthContext` resets state, `PlayerProvider` remounts cleanly, and `ProtectedRoute` sends the user to `/login`.

### Library, Sequencing & Playback Flow
1. `LibraryPage` calls `GET /api/playlists`. Both `CE2` (`playlist.service.js`) and `FE` (`defaultPlaylist.js`) ensure `"Dummy Playlist"` exists and contains the 20 seeded catalog tracks.
2. Opening `/playlists/:id` loads populated songs; clicking **Re-Sequence** navigates to `/sequencer?id=:id`.
3. `SequencerPage` calls `POST /api/playlists/:id/resequence` (falling back to local `PlaylistSequencer` if needed) and displays ordered results in `PreviewPanel`.
4. **Save to Library** opens `ExportModal` (via `Modal` portal into `document.body`), calls `POST /api/playlists/:id/export`, and navigates to `/playlists/:newId`.
5. Clicking Play on any card, playlist hero, or track row runs `useLaunchPlayer()`, dispatches `START` into `PlayerContext`, persists the queue to `sessionStorage['modus_player_queue']`, and navigates to `/player`. Minimizing or browsing activates the docked `MiniPlayer` synced to the same 1-second playback clock.

---

## 7. Preset Scoring & Camelot Wheel Reference

### Audio Feature Derivation (`CE2/pipeline/Song.js`)

| Derived feature | Formula |
|---|---|
| `sadness` | `1 − valence` |
| `vocalness` | `1 − instrumentalness` |
| `electronicness` | Estimated from genre keywords + energy + danceability (`CE2/pipeline/FreqBlogClient.js`) |
| `energy` | `aggression×0.35 + danceability×0.25 + electronicness×0.20 + loudnessScore×0.20` |

### Mood Preset Formulas & Thresholds

| Preset | Weighted Formula | Min Threshold |
|---|---|---|
| **Romantic** | `happiness×0.30 + acousticness×0.25 + vocalness×0.20 + (1−aggression)×0.15 + (1−electronicness)×0.10` | `0.57` |
| **Energetic** | `energy×0.35 + danceability×0.25 + electronicness×0.20 + aggression×0.10 + bpmScore(120–180)×0.10` | `0.58` |
| **Thrill** | `aggression×0.35 + energy×0.30 + (1−happiness)×0.20 + electronicness×0.15` | `0.55` |
| **Chill** | `(1−energy)×0.30 + acousticness×0.25 + (1−aggression)×0.20 + (1−danceability)×0.15 + bpmSlowScore×0.10` | `0.57` |
| **Feel Good** | `happiness×0.35 + party×0.25 + danceability×0.25 + energy×0.15` | `0.60` |
| **Melancholic** | `sadness×0.35 + acousticness×0.20 + vocalness×0.20 + (1−energy)×0.15 + (1−party)×0.10` | `0.55` |

### Transition Score & Camelot Wheel Compatibility

```text
transitionScore = keyCompat    × 0.40
                + bpmCompat    × 0.35
                + timbreCompat × 0.15
                + presetScore  × 0.10
```

| Condition | Key Score |
|---|---|
| Same key & mode | `1.00` |
| Same Camelot number, different mode (relative major/minor) | `0.85` |
| Adjacent on wheel (distance 1), same mode | `0.80` |
| Adjacent on wheel (distance 1), different mode | `0.60` |
| Distance 2, same mode | `0.55` |
| Distance 2, different mode | `0.40` |
| Distance ≥ 3 | `0.20` |
| Unknown key | `0.65` |

- **BPM compatibility:** `1 − min(1, |bpmA − bpmB| / 60)` (`0.70` if either BPM is missing).
- **Timbre compatibility:** same timbre = `1.00`, different = `0.35`, unknown = `0.70`.

---

## 8. Tech Stack, Environment Variables & Scripts

### Environment Variables

**Backend (`CE2/.env` or root `.env`, loaded in `CE2/config/env.js`)**

| Variable | Default / Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Required | MongoDB Atlas / local connection string |
| `JWT_SECRET` | Required | HMAC secret for signing JWTs |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `NODE_ENV` | `production` | Runtime environment (`development`, `production`, `test`) |
| `PORT` | `5000` | Local HTTP port |
| `CLIENT_ORIGIN` | `http://localhost:5500` | Allowed CORS frontend origin |
| `ADMIN_SECRET` | `change_me_in_production` | `X-Admin-Secret` header for `/api/admin/*` |
| `FREQBLOG_API_KEY` | Optional | FreqBlog API key for live feature extraction |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REDIRECT_URI` | Optional | Reserved for future Spotify integration |

**Frontend (`FE/.env`, see `FE/.env.example`)**

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE` | `https://modus-ygx3.vercel.app` | Optional API base URL override (e.g. `http://localhost:5000` for local `CE2`) |

### NPM Scripts (run from project root)

| Command | Delegates to | What it does |
|---|---|---|
| `npm run install:all` | `CE2` & `FE` | Install dependencies for both backend and React frontend |
| `npm run dev:backend` / `npm run dev` | `CE2` | Start Express API with `nodemon` (`http://localhost:5000`) |
| `npm start` | `CE2` | Start Express API with `node` |
| `npm run seed` | `CE2` | Upsert 20 songs from `CE2/data/music_features.json` into MongoDB |
| `npm test` | `CE2` | Run CE2 backend verification suites |
| `npm run dev:frontend` | `FE` | Start Vite dev server (`http://localhost:5500`) |
| `npm run build:frontend` | `FE` | Build React production bundle into `FE/dist` |
| `npm run test:frontend` | `FE` | Run Vitest unit tests (`npm --prefix FE test`) |
| `npm run dev:ce1` | `CE1` | Start vanilla static server (`node CE1/serve.cjs` on `http://localhost:5500`) |

---

*Last updated: December 2026*
