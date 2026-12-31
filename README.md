<div align="center">
  <h1>BOARD FOLIO — Editorial Tabletop Archive & Cel-Shaded 3D Showcase</h1>

  <p>
    <strong>An editorial archive celebrating board games as living art—built with TypeScript, Vite, and cel-shaded Three.js 3D tabletop pieces rendered in Prussian navy, warm cream, and gold.</strong>
  </p>

  <p>
    <a href="https://annorisfdez.github.io/board-folio/">
      <img src="https://img.shields.io/badge/Live%20Demo-annorisfdez.github.io%2Fboard--folio-D97706?style=for-the-badge&labelColor=08335D" alt="Live Demo" />
    </a>
    &nbsp;
    <a href="https://github.com/annorisfdez/board-folio">
      <img src="https://img.shields.io/badge/GitHub-annorisfdez%2Fboard--folio-FEF5DC?style=for-the-badge&labelColor=08335D" alt="GitHub Repository" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=FFFFFF" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Three.js-Cel--Shaded%203D-08335D?style=for-the-badge&logo=threedotjs&logoColor=FEF5DC" alt="Three.js" />
    <img src="https://img.shields.io/badge/Vite-6-D97706?style=for-the-badge&logo=vite&logoColor=FFFFFF" alt="Vite 6" />
    <img src="https://img.shields.io/badge/Editorial%20UI-SPA%20Router-08335D?style=for-the-badge&logoColor=F7B538" alt="Editorial SPA" />
    <img src="https://img.shields.io/badge/GitHub%20Pages-Live-F7B538?style=for-the-badge&labelColor=08335D" alt="GitHub Pages" />
  </p>
</div>

---

<div align="center">
  <a href="https://annorisfdez.github.io/board-folio/">
    <img src="./board-folio-demo.gif" alt="BOARD FOLIO editorial showcase animated preview" width="100%" />
  </a>
  <br />
  <sub><em>Live 3D editorial preview — <a href="https://annorisfdez.github.io/board-folio/">browse the tabletop archive</a>.</em></sub>
</div>

---

## What It Does

**BOARD FOLIO** is an interactive tabletop archive built around the idea that *"board games are art made alive by the hands that play them."* Engineered in **TypeScript**, **Vite**, and **Three.js**, it frames 13 beloved tabletop titles—including *Wingspan*, *Brass: Birmingham*, *Catan*, *Quacks*, *Bomb Busters*, *Hot Streak*, *Camel Up*, *Art Society*, *Wavelength*, and *A Game of Cat & Mouth*—inside an editorial print-inspired web experience complete with floating **cel-shaded 3D chess pieces, playing cards, and dice**.

---

## What Problem It Solves

Board game collection sites and trackers almost always look like dense spreadsheets or cluttered databases, stripping away the tactile warmth and illustration craft that make tabletop games special. **BOARD FOLIO** gives collections a **museum-catalog presentation**—balancing rich play-history metadata (nights played, house champion, total play time) with **bespoke 3D toon-shaded scenes** and refined typography.

---

## Who It's For

- **Tabletop collectors and game-night hosts** looking for an inspiring, art-forward way to catalog favorite titles and house champions.
- **Creative developers** studying custom **Three.js cel-shading** (`MeshToonMaterial` with a 3-band `NearestFilter` `DataTexture`), transparent WebGL overlays, and clean resource disposal.
- **Editorial designers** exploring multi-route TypeScript SPAs styled with warm paper, Prussian navy, gold, and crimson accents.

---

## Key Features

- **Cel-Shaded 3D Hero Pieces (`src/webgl/HeroPiecesScene.ts`):** Floats a transparent WebGL layer of procedurally constructed chess kings, pawns, rooks, playing cards, and six-sided dice around the hero frame with smooth pointer parallax and continuous 60 FPS bobbing.
- **3-Band Editorial Toon Shader (`src/webgl/CelPrimitives.ts`):** Uses a shared `DataTexture` gradient map with `NearestFilter` so lighting snaps cleanly into crisp shadow, midtone, and highlight bands matching the print palette (`#FEF5DC`, `#F7B538`, `#08335D`, `#B8382C`).
- **Curated 13-Game Tabletop Archive (`src/data/archive.ts`):** Stores rich typed records covering player counts, genres, publishers, release years, nights played, last played dates, house champions, and bespoke box-art palettes.
- **Multi-View Editorial Shell (`src/pages/AppShell.ts`):** Clean client-side navigation across `/`, `/collection`, `/plays`, and `/about`, complete with dedicated WebGL vignettes (`AboutScenes.ts`, `FooterTableCanvas.ts`).
- **Ornamental Art Modules (`src/art/BoxArt.ts`, `Ornaments.ts`):** Pairs genuine box photography with custom vector framing and editorial dividers.
- **Memory-Safe WebGL Cleanup:** Explicit `disposeObject3D` helpers ensure smooth transitions across routes with zero leaked geometries or textures.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Language** | TypeScript 5.7 (strictly checked via `tsc --noEmit`) |
| **3D Engine** | Three.js 0.172 (`MeshToonMaterial`, custom `DataTexture` gradient map) |
| **Build Tool** | Vite 6 (`base: './'`) |
| **Architecture** | Vanilla TypeScript SPA (`art/`, `data/`, `pages/`, `webgl/`, `styles/`) |
| **Styling** | Editorial CSS3 (`src/styles/editorial.css`) with Prussian navy & cream palette |
| **Hosting** | GitHub Pages (zero-backend static deployment) |

