import './style.css';
import { HandTracker } from './handTracker';
import { Game } from './game';
import type { Gesture } from './gestureDetector';

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const video = document.getElementById('webcam') as HTMLVideoElement;
  const overlayCanvas = document.getElementById('webcam-overlay') as HTMLCanvasElement;

  if (!canvas || !video || !overlayCanvas) {
    console.error('Required elements not found in the DOM.');
    return;
  }

  // 1. Initialize Game and Tracker
  const game = new Game(canvas);
  const handTracker = new HandTracker(video, overlayCanvas);
  let latestGesture: Gesture = 'none';

  // 2. Resize Canvas
  function resizeCanvas() {
    game.resize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // 3. Set up HandTracker Callbacks
  handTracker.onLoaded = () => {
    const badge = document.getElementById('tracking-badge')!;
    badge.textContent = 'CAMERA ACTIVE';
    badge.className = 'badge badge-active';
  };

  handTracker.onError = (err) => {
    console.error('Webcam / HandTracker Error:', err);
    const badge = document.getElementById('tracking-badge')!;
    badge.textContent = 'ERROR';
    badge.className = 'badge badge-error';

    const fallback = document.getElementById('error-fallback')!;
    fallback.classList.add('active');
    const msg = document.getElementById('error-message')!;
    msg.textContent = `Webcam / AI hand tracker initialization failed: ${err.message || err}.`;
  };

  handTracker.onFPS = (fps) => {
    const el = document.getElementById('track-fps')!;
    if (el) el.textContent = fps.toString().padStart(2, '0');
  };

  handTracker.onUpdate = (data) => {
    latestGesture = data.gesture;

    const gestureLabel = document.getElementById('detected-gesture')!;
    if (data.landmarks) {
      const badge = document.getElementById('tracking-badge')!;
      badge.textContent = 'TRACKING';
      badge.className = 'badge badge-active';

      gestureLabel.textContent = `GESTURE: ${data.gesture.toUpperCase().replace('_', ' ')}`;

      // Update game cursor coordinate target
      game.setCursorTarget(data.filteredX, data.filteredY);
    } else {
      const badge = document.getElementById('tracking-badge')!;
      badge.textContent = 'NO HAND';
      badge.className = 'badge badge-loading';

      gestureLabel.textContent = 'NO HAND DETECTED';
    }

    // Trigger state machine gesture handlers
    game.handleGesture(data.gesture);
  };

  // 4. Set up Game Callbacks
  game.onStateChange = (state) => {
    // Manage active state of screen overlays
    const startScreen = document.getElementById('start-screen')!;
    const pauseScreen = document.getElementById('pause-screen')!;
    const gameOverScreen = document.getElementById('game-over-screen')!;
    const hud = document.getElementById('game-hud')!;

    startScreen.classList.remove('active');
    pauseScreen.classList.remove('active');
    gameOverScreen.classList.remove('active');

    if (state === 'START') {
      startScreen.classList.add('active');
      hud.classList.add('hidden');
    } else if (state === 'PLAYING') {
      hud.classList.remove('hidden');
    } else if (state === 'PAUSED') {
      pauseScreen.classList.add('active');
    } else if (state === 'GAME_OVER') {
      gameOverScreen.classList.add('active');
      document.getElementById('final-score')!.textContent = game.score.toString();
      document.getElementById('high-score')!.textContent = game.highScore.toString();
    }
  };

  game.onScoreChange = (score) => {
    const el = document.getElementById('hud-score')!;
    if (el) el.textContent = score.toString().padStart(3, '0');
  };

  game.onTimerChange = (time) => {
    const el = document.getElementById('hud-timer')!;
    if (el) el.textContent = time.toString();
  };

  game.onCooldownChange = (cooldown, active) => {
    const fill = document.getElementById('powerup-cooldown-fill')!;
    const container = document.getElementById('hud-powerup')!;
    const label = container.querySelector('.powerup-status')!;

    if (!fill || !container || !label) return;

    if (active) {
      container.className = 'hud-center glow-purple';
      label.textContent = 'SLOW-MO ACTIVE';
      label.classList.add('text-purple');
      const percent = (game.slowMoTimeLeft / 3.0) * 100;
      fill.style.width = `${percent}%`;
      fill.style.backgroundColor = '#a855f7';
    } else if (cooldown > 0) {
      container.className = 'hud-center';
      label.textContent = `COOLDOWN: ${Math.ceil(cooldown)}s`;
      label.classList.remove('text-purple');
      const percent = ((15.0 - cooldown) / 15.0) * 100;
      fill.style.width = `${percent}%`;
      fill.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
    } else {
      container.className = 'hud-center glow-cyan';
      label.textContent = 'SLOW-MO READY';
      label.classList.remove('text-purple');
      fill.style.width = '100%';
      fill.style.backgroundColor = '#00f0ff';
    }
  };

  // 5. Game Loop
  let lastTime = performance.now();
  let gameFrameCount = 0;
  let lastFpsUpdate = 0;

  function gameLoop(timestamp: number) {
    const dt = timestamp - lastTime;
    lastTime = timestamp;

    // Cap dt at 100ms to handle tab switching/background gracefully
    game.update(Math.min(100, dt));
    game.draw(latestGesture);

    // Calculate Game FPS
    gameFrameCount++;
    if (timestamp - lastFpsUpdate >= 1000) {
      const fps = (gameFrameCount * 1000) / (timestamp - lastFpsUpdate);
      const el = document.getElementById('game-fps')!;
      if (el) el.textContent = Math.round(fps).toString().padStart(2, '0');
      gameFrameCount = 0;
      lastFpsUpdate = timestamp;
    }

    requestAnimationFrame(gameLoop);
  }

  // 6. Start Tracking and Animation Loop
  requestAnimationFrame(gameLoop);
  handTracker.start();
});
