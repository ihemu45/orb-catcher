# Orb Catcher

**🎮 [Play the live demo →](https://ihemu45.github.io/orb-catcher/)** _(needs a webcam + camera permission)_

A fully functional, web-based, gesture-controlled arcade game played entirely using hand tracking via your webcam. No keyboard, no mouse, and no backend.

Built using **Plain Vite + vanilla TypeScript**, **HTML5 Canvas**, and **MediaPipe Tasks Vision (`@mediapipe/tasks-vision`)** running on GPU delegate (WebGL/WASM) for high-performance, in-browser hand tracking.

---

## Gesture Controls & Actions

The game implements a debounced gesture state machine (held for $\ge 150\text{ ms}$ to prevent flickering). Current detected gesture is shown on the cursor and in the preview panel.

| Gesture | Hand Shape | Action in Game |
| :--- | :--- | :--- |
| **Open Palm** | 🖐️ (5 fingers extended) | **Move Cursor:** Tracks your palm centroid to catch/avoid orbs. |
| **Closed Fist** | ✊ (All fingers curled) | **Pause Game:** Freezes gameplay. Open your palm again to resume. |
| **Thumbs Up** | 👍 (Thumb extended up) | **Start / Play Again:** Starts the game from Start or Game Over screen. |
| **Victory Sign** | ✌️ (Index & Middle extended) | **Slow-Motion Power-Up:** Slows down time for 3s (15s cooldown). |

---

## Key Performance Features

1. **Decoupled Game Loop:** The rendering loop (`requestAnimationFrame`) is completely decoupled from the MediaPipe tracking loop. The game maintains a butter-smooth 60 FPS even if tracking inference runs slower (e.g. 20-30 FPS).
2. **One-Euro Filter:** Apply a One-Euro Filter (adaptive double exponential smoothing) to the raw hand coordinates to eliminate jitter.
3. **Linear Interpolation (LERP):** The cursor position in the game loop is LERPed towards the filtered target, eliminating stutter.
4. **Mirror Mode:** The webcam container is mirrored via CSS (`transform: scaleX(-1)`) to feel like a mirror, and coordinates are flipped horizontally (`1 - x`) in game code for intuitive controls.
5. **No External Assets:** Sound effects are synthesized on the fly in real-time using the **Web Audio API** (sine/triangle oscillators).

---

## Local Development & Build

Ensure you have [Node.js](https://nodejs.org/) installed, then follow these commands:

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Locally (Dev Server)
```bash
npm run dev
```
This runs a local development server at `http://localhost:5173/`. Open this URL in any browser with webcam access.

### 3. Production Build (Static Deploy)
```bash
npm run build
```
This compiles TypeScript and bundles assets into the `dist/` directory. The contents of `dist/` can be served as a static site on GitHub Pages, Vercel, Netlify, or S3.

### 4. Preview Production Build Locally
```bash
npm run preview
```

---

## Game Rules

- **Goal:** Catch as many **Blue Orbs** as possible within the 60-second limit.
- **Blue Orbs (+1 point):** Glowing blue spheres.
- **Red Orbs (-1 point & Screen Shake):** Glowing red spheres. Avoid them!
- **Power-Up:** Use the **Victory (✌️)** sign to slow down all orbs for 3 seconds to clear tight spots. Cooldown is 15 seconds.

---

## License

Released under the [MIT License](LICENSE). Contributions welcome — open an issue or PR.