---

## Live Demo

Browse the live tabletop archive here: **[https://annorisfdez.github.io/board-folio/](https://annorisfdez.github.io/board-folio/)**

**What to try:**
1. Move your pointer around the **Prussian-navy hero frame** to watch the floating **cel-shaded 3D chess pieces, card, and die** shift with parallax depth.
2. Navigate between **Collection**, **Plays**, and **About** to inspect play-night stats, house champions, and route-specific 3D scenes.
3. Hover through the featured **box-art showcase** (*Brass: Birmingham*, *Wingspan*, *Catan*, *Quacks*, *Bomb Busters*, *Hot Streak*) to explore curated metadata.

---

## How to Install & Run Locally

### Option 1 — Run locally with Bun (matches `bun.lock`)

```bash
git clone https://github.com/annorisfdez/board-folio.git
cd board-folio
bun install
bun run dev
```

### Option 2 — Run locally with npm

```bash
git clone https://github.com/annorisfdez/board-folio.git
cd board-folio
npm install
npm run dev
```

Open `http://localhost:5177` in your browser. To run type-checking and preview the production build, execute `bun run build && bun run preview` (or `npm run build && npm run preview`).

---

## Key Screenshots

### Live Archive Walkthrough

| Desktop Hero — Cel-Shaded 3D Pieces (`1440×900`) | Featured Tabletop Grid |
| :---: | :---: |
| <img src="./assets/showcase/01-hero.png" alt="BOARD FOLIO desktop hero" width="420" /> | <img src="./assets/showcase/02-mid-top.png" alt="BOARD FOLIO featured grid" width="420" /> |

| Editorial Stories & Play Archive | Footer Tabletop Scene |
| :---: | :---: |
| <img src="./assets/showcase/03-mid-bottom.png" alt="BOARD FOLIO play archive section" width="420" /> | <img src="./assets/showcase/04-footer.png" alt="BOARD FOLIO footer scene" width="420" /> |

<div align="center">
  <p><strong>Mobile View (<code>390×844</code>)</strong></p>
  <img src="./assets/showcase/05-mobile.png" alt="BOARD FOLIO mobile layout" width="280" />
</div>

### Featured Tabletop Plates

| Wingspan | Brass: Birmingham | Catan | Quacks |
| :---: | :---: | :---: | :---: |
| <img src="./public/assets/games/wingspan.jpg" alt="Wingspan box art" width="190" /> | <img src="./public/assets/games/brass-birmingham.jpg" alt="Brass: Birmingham box art" width="190" /> | <img src="./public/assets/games/catan.jpg" alt="Catan box art" width="190" /> | <img src="./public/assets/games/quacks.jpg" alt="Quacks box art" width="190" /> |

| Bomb Busters | Hot Streak | Muse Hero (`muse-hero.jpg`) | Footer Table (`footer-table.jpg`) |
| :---: | :---: | :---: | :---: |
| <img src="./public/assets/games/bomb-busters.jpg" alt="Bomb Busters box art" width="190" /> | <img src="./public/assets/games/hot-streak.jpg" alt="Hot Streak box art" width="190" /> | <img src="./public/assets/muse-hero.jpg" alt="Board Folio muse hero" width="190" /> | <img src="./public/assets/footer-table.jpg" alt="Board Folio footer table" width="190" /> |

---

## What I Learned Building It

- **Print-authentic 3D toon shading:** A tiny 3-pixel `DataTexture` with `NearestFilter` transforms ordinary Three.js geometry into crisp editorial illustrations that match CSS ink colors seamlessly.
- **Sharing GPU resources safely:** Centralizing the toon gradient map and pairing every scene with explicit `disposeObject3D` cleanup keeps multi-route WebGL memory flat.
- **Transparent canvas layering:** Blending an alpha-enabled 3D scene directly over typographic grids creates genuine depth without blocking text readability or interaction.
- **Data-driven editorial layouts:** Encoding `featuredSpan`, palette colors, and motif identifiers in `src/data/archive.ts` lets each board game card feel custom-designed.

---

## Project Status & Future Improvements

**Current status:** Live, responsive, and deployed on GitHub Pages with cel-shaded Three.js scenes, four navigable views, and zero backend dependencies.

**Planned improvements:**
- **Filter & search controls** by player count, genre, publisher, and house champion inside `/collection`.
- **Add-your-own play log form** persisted locally in `localStorage` with instant JSON export.
- **Interactive 3D piece turntable** inside individual game detail views.
- Expanded **`prefers-reduced-motion` toggle** to pause floating bobbing and spin loops on demand.
