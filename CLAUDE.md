# Orb Catcher

A client-only, gesture-controlled arcade game played with hand tracking via the
webcam. No keyboard, no mouse, no backend. Originally built in Google Antigravity;
migrated to Claude Code.

## Stack
- **Build:** Vite + vanilla TypeScript (no framework)
- **Rendering:** HTML5 Canvas (`requestAnimationFrame`)
- **Hand tracking:** `@mediapipe/tasks-vision` (`HandLandmarker`, GPU/WebGL delegate)
  - WASM + the `hand_landmarker.task` model are loaded from the jsDelivr CDN at
    runtime, so the build stays fully static.
- **Audio:** Web Audio API oscillators synthesized at runtime (no asset files)

## Commands
```bash
npm install      # install deps
npm run dev      # dev server at http://localhost:5173 (needs webcam access)
npm run build    # tsc + vite build -> dist/ (static, deployable as-is)
npm run preview  # serve the production build locally
```

## Architecture (`src/`)
- `main.ts` — entry point; wires up the HUD, hand tracker, and game loop.
- `game.ts` — the bulk of the logic (~900 lines): canvas render loop, game state
  machine (`START` → `PLAYING` → `PAUSED` → `GAME_OVER`), orbs, scoring, screen
  shake, slow-mo power-up, HUD updates.
- `handTracker.ts` — `getUserMedia` webcam capture + MediaPipe inference loop;
  handles camera-permission / no-camera fallbacks. Runs on its own loop,
  **decoupled** from the render loop so the game holds 60 FPS even when inference
  is slower.
- `gestureDetector.ts` — classifies the 21 hand landmarks into Open Palm / Closed
  Fist / Thumbs Up / Victory, with a debounced state machine (a gesture must be
  held ≥150 ms before it fires).
- `oneEuroFilter.ts` — One-Euro adaptive smoothing on the hand centroid to kill
  jitter at rest without adding lag during fast motion. Cursor position is then
  LERPed toward the filtered target in the render loop.
- `counter.ts` — leftover Vite template scaffold; not used by the game.

## Gesture → action map
| Gesture | Action |
| --- | --- |
| 🖐️ Open Palm | Move cursor (tracks palm centroid) |
| ✊ Closed Fist | Pause |
| 👍 Thumbs Up | Start / Play Again |
| ✌️ Victory | Slow-mo power-up (3s, 15s cooldown) |

## Conventions / gotchas
- The webcam is **mirrored**: container uses CSS `transform: scaleX(-1)` and game
  code flips coordinates with `1 - x`. Keep both in sync when touching input.
- Theme is a dark cyber-arcade look: background `#0a0b10`, cyan accent `#00f0ff`,
  purple power-up accent `#a855f7`. Fonts (Outfit, Share Tech Mono) load from
  Google Fonts in `index.html`.
- Verifying gameplay needs a real webcam + hand in frame; a build/load check
  (`npm run build`, then load the dev server) confirms it compiles and renders
  the start screen, but actual tracking must be tested interactively.
