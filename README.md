# G1531: Crucible Centrifuge

An industrial-fantasy 2D HTML5 Canvas action-puzzle game where you spin molten-slag density drums to separate mixed ores into outer collector rings through coupled gear trains while avoiding cooling slag crusts.

---

## Game Overview

- **Game ID:** G1531
- **Title:** Crucible Centrifuge
- **Genre:** Action-Puzzle (Hard)
- **Main Objective:** Separate mixed molten ores (`Ignis Iron`, `Void Titanium`, `Aurum Gold`, `Arcane Cobalt`, `Aether Mithril`) into their color-matched outer collector rings across all **10 foundry stages** before the timer expires or crucible integrity fails.

---

## Technology Stack

- **HTML5** & **HTML5 Canvas API** (HiDPI 1200×720 logical rendering)
- **CSS3** (Responsive industrial HUD & modal overlays)
- **Vanilla JavaScript (ES Modules)** with `requestAnimationFrame`
- **Web Audio API** (Procedural metallic, molten, and UI sound synthesis)
- **LocalStorage** (Sequential stage unlocking, best scores, best times, and audio mute persistence)
- **Node.js** built-in static dev server, production build script (`dist/`), & `node --test` test runner (zero external runtime dependencies)

---

## Core Game Mechanics

1. **Centrifuge Rotation & Angular Physics**
   - Smooth clockwise and anticlockwise drum spin driven by angular acceleration, velocity clamping, and exponential rotational friction.
2. **Centrifugal Ore Separation**
   - Mixed ores swirl inside the molten central drum. Exceeding the centrifugal threshold pushes ores outward according to ore density (`Fe`, `Ti`, `Au`, `Co`, `Mi`) and channels them through radial extraction chutes with a live aiming vector preview.
3. **Coupled Gear Train & Momentum Transfer**
   - Rotating drums turn toothed mechanical gears that transfer opposite-direction and ratio-scaled momentum to concentric collector rings and neighboring centrifuge systems (dual mills, tandem lines, and closed triads).
4. **Collector Rings & Contamination Penalties**
   - Matching ores with their colored collector arcs awards score and builds a combo multiplier (up to `x3.0`). Entering the wrong collector bin deducts score, resets combo, and damages crucible integrity.
5. **Cooling Slag Crusts**
   - Jagged obsidian slag crusts with glowing magma fissures mount onto outer rings and patrol mid-ring lanes. Colliding with slag fractures crucible integrity (`-20%`), deducts score, triggers sparks/smoke, and shakes the foundry floor.

---

## Level Descriptions (Stages 01–10)

Levels unlock sequentially as each stage is cleared, with progress saved in `localStorage`:

1. **Stage 01 — Guided Foundry** *(Guided)*: Single drum, dual concentric rings (`Fe`, `Au`), 90s, quota 10.
2. **Stage 02 — Dual-Target Foundry** *(Standard)*: Two coupled drums with central gear bridge (`Fe`, `Au`, `Co`), 80s, quota 16.
3. **Stage 03 — Triple-Ring Core** *(Moderate)*: Mega-centrifuge with three concentric counter-rotating collector rings (`Fe`, `Au`, `Co`), 82s, quota 14.
4. **Stage 04 — Counter-Torque Twin Mills** *(Moderate)*: Diagonal twin mills linked by an overdrive bridge (`-1.12x`), introducing `Void Titanium (Ti)` (`Ti`, `Fe`, `Au`), 78s, quota 16.
5. **Stage 05 — Mithril Crucible** *(Challenging)*: High-speed 4-chute precision drum with dual counter-orbiting slag shields and `Aether Mithril (Mi)` (`Ti`, `Au`, `Mi`), 75s, quota 16.
6. **Stage 06 — Tandem Gear Train** *(Challenging)*: Three horizontal coupled drums in series with bidirectional momentum transfer (`Fe`, `Ti`, `Au`, `Co`), 80s, quota 18.
7. **Stage 07 — Slag Gauntlet** *(Hard)*: Narrow chutes and dual counter-orbiting slag rings around high-RPM coupled drums (`Ti`, `Co`, `Mi`), 72s, quota 17.
8. **Stage 08 — Foundry Triad** *(Hard)*: Closed triangular 3-centrifuge gear loop propagating momentum across all three drums (`Fe`, `Au`, `Co`, `Mi`), 78s, quota 20.
9. **Stage 09 — Overload Reactor** *(Expert)*: Ultra-high-RPM twin reactor refining all five molten ore types (`Fe`, `Ti`, `Au`, `Co`, `Mi`), 75s, quota 22.
10. **Stage 10 — Crucible Apex** *(Master)*: Grand finale triple-centrifuge reactor combining all five alloys, full triad coupling, and rapid slag hazards, 80s, quota 25.

---

## Controls

| Input | Action |
| :--- | :--- |
| `A` / `←` | Rotate active centrifuge anticlockwise |
| `D` / `→` | Rotate active centrifuge clockwise |
| `Mouse Click & Drag` | Grab and spin any centrifuge drum directly |
| `Tab` / `1` / `2` / `3` | Switch active drum focus (Multi-drum stages) |
| `Space` | Pause / Resume game |
| `R` | Instant restart current stage |
| `Esc` | Return to Main Menu |

---

## Installation & Running Locally

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ (tested on Node v22.14.0)

### Run the Game
```bash
npm run dev
```
This starts the local HTTP development server at `http://127.0.0.1:5173/` and opens the game in your default browser.

To build the verified production bundle into `dist/`:
```bash
npm run build
```

To start the server without automatically opening a browser tab:
```bash
npm start
```

---

## Testing

Run the automated test suite covering all 10 game levels, game states, rotational/centrifugal physics, coupled gear momentum transfer, collector/slag collision detection, scoring, and sequential save persistence:

```bash
npm test
```

---

## GitHub Deployment

1. Create a GitHub repository (e.g., `crucible-centrifuge`).
2. Add the remote and push the `main` branch:
   ```bash
   git remote add origin https://github.com/<your-username>/crucible-centrifuge.git
   git push -u origin main
   ```
