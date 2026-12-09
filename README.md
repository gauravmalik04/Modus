# Modus 🎵

> **Mood-based, transition-aware music player** — *"Sequence Your Soul"*

🚀 **Live Demo / Deployment (FE):** [https://modus-frontend-react.vercel.app/](https://modus-frontend-react.vercel.app/)
**Backend Deployment (CE2 API):** [https://modus-ygx3.vercel.app/](https://modus-ygx3.vercel.app/)

Modus is a full-stack music application that generates **mood-aware, harmonically-smooth playlists** from a curated song library. Instead of random shuffle, Modus scores every song against six emotional presets and sequences them using the **Camelot Wheel**, BPM proximity, and timbre matching to create seamless listening journeys.

---

## Table of Contents

1. [How It Works — Big Picture](#1-how-it-works--big-picture)
2. [Project Structure](#2-project-structure)
3. [The Data Pipeline (Back-End)](#3-the-data-pipeline-back-end)
4. [The Mood & Scoring System](#4-the-mood--scoring-system)
5. [The Sequencing Algorithm](#5-the-sequencing-algorithm)
6. [The Front-End Pages (FE)](#6-the-front-end-pages-fe)
7. [Auth System](#7-auth-system)
8. [Persistent Storage](#8-persistent-storage)
9. [Tech Stack](#9-tech-stack)
10. [Getting Started](#10-getting-started)

---

## 1. How It Works — Big Picture

Modus is organized into a curated audio pipeline and a live full-stack web application:

### Phase 1 — Audio Feature Pipeline & Seed Catalog

```
Track Metadata  →  FreqBlog API  →  Song objects  →  CE2/data/music_features.json  →  MongoDB
```

Audio features (BPM, key, valence, energy, danceability, acousticness, loudness, timbre, genre) are fetched via `CE2/pipeline/FreqBlogClient.js`, wrapped into `Song` objects (`CE2/pipeline/Song.js`) that compute six preset scores, and stored in `CE2/data/music_features.json`. The backend (`CE2/services/seed.service.js`) automatically seeds these 20 tracks into MongoDB when needed.

### Phase 2 — Live App (React SPA + Express REST API)

```
Landing (/)  →  Login (/login)  →  Library (/library)  →  Playlist View (/playlists/:id)  →  Sequencer (/sequencer)  →  Player (/player)
```

The React frontend (`FE/`) authenticates against the Express + MongoDB API (`CE2/`), loads the user's playlists (auto-creating and populating a default **"Dummy Playlist"** with the 20 catalog songs), runs mood-based harmonic sequencing via `POST /api/playlists/:id/resequence` (with a local `PlaylistSequencer` fallback), exports sequences as new playlists, and plays them through a persistent player and mini-player queue.

---

## 2. Project Structure

The repository is organized into three sub-projects plus root orchestration/deployment files:

| Folder | Contents |
|---|---|
| `FE/` | Primary React (Vite) single-page application (`React 18`, `React Router 7`, `Tailwind CSS 3`). |
| `CE2/` | Express 5 + MongoDB (Mongoose 9) REST API in MVC architecture, plus audio pipeline & seed data. |
| `CE1/` | Original vanilla HTML/CSS/JavaScript frontend (talks to the `CE2` API; served locally with `node CE1/serve.cjs`). |

```text
Modus/
├── FE/                                 # React SPA (Vite, JavaScript)
│   ├── index.html                      # SPA HTML entry (#root)
│   ├── .env.example                    # Optional VITE_API_BASE override template
│   ├── vite.config.js                  # Vite + Vitest config (dev port 5500)
│   ├── tailwind.config.js              # Tailwind theme mapped to CSS variables
│   ├── postcss.config.js               # PostCSS + Autoprefixer
│   ├── eslint.config.js                # ESLint flat config
│   ├── vercel.json                     # Standalone FE SPA rewrite fallback
│   ├── package.json                    # FE scripts: dev, build, preview, lint, test
│   ├── public/static/logo.png          # Static icon served at /static/logo.png
│   └── src/
│       ├── main.jsx                    # Mounts StrictMode + RouterProvider
│       ├── App.jsx                     # AuthProvider + keyed PlayerProvider + MiniPlayer
│       ├── routes.jsx                  # Route tree + legacy *.html redirects
│       ├── api/                        # client.js (JWT fetch wrapper), endpoints.js
│       ├── assets/hero_image.png       # Default playlist/hero artwork
│       ├── components/
│       │   ├── layout/                 # AppLayout, AppNavbar, PublicNavbar, AppFooter, Brand, GuestRoute, ProtectedRoute
│       │   ├── player/                 # MiniPlayer (persistent docked player)
│       │   └── ui/                     # Button, Card, Chip, ConfirmDialog, CoverImage, EmptyState, Field, Icon, IconButton, Kicker, Menu, Modal, ProgressBar, ScoreBadge, SegmentedNav, Select, Slider, Spinner, StatusBar, ui.test.jsx
│       ├── context/                    # AuthContext.jsx, PlayerContext.jsx
│       ├── features/                   # landing/, auth/ (+ auth.test.jsx), library/, playlist/, sequencer/ (+ sequencer.test.jsx), player/
│       ├── hooks/                      # usePlaylists.js, usePlaylist.js, useDocumentTitle.js
│       ├── lib/                        # cover, cx, defaultPlaylist, format, library, moods, navigation, playerReducer, playlistMeta, slider, songDetails, validation, volume, sequencer/
│       ├── pages/                      # LandingPage, AuthPage, LibraryPage, PlaylistViewPage, SequencerPage, PlayerPage, NotFoundPage, ThemePreview
│       └── styles/                     # theme.css ("Wine & Sand"), base.css, tailwind.css
│
├── CE2/                                # Express.js REST API (MVC + MongoDB Atlas)
│   ├── api/index.js                    # Vercel serverless entry point exporting Express app
│   ├── config/                         # db.js (cached Mongoose connection), env.js
│   ├── controllers/                    # auth, song, playlist, admin controllers
│   ├── data/music_features.json        # 20 curated demo tracks with full audio profiles
│   ├── middleware/                     # auth.middleware.js, error.middleware.js, validate.middleware.js
│   ├── models/                         # User.js, Song.js, Playlist.js
│   ├── pipeline/                       # FreqBlogClient.js, Song.js, SongStore.js, PlaylistSequencer.js, thresholds.js
│   ├── routes/                         # auth, song, playlist, admin route tables
│   ├── services/                       # auth, song, playlist, seed services
│   ├── utils/                          # ApiError.js, asyncHandler.js
│   ├── server.js                       # Express app (helmet, cors, morgan, rate-limit, routes)
│   ├── vercel.json                     # Standalone CE2 Vercel routing
│   ├── README.md                       # Backend API reference
│   └── package.json                    # Backend scripts: start, dev, test, seed
│
├── CE1/                                # Vanilla HTML/CSS/JS frontend
│   ├── index.html, landing.html, login.html, library.html, playlist_view.html, resequence.html, player.html
│   ├── css/                            # landing.css, library.css, login.css, resequence.css
│   ├── js/                             # api.js, auth.js, validation.js, pages/*, utils/playerLauncher.js
│   ├── pipeline/                       # Client-side PlaylistSequencer.js, thresholds.js
│   ├── static/                         # hero_image.png, logo.png
│   ├── serve.cjs                       # Zero-dependency local dev server (port 5500)
│   └── vercel.json                     # Standalone CE1 Vercel config
│
├── LICENSE
├── OVERVIEW.md                         # Complete technical overview & architecture reference
├── README.md                           # Project overview & quickstart
├── package.json                        # Root scripts delegating to CE2, FE, and CE1
└── vercel.json                         # Unified Vercel config: builds FE/dist & routes /api/* -> CE2/api/index.js
```

---

## 3. The Data Pipeline (Back-End)

> **Already seeded** — `CE2/data/music_features.json` ships with 20 enriched tracks, and `CE2/services/seed.service.js` automatically seeds MongoDB when the catalog is empty or when `GET /api/playlists` initializes a user's Dummy Playlist.

### How Extraction & Caching Work

| Step | What happens |
|---|---|
| 1 | Tracks (`{ artist, title, isrc? }`) are sent to `POST /api/songs/search`, `POST /api/songs/bulk`, or `POST /api/admin/extract` |
| 2 | MongoDB (`Song` model) is checked first by ISRC or case-insensitive `(name + artist)` |
| 3 | On cache miss, `CE2/pipeline/FreqBlogClient.js` chunks tracks into batches of ≤ 50 and POSTs to FreqBlog `/bulk` with `FREQBLOG_API_KEY` |
| 4 | The client retries HTTP 429 responses using `Retry-After` and re-queues tracks still in `"processing"` state |
| 5 | Raw API fields are normalized via `_mapToSchema()` — key strings like `"C#-Major"` split into `keyName` + `modeName` |
| 6 | Each track becomes `new Song(result)` (`CE2/pipeline/Song.js`): metadata + audio features + 6 computed preset scores |
| 7 | Results are persisted to MongoDB (`Song.upsert` / `Song.findOrCreate`) and can be written to JSON via `CE2/pipeline/SongStore.js` |

### Pre-loaded Demo Catalog (20 tracks in `CE2/data/music_features.json`)

| Artist | Title |
|---|---|
| Ed Sheeran | Perfect |
| John Legend | All of Me |
| Frank Sinatra | Fly Me to the Moon |
| Dua Lipa | Levitating |
| Calvin Harris | Summer |
| Avicii | Wake Me Up |
| Daft Punk | Get Lucky |
| Eminem | Lose Yourself |
| Metallica | Enter Sandman |
| Imagine Dragons | Warriors |
| System of a Down | Chop Suey! |
| Norah Jones | Don't Know Why |
| Jack Johnson | Better Together |
| Bon Iver | Skinny Love |
| Adele | Someone Like You |
| Coldplay | Fix You |
| Radiohead | Creep |
| Johnny Cash | Hurt |
| Pharrell Williams | Happy |
| Mark Ronson ft. Bruno Mars | Uptown Funk |

---

## 4. The Mood & Scoring System

Every song carries a `presets` object with six scores between `0.0` and `1.0`.

### How scores are computed

Raw audio features arrive from FreqBlog (valence, energy, BPM, danceability, acousticness, instrumentalness, loudness, timbre, genre). Derived features:

| Derived feature | Formula |
|---|---|
| `sadness` | `1 − valence` |
| `vocalness` | `1 − instrumentalness` |
| `electronicness` | Approximated from genre keywords + energy + danceability |
| `energy` | `aggression×0.35 + danceability×0.25 + electronicness×0.20 + loudnessScore×0.20` |

### Preset formulas

| Preset | Weighted formula |
|---|---|
| **Romantic** | `happiness×0.30 + acousticness×0.25 + vocalness×0.20 + (1−aggression)×0.15 + (1−electronicness)×0.10` |
| **Energetic** | `energy×0.35 + danceability×0.25 + electronicness×0.20 + aggression×0.10 + bpmScore(120–180)×0.10` |
| **Thrill** | `aggression×0.35 + energy×0.30 + (1−happiness)×0.20 + electronicness×0.15` |
| **Chill** | `(1−energy)×0.30 + acousticness×0.25 + (1−aggression)×0.20 + (1−danceability)×0.15 + bpmSlowScore×0.10` |
| **Feel Good** | `happiness×0.35 + party×0.25 + danceability×0.25 + energy×0.15` |
| **Melancholic** | `sadness×0.35 + acousticness×0.20 + vocalness×0.20 + (1−energy)×0.15 + (1−party)×0.10` |

If any feature is `null`, `_score()` redistributes its weight proportionally across the remaining features.

### Minimum quality thresholds (`thresholds.js`)

A song qualifies for a preset playlist when its score meets or exceeds:

| Preset | Min Score |
|---|---|
| Romantic | `0.57` |
| Energetic | `0.58` |
| Thrill | `0.55` |
| Chill | `0.57` |
| Feel Good | `0.60` |
| Melancholic | `0.55` |

*(If zero songs in a playlist meet the strict threshold on `POST /api/playlists/:id/resequence`, the backend falls back to sequencing all tracks in that playlist.)*

---

## 5. The Sequencing Algorithm

`PlaylistSequencer` (`CE2/pipeline/PlaylistSequencer.js` and `FE/src/lib/sequencer/PlaylistSequencer.js`) uses a **greedy nearest-neighbour** strategy:

1. **Seed** — Sort eligible songs by preset score descending; pick the top scorer as track 1.
2. **Greedy step** — Score every remaining candidate against the current track with `_transitionScore()`; pick the highest scorer.
3. **Repeat** until all qualifying songs are placed.

### Transition score formula

```text
transitionScore = keyCompat    × 0.40
                + bpmCompat    × 0.35
                + timbreCompat × 0.15
                + presetScore  × 0.10
```

### Key compatibility (Camelot Wheel)

| Condition | Score |
|---|---|
| Same key & mode | `1.00` |
| Same number, different mode (relative major/minor) | `0.85` |
| Adjacent on wheel (distance 1), same mode | `0.80` |
| Adjacent on wheel (distance 1), different mode | `0.60` |
| Distance 2, same mode | `0.55` |
| Distance 2, different mode | `0.40` |
| Distance ≥ 3 | `0.20` |
| Unknown key | `0.65` |

- **BPM compatibility:** `1 − min(1, |bpmA − bpmB| / 60)` (`0.70` if either BPM is missing).
- **Timbre compatibility:** same (`"bright"` / `"dark"`) = `1.0`, different = `0.35`, unknown = `0.70`.

---

## 6. The Front-End Pages (`FE`)

`FE/` is a React 18 single-page app built with Vite and React Router 7. Every view shares the **"Wine & Sand"** light design system defined in `FE/src/styles/theme.css` and consumed via Tailwind CSS utilities and shared components in `FE/src/components/ui/`.

### Routes and navigation flow

```text
/  (LandingPage)
    └── "Get Started" / "Launch App" ──▶ /login  (or /signup, /forgot via GuestRoute)
                                              │
                                        Login / Signup
                                              │
                                              ▼
                                          /library  (ProtectedRoute -> AppLayout)
                                              │
                                     Click playlist card
                                              │
                                              ▼
                                       /playlists/:id  (ProtectedRoute -> AppLayout)
                                        │           │
                                 "Play Playlist"  "Re-Sequence"
                                        │           │
                                        ▼           ▼
                                    /player     /sequencer?id=:id  (ProtectedRoute)
                                                        │
                                                 "Save to Library"
                                                        │
                                                        ▼
                                                /playlists/:newId
```

| Page | Route | Access | Description |
|---|---|---|---|
| `LandingPage` | `/` | Public | Marketing home with interactive 4-preset `MoodSequencerDemo` (`Focus`, `Hype`, `Mellow`, `Chill`) |
| `AuthPage` | `/login`, `/signup`, `/forgot` | Guests only (`GuestRoute`) | Login, registration (with password strength meter), and recovery; redirects signed-in users to `/library` (or prior route) |
| `LibraryPage` | `/library` | Protected (`AppLayout`) | Grid/list toggleable playlists with search, sorting (`Latest Flows`, `Mellow Spectrum`), stats bar, delete confirmation, and auto-created Dummy Playlist |
| `PlaylistViewPage` | `/playlists/:id` | Protected (`AppLayout`) | Playlist artwork, mood tags, metadata (duration, tracks, engine), clickable `TrackTable`, and Play / Re-Sequence / Delete actions |
| `SequencerPage` | `/sequencer` (`?id=`) | Protected | Three-panel workspace (`SourcePanel`, `EnginePanel`, `PreviewPanel`) + `ExportModal` to save sequences as new playlists |
| `PlayerPage` | `/player` | Protected | `NowPlayingPanel` (mood hue gradient wash, seek slider, play/pause, skip, shuffle, repeat, volume), `TrackDetails` (BPM/key/loudness, feature bars, mood scores), and sticky `QueuePanel` |
| `ThemePreview` | `/__theme` | Dev only | Live style guide of palette tokens and shared UI components |
| `NotFoundPage` | `*` | Public | 404 screen linking back to `/library` or `/` |

Legacy multi-page URLs (`/index.html`, `/landing.html`, `/login.html`, `/library.html`, `/resequence.html`, `/player.html`) automatically redirect to their React routes.

### Architecture highlights

- **Global providers (`FE/src/App.jsx`)**: `AuthProvider` wraps `PlayerProvider` (keyed on `String(isAuthenticated)` so signing out discards the queue) and renders `<MiniPlayer />` docked bottom-right on every page except `/player`.
- **Simulated playback (`FE/src/context/PlayerContext.jsx`)**: Uses `useReducer(playerReducer, ...)` and a 1-second `setInterval` ticker so playback continues seamlessly as you browse between pages.
- **Data hooks (`FE/src/hooks/`)**: `usePlaylists` and `usePlaylist` load playlists from `CE2` and automatically ensure/populate the default `"Dummy Playlist"` (`FE/src/lib/defaultPlaylist.js`).
- **Sequencer fallback**: `SequencerPage` calls `POST /api/playlists/:id/resequence` and falls back to the client-side `FE/src/lib/sequencer/PlaylistSequencer.js` if the API call fails.

### Design system ("Wine & Sand")

- **Palette (`FE/src/styles/theme.css`)**: Light sand paper surfaces (`#f4ead8` background, `#faf4e9` cards, `#f6eddd` bars), wine-tinted near-black text (`#2b1218`), deep wine-red primary accent (`#721c2e`), 1px `outline-variant` borders (`#d9c9ae`), and 2px keyboard focus rings.
- **Typography**: Self-hosted `Fraunces Variable` for display headings, `Inter Variable` for body text, `Geist Mono` for metadata/labels, and `Material Symbols Outlined` for icons.
- **Mood Hues (`FE/src/lib/moods.js`)**: Six distinct high-contrast hues for chips, progress bars, mood scores, and the player's background wash.

---

## 7. Auth System

Authentication is handled by `CE2` (`/api/auth/*`): passwords are hashed with `bcryptjs` (12 salt rounds) and authenticated via signed JWTs.

| Flow | Steps |
|---|---|
| **Signup** | Client validation (`FE/src/lib/validation.js`) → `POST /api/auth/signup` → redirect to `/login` with email prefilled |
| **Login** | Client validation → `POST /api/auth/login` → JWT & user saved to storage → `GuestRoute` redirects to `/library` |
| **Forgot Password** | Client validation → `POST /api/auth/forgot-password` → confirmation notice |
| **Sign out / 401** | Clears `modus_token`, `modus_user`, and session queue keys; syncs across browser tabs via `window` `storage` listener |

Protected API requests attach `Authorization: Bearer <token>`. Any non-credential `401` response clears local credentials and invokes the unauthorized handler in `AuthContext` to redirect cleanly to `/login`.

---

## 8. Persistent Storage

| Store | Key / Collection | Contents | Lifetime |
|---|---|---|---|
| MongoDB (`CE2`) | `users`, `songs`, `playlists` | Accounts, global song catalog, user playlists & cached stats | Permanent |
| `localStorage` | `modus_token`, `modus_user` | JWT and signed-in user JSON | Until sign-out |
| `localStorage` | `modus_library_view` | Grid vs. list preference on `/library` | Persistent |
| `sessionStorage` | `modus_user` | Mirror of signed-in user JSON | Tab lifetime |
| `sessionStorage` | `modus_player_queue` | `{ playlist, songs, currentIndex, shuffle, repeat, volume }` | Tab lifetime |

---

## 9. Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| **Front-End (FE)** | React 18, React Router 7, Vite 8, GSAP 3 | Single-page application & build tooling |
| **Styling** | Tailwind CSS 3 + CSS variable tokens | "Wine & Sand" light design system |
| **FE Testing & Lint** | Vitest 5, ESLint 9 | Component/logic unit tests & linting |
| **Back-End (CE2)** | Node.js (≥ 18), Express 5, Mongoose 9 | MVC REST API & serverless handler |
| **Database** | MongoDB (Atlas / local) | Persistent storage for users, songs, playlists |
| **Security & Auth** | `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`, `express-validator` | Auth, validation, rate limiting, HTTP security |
| **Fonts / Icons** | Fraunces Variable, Inter Variable, Geist Mono, Material Symbols Outlined | Typography & UI icons |
| **Legacy FE (CE1)** | Vanilla HTML/CSS/ES Modules + `serve.cjs` | Original multi-page implementation |
| **Hosting** | Vercel | Static `FE/dist` + serverless `CE2/api/index.js` |

---

## 10. Getting Started

### Prerequisites

- Node.js ≥ 18
- MongoDB Atlas cluster or local MongoDB (`mongodb://127.0.0.1:27017`)

### 1 — Install Dependencies

From the repository root:

```bash
npm run install:all
```

### 2 — Configure & Start Backend (`CE2`)

Create a `.env` file at the repo root (or inside `CE2/`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/modus?retryWrites=true&w=majority
JWT_SECRET=<your_64_char_hex_secret>
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5500
ADMIN_SECRET=<your_admin_secret>
FREQBLOG_API_KEY=<optional_freqblog_key>
```

Then seed and start the backend:

```bash
npm run seed          # Upsert 20 tracks from CE2/data/music_features.json into MongoDB
npm test              # Run CE2 verification suites (if test_*.js scripts are present locally)
npm run dev:backend   # Start Express API with nodemon on http://localhost:5000
```

### 3 — Start React Frontend (`FE`)

```bash
npm run dev:frontend  # Vite dev server on http://localhost:5500
```

By default, `FE/src/api/client.js` connects to the deployed API (`https://modus-ygx3.vercel.app`) in both dev and prod. To develop against your local `CE2` backend instead, copy `FE/.env.example` to `FE/.env` and uncomment:

```env
VITE_API_BASE=http://localhost:5000
```

To run the original vanilla `CE1` frontend instead (also on port `5500`, use one frontend at a time):

```bash
npm run dev:ce1       # node CE1/serve.cjs -> http://localhost:5500
```

### Root Convenience Scripts

| Command | What it does |
|---|---|
| `npm run install:all` | Install dependencies for both `CE2` and `FE` |
| `npm run dev:backend` / `npm run dev` | Run `CE2` Express API with `nodemon` |
| `npm start` | Run `CE2` Express API with `node` |
| `npm run seed` | Seed MongoDB from `CE2/data/music_features.json` |
| `npm run dev:frontend` | Start `FE` Vite dev server (`http://localhost:5500`) |
| `npm run build:frontend` | Build `FE` production bundle into `FE/dist` |
| `npm run test:frontend` | Run `FE` Vitest unit tests (`npm --prefix FE test`) |
| `npm --prefix FE run lint` | Lint `FE` source files |
| `npm run dev:ce1` | Serve `CE1` static pages (`http://localhost:5500`) |

### Deployment (Vercel)

- **Unified deploy (repo root [`vercel.json`](vercel.json))**: Installs `CE2` & `FE`, builds `FE/` to `FE/dist`, routes `/api` and `/api/*` to the serverless wrapper `CE2/api/index.js`, and rewrites all other routes to `/index.html` for React Router.
- **Standalone deployments**: Dedicated configs are provided in `FE/vercel.json`, `CE2/vercel.json`, and `CE1/vercel.json`.

---

*Last updated: December 2026*
