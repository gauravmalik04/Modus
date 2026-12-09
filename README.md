# Modus 🎵

> **Mood-based, transition-aware music player** — *"Sequence Your Soul"*

🚀 **Live Demo / Deployment:** [https://modus-pearl.vercel.app/](https://modus-frontend-react.vercel.app/)
**Backend Deployment:** : https://modus-ygx3.vercel.app/

Modus is a browser-based music application that generates **mood-aware, harmonically-smooth playlists** from a curated song library. Instead of random shuffle, Modus scores every song against six emotional presets and sequences them using the **Camelot Wheel**, BPM proximity, and timbre matching to create seamless listening journeys.

---

## Table of Contents

1. [How It Works — Big Picture](#1-how-it-works--big-picture)
2. [Project Structure](#2-project-structure)
3. [The Data Pipeline (Back-End)](#3-the-data-pipeline-back-end)
4. [The Mood & Scoring System](#4-the-mood--scoring-system)
5. [The Sequencing Algorithm](#5-the-sequencing-algorithm)
6. [The Front-End Pages](#6-the-front-end-pages)
7. [Auth System](#7-auth-system)
8. [Persistent Storage](#8-persistent-storage)
9. [Tech Stack](#9-tech-stack)
10. [Getting Started](#10-getting-started)

---

## 1. How It Works — Big Picture

Modus is split into two distinct phases:

### Phase 1 — Offline Pipeline (run once by a developer)

```
SONGS array  →  FreqBlog API  →  Song objects  →  music_features.json
```

A one-off extraction (originally `feature_extraction.js`, since removed from the repo) fetched audio features (BPM, key, valence, energy, etc.) for every song from the **FreqBlog API** using the classes in `CE2/pipeline/`. Each track is wrapped into a `Song` object that pre-computes six mood scores. The enriched data is stored in `CE2/data/music_features.json`, which the backend seeds into MongoDB.

### Phase 2 — Live App (React front end + Express API)

```
Login  →  Library  →  Playlist View  →  Sequencer  →  Player
```

The React app loads the user's playlists and songs from the REST API. The user picks a mood preset, the sequencer (server-side, with a client-side fallback) filters and orders songs using the greedy nearest-neighbour algorithm, and the result plays in the built-in player with transport controls, queue management, shuffle, and repeat.

---

## 2. Project Structure

The repository is split into three projects:

| Folder | Contents |
|--------|----------|
| `CE1/` | First continuous evaluation: vanilla HTML/CSS/JavaScript frontend (talks to the CE2 API for data storage). Run with `node CE1/serve.cjs` (port 5500). |
| `CE2/` | Backend project: Express + MongoDB API in MVC structure (`routes/`, `controllers/`, `services/`, `models/`, `middleware/`), seed data in `CE2/data/`. |
| `FE/`  | React (Vite) conversion of the CE1 frontend. |

```
modus/
│
├── FE/                         # React single-page app (Vite, JavaScript only)
│   ├── index.html              # Vite entry (mounts #root)
│   ├── public/static/          # Brand assets served at /static/*
│   ├── vite.config.js, postcss.config.js, tailwind.config.js, eslint.config.js
│   └── src/
│       ├── main.jsx, App.jsx, routes.jsx   # Router + providers
│       ├── api/                # client.js (fetch wrapper, JWT, 401 handling), endpoints.js
│       ├── context/            # AuthContext, PlayerContext
│       ├── hooks/              # usePlaylists, usePlaylist, useDocumentTitle
│       ├── lib/                # validation, moods, format, cover, playerReducer,
│       │                       # defaultPlaylist, sequencer/ (client-side fallback)
│       ├── components/         # layout/ (navbar, footer, route guards), ui/ (shared design-system components),
│       │                       # player/ (mini player)
│       ├── features/           # landing, auth, library, playlist, player, sequencer
│       ├── pages/              # One component per route
│       └── styles/             # theme.css (design tokens), base.css, tailwind.css
│
├── CE2/                        # Express.js REST API (MVC Architecture)
│   ├── config/                 # db.js (MongoDB Atlas + dev fallback), env.js
│   ├── models/                 # Mongoose schemas: User, Song, Playlist
│   ├── controllers/            # HTTP handlers: auth, song, playlist, admin
│   ├── services/               # Business logic: auth, song, playlist
│   ├── middleware/             # auth (JWT protect), error, validate (express-validator)
│   ├── pipeline/               # PlaylistSequencer.js, thresholds.js, FreqBlogClient.js
│   ├── routes/                 # Express router mounts (/api/auth, /api/songs, etc.)
│   ├── server.js               # Express entry point (cors, helmet, rate-limit, morgan)
│   ├── data/music_features.json # 20 curated tracks with full audio profiles (seed data)
│   └── package.json            # Backend scripts: start, dev, test, seed
│
├── CE1/                        # Vanilla HTML/CSS/JS frontend (original CE1 project)
│
├── .env.example                # Environment variables template
├── vercel.json                 # Vercel: builds FE/, serves FE/dist, routes /api/* to CE2/api
└── package.json                # Root helper scripts only (delegate to CE2 / FE / CE1)
```

---

## 3. The Data Pipeline (Back-End)

> **Already done** — `CE2/data/music_features.json` ships with 20 enriched tracks, so you never need to re-run this for everyday use. The pipeline classes live in `CE2/pipeline/`.

### Step-by-step

| Step | What happens |
|---|---|
| 1 | A list of `{ artist, title }` objects is prepared (formerly the `SONGS` array in `feature_extraction.js`) |
| 2 | A script calls `FreqBlogClient` with `FREQBLOG_API_KEY` set in `.env` |
| 3 | `FreqBlogClient.bulkGetFeatures()` chunks songs into batches of ≤ 50 and POSTs to the FreqBlog `/bulk` endpoint |
| 4 | The client retries on HTTP 429 using the `Retry-After` header and re-queues any tracks still in `"processing"` state |
| 5 | Raw API fields are normalized via `_mapToSchema()` — key strings like `"C#-Major"` are split into `keyName` + `modeName` |
| 6 | Each result becomes `new Song(result)`: metadata + audio features + six preset scores computed in the constructor |
| 7 | `SongStore.add()` upserts by song ID, and `SongStore.save()` atomically writes `CE2/data/music_features.json` |

### Currently loaded songs (20 tracks)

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

Raw audio features arrive from FreqBlog (valence, energy, BPM, danceability, acousticness, instrumentalness, loudness, timbre, genre). Some features are derived:

| Derived feature | Formula |
|---|---|
| `sadness` | `1 − valence` |
| `vocalness` | `1 − instrumentalness` |
| `electronicness` | Approximated from genre keywords + energy + danceability |
| `energy` | `aggression×0.35 + danceability×0.25 + electronicness×0.20 + loudnessScore×0.20` |

### Preset formulas

| Preset | Weighted formula |
|---|---|
| **Romantic** | happiness×0.30 + acousticness×0.25 + vocalness×0.20 + (1−aggression)×0.15 + (1−electronicness)×0.10 |
| **Energetic** | energy×0.35 + danceability×0.25 + electronicness×0.20 + aggression×0.10 + bpmScore(120–180)×0.10 |
| **Thrill** | aggression×0.35 + energy×0.30 + (1−happiness)×0.20 + electronicness×0.15 |
| **Chill** | (1−energy)×0.30 + acousticness×0.25 + (1−aggression)×0.20 + (1−danceability)×0.15 + bpmSlowScore×0.10 |
| **Feel Good** | happiness×0.35 + party×0.25 + danceability×0.25 + energy×0.15 |
| **Melancholic** | sadness×0.35 + acousticness×0.20 + vocalness×0.20 + (1−energy)×0.15 + (1−party)×0.10 |

If a feature is `null` (missing from the API), `_score()` redistributes its weight proportionally to the remaining features — so partial data still produces a valid score.

### Minimum quality thresholds

A song only appears in a preset's playlist if its score exceeds the threshold:

| Preset | Min Score |
|---|---|
| Romantic | 0.57 |
| Energetic | 0.58 |
| Thrill | 0.55 |
| Chill | 0.57 |
| Feel Good | 0.60 |
| Melancholic | 0.55 |

---

## 5. The Sequencing Algorithm

`PlaylistSequencer` uses a **greedy nearest-neighbour** approach to order filtered songs for the smoothest listening experience:

1. **Seed** — Sort eligible songs by preset score descending. The top scorer becomes track 1.
2. **Greedy step** — Score every remaining song against the current track using `_transitionScore()`. Pick the best.
3. **Repeat** until all songs are placed.

### Transition score formula

```
transitionScore = keyCompat   × 0.40
               + bpmCompat    × 0.35
               + timbreCompat × 0.15
               + presetScore  × 0.10
```

### Key compatibility (Camelot Wheel)

| Condition | Score |
|---|---|
| Same key & mode | 1.00 |
| Same number, different mode (relative major/minor) | 0.85 |
| Adjacent on wheel, same mode | 0.80 |
| Adjacent on wheel, different mode | 0.60 |
| Distance 2, same mode | 0.55 |
| Distance 2, different mode | 0.40 |
| Distance ≥ 3 | 0.20 |
| Unknown key | 0.65 |

**BPM compatibility:** `1 − min(1, |bpmA − bpmB| / 60)` — songs within 60 BPM of each other score > 0.

**Timbre compatibility:** same timbre label (`"bright"` / `"dark"`) = 1.0, different = 0.35, unknown = 0.70.

---

## 6. The Front-End Pages

The front end is a React single-page app (Vite, React Router, JavaScript only). Every page is styled with Tailwind CSS on top of one set of design tokens, so they share the same "Obsidian / emerald" dark theme (see [Design system](#design-system)). Shared building blocks live in `src/components/ui/` (Button, Card, Field, Chip, Slider, Modal, ...).

### Routes and navigation flow

```
/  (landing)
    └── "Get Started" ──────────── /login  (or /signup, /forgot)
                                        │
                                  Login / Signup
                                        │
                                   /library  ← signed-in only
                                        │
                               Click playlist card
                                        │
                               /playlists/:id
                                 │           │
                          "Play" button  "Re-Sequence"
                                 │           │
                             /player      /sequencer?id=:id
                                                │
                                      "Export to Library"
                                                │
                                         /playlists/:newId
```

| Page | Route | Auth | Description |
|---|---|---|---|
| Landing | `/` | No | Public home with interactive mood preset demo |
| Login / Signup / Recover | `/login`, `/signup`, `/forgot` | Guests only | Signed-in users are redirected to the library (or the page they were sent from) |
| Library | `/library` | **Yes** | The user's playlists as cards or a list, with search and sorting by recent or mood score |
| Playlist View | `/playlists/:id` | **Yes** | Artwork, tags, track list, play / re-sequence / delete |
| Sequencer | `/sequencer` (`?id=`) | **Yes** | Three-panel sequence engine: source songs, algorithm selector, preview, export |
| Player | `/player` | **Yes** | Now-playing panel with seek, shuffle, repeat and volume; a track-details card (metadata, sound profile, mood scores); the queue |
| Not found | `*` | No | 404 page |

The old `*.html` URLs (`/landing.html`, `/library.html`, ...) redirect to the new routes.

### How the pieces fit

- `routes.jsx` nests the routes under `App` (providers), then `GuestRoute` / `ProtectedRoute`. `AppLayout` (navbar + footer) wraps the library and playlist pages. The sequencer and player draw their own chrome.
- **AuthContext** holds the user and JWT, exposes `login`, `signup`, `recoverPassword`, `logout`, and signs the user out if any API call returns 401.
- **PlayerContext** holds the queue and transport state through a pure reducer (`lib/playerReducer.js`, unit tested). The playback clock is simulated by an interval in the provider (so playback continues while browsing); there is no audio element. A mini player docked bottom-right shows on every page except `/player`.
- **usePlaylists / usePlaylist** load data from the API. A default "Dummy Playlist" holding the song catalog is created on demand (`lib/defaultPlaylist.js`).
- The sequencer calls `POST /api/playlists/:id/resequence` and falls back to the local `PlaylistSequencer` in `lib/sequencer/` if the call fails.

### Design system

The theme comes from `final_design/` (`DESIGN.md`, `code.html`, `screen.png`): near-black green-tinted surfaces, an emerald accent, Geist and Geist Mono, 1px borders instead of shadows, and a 2px focus ring.

- **Tokens:** every colour lives in `FE/src/styles/theme.css` as an RGB triplet (`--c-primary: 16 185 129`). `tailwind.config.js` reads them, so utilities support opacity (`bg-primary/60`). Changing the palette, for example to the violet in `DESIGN.md`, means editing that one file. A unit test checks that text colours meet WCAG AA contrast.
- **Mood colours:** the six mood hues are data colours defined in `src/lib/moods.js` and drawn as tints (chips, score bars). Tests check that each is readable and distinguishable from the others.
- **Components:** use the shared ones in `src/components/ui/` rather than raw classes. In development, open `/__theme` for a live style guide of every token and component.
- **Rules:** dark only, borders over shadows, accent colour for function not decoration, and red only for errors and destructive actions.

---

## 7. Auth System

Auth is handled by the Express backend (`/api/auth/*`): passwords are hashed with bcrypt and the server returns a JWT.

| Flow | Steps |
|---|---|
| **Signup** | Client validation (`lib/validation.js`) → `POST /api/auth/signup` → redirect to `/login` with the email prefilled |
| **Login** | Client validation → `POST /api/auth/login` → token and user stored → redirect to the library |
| **Forgot Password** | Client validation → `POST /api/auth/forgot-password` → confirmation message |
| **Sign out** | Clears the stored token, user, player queue and cached session keys |

Server-side validation errors come back as `details` and are shown next to the matching form field. Every request carries `Authorization: Bearer <token>`; a 401 clears the session and sends the user to `/login`.

---

## 8. Persistent Storage

| Store | Key | Contents | Lifetime |
|---|---|---|---|
| MongoDB | users, songs, playlists | Accounts, the song catalog and each user's playlists | Permanent |
| `localStorage` | `modus_token`, `modus_user` | JWT and the signed-in user | Until sign-out |
| `sessionStorage` | `modus_user` | Copy of the signed-in user | Tab lifetime |
| `sessionStorage` | `modus_player_queue` | `{ songs, currentIndex, shuffle, repeat, volume, playlist }`, so a refresh on `/player` keeps the queue | Tab lifetime |

---

## 9. Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| Front-end | React 18, React Router 7, Vite | Single-page app (JavaScript only, no TypeScript) |
| Styling | Tailwind CSS 3 + CSS-variable design tokens | "Obsidian / emerald" dark theme |
| Front-end tests | Vitest, ESLint | Unit tests for pure logic, linting |
| Back-end | Node.js, Express 5, Mongoose | REST API and data pipeline |
| Database | MongoDB (Atlas or local) | Users, songs, playlists |
| Auth | bcryptjs, jsonwebtoken | Password hashing, JWT |
| Config | `dotenv` | Loads `FREQBLOG_API_KEY`, `MONGODB_URI`, etc. from `.env` |
| Fonts / icons | Google Fonts (Space Grotesk, Inter), Material Symbols | Typography and icons |
| Hosting | Vercel | Static front end plus a serverless API function |

---

## 10. Getting Started

### Prerequisites

- Node.js ≥ 18
- MongoDB Atlas cluster or local MongoDB (`mongodb://127.0.0.1:27017`)

### 1 — Backend Setup (CE2)

```bash
# Navigate to the backend
cd CE2

# Install dependencies
npm install

# Configure environment (CE2/.env or the repo-root .env are both read)
cp ../.env.example ../.env

# Seed MongoDB with catalog tracks
npm run seed

# Run the automated verification suite
npm test

# Start the API server
npm run dev
```

The Express API will be running on `http://localhost:5000/api`.

### 2 — React Frontend Setup (FE)

```bash
# From the project root
npm --prefix FE install
npm run dev:frontend
```

Open `http://localhost:5500`. In development the app talks to `http://localhost:5000`; set `VITE_API_BASE` (see `FE/.env.example`) to point it somewhere else.

To run the original vanilla frontend instead (CE1, no install needed — it just needs the CE2 API running):

```bash
npm run dev:ce1     # = node CE1/serve.cjs, http://localhost:5500
```

Use one frontend at a time; both default to port 5500.

Root convenience scripts (run from the project root):

| Command | What it does |
|---|---|
| `npm run install:all` | Install CE2 and FE dependencies |
| `npm run dev:backend` / `npm start` | Run the CE2 API (nodemon / node) |
| `npm run seed` | Seed MongoDB from `CE2/data/music_features.json` |
| `npm test` | Run the CE2 test suites |

Other frontend commands (from the project root):

| Command | What it does |
|---|---|
| `npm run build:frontend` | Production build into `FE/dist` |
| `npm run test:frontend` | Run the Vitest unit tests |
| `npm --prefix FE run lint` | Lint the front end |

### 3 — Sign Up & Explore

1. Click **Get Started** on the landing page → create an account on `/signup`.
2. Browse your library → click **Create Starter Playlist** to populate it with catalog songs.
3. Click a playlist card to view full track details and computed mood scores.
4. Hit **Re-Sequence** to choose an emotional preset and generate a Camelot-wheel harmonic sequence.
5. Export your generated sequence back to your library with a custom name.
6. Hit **Play** to launch the Now Playing player with transport controls and queue management.

### Deployment

The root `vercel.json` builds `FE/` (`npm --prefix FE run build`), serves `FE/dist`, routes `/api/*` to the serverless function in `CE2/api/`, and falls back to `index.html` for every other path so deep links work. `FE/vercel.json` does the same fallback if the front end is deployed on its own (project root `FE/`).

---

*Last updated: December 2026*
