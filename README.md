# G1531: Crucible Centrifuge

An industrial-fantasy 2D HTML5 Canvas action-puzzle game where you spin molten-slag density drums to separate mixed ores into outer collector rings through coupled gear trains while avoiding cooling slag crusts.

---

## Game Overview

- **Game ID:** G1531
- **Title:** Crucible Centrifuge
- **Genre:** Action-Puzzle (Hard)
- **Main Objective:** Separate mixed molten ores (`Ignis Iron`, `Aurum Gold`, `Arcane Cobalt`) into their color-matched outer collector rings across both foundry stages before the timer expires or crucible integrity fails.

---

## Technology Stack

- **HTML5** & **HTML5 Canvas API** (HiDPI 1200×720 logical rendering)
- **CSS3** (Responsive industrial HUD & modal overlays)
- **Vanilla JavaScript (ES Modules)** with `requestAnimationFrame`
- **Web Audio API** (Procedural metallic, molten, and UI sound synthesis)
- **LocalStorage** (Progression, best scores, best times, and audio mute persistence)
- **Node.js** built-in static dev server & `node --test` test runner (zero external runtime dependencies)

---

## Core Game Mechanics

1. **Centrifuge Rotation & Angular Physics**
   - Smooth clockwise and anticlockwise drum spin driven by angular acceleration, velocity clamping, and exponential rotational friction.
2. **Centrifugal Ore Separation**
   - Mixed ores swirl inside the molten central drum. Exceeding the centrifugal threshold pushes ores outward according to ore density (`Fe`, `Au`, `Co`) and channels them through radial extraction chutes with a live aiming vector preview.
3. **Coupled Gear Train & Momentum Transfer**
   - Rotating drums turn toothed mechanical gears that transfer opposite-direction and ratio-scaled momentum to concentric collector rings and neighboring centrifuge systems.
4. **Collector Rings & Contamination Penalties**
   - Matching ores with their colored collector arcs awards score and builds a combo multiplier (up to `x3.0`). Entering the wrong collector bin deducts score, resets combo, and damages crucible integrity.
5. **Cooling Slag Crusts**
   - Jagged obsidian slag crusts with glowing magma fissures mount onto outer rings and patrol mid-ring lanes. Colliding with slag fractures crucible integrity (`-20%`), deducts score, triggers sparks/smoke, and shakes the foundry floor.

---

## Level Descriptions

### Stage 01 — Guided Foundry
- **Layout:** One primary centrifuge drum with two concentric collector rings (`Fe` inner ring, `Au` outer ring).
- **Mechanics:** Introduces centrifugal ejection, opposite-rotation gear coupling, and avoiding outer cooling slag crusts.
- **Targets:** 5 Ignis Iron + 5 Aurum Gold within **90 seconds**.
- **Guidance:** On-canvas operator briefing card.

### Stage 02 — Dual-Target Foundry
- **Layout:** Two connected centrifuge systems (`DRUM 1` & `DRUM 2`) linked by a central 3-gear coupling bridge (`-0.78x` momentum transfer), split extraction lanes, and orbiting slag hazards.
- **Targets:** 5 Ignis Iron + 6 Aurum Gold + 5 Arcane Cobalt within **80 seconds**.

---

## Controls

| Input | Action |
| :--- | :--- |
| `A` / `←` | Rotate active centrifuge anticlockwise |
| `D` / `→` | Rotate active centrifuge clockwise |
| `Mouse Click & Drag` | Grab and spin any centrifuge drum directly |
| `Tab` / `1` / `2` | Switch active drum focus (Stage 02) |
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

To start the server without automatically opening a browser tab:
```bash
npm start
```

---

## Testing

Run the automated test suite covering game states, rotational/centrifugal physics, coupled gear momentum transfer, collector/slag collision detection, scoring, save persistence, and both level configurations:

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
