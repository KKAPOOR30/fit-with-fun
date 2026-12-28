# Fit With Fun — Tracker

Fitness comes from short camera games. The first game is a Subway Surfers-style runner: the camera tracks the player, obstacles move toward them, and they dodge by moving left/right, jumping, and ducking.

This file is the working plan. Check items off as they land.

## Decisions

- Start on the web. Android and iOS come after the first game feels good.
- Frontend: Vite + React + TypeScript.
- Pose: MediaPipe Pose Landmarker (`@mediapipe/tasks-vision`), on-device.
- Camera: browser `getUserMedia`. HTTPS is required outside localhost.
- Game render: Canvas 2D for the first playable version.
- React owns menus, HUD, and session screens. The game loop stays outside React state.
- Backend later: Node.js + TypeScript for accounts, scores, and history. Video never goes to a server.
- Mobile later: keep movement and game rules in plain TypeScript so native camera/pose adapters can replace the web ones.

## Architecture

```text
camera frame
  → pose model
  → landmarks
  → movement features (lane, jump, duck)
  → game rules
  → canvas renderer
  → React HUD (score, lives, status)
```

## Phase 0 — Project setup

- [x] Scaffold a Vite + React + TypeScript app in this repo
- [x] Add a basic folder layout: `src/app`, `src/pose`, `src/game`, `src/ui`
- [x] Add linting and a TypeScript strict config
- [x] Write a short README: how to run locally, camera permission, stand-back play space
- [x] Confirm the dev server runs and the empty app loads

## Phase 1 — Camera and pose pipeline

- [x] Request camera permission and show a live mirrored preview
- [x] Handle denied, missing, and insecure-context camera errors with clear UI
- [x] Load MediaPipe Pose Landmarker (lite model first)
- [x] Run pose detection on the live camera loop
- [x] Draw a skeleton overlay on top of the preview
- [x] Show tracking status: loading, searching, tracking, lost
- [x] Keep inference off the React render path (`requestAnimationFrame`)
- [x] Log or display FPS for camera, inference, and overlay
- [x] Confirm landmarks stay stable when the player steps left, right, jumps, and ducks

## Phase 2 — Movement detection

The game needs three reliable signals, not raw landmarks.

- [x] Define a calibration pose: player standing, full body in frame, facing the camera
- [x] Add a short “stand here” calibration step before play
- [x] Detect horizontal lane from hip/shoulder center: left, center, right
- [x] Add lane hysteresis so the player does not flicker between lanes
- [x] Detect jump from a rise in hip/shoulder height plus feet leaving the baseline
- [x] Detect duck from a drop in head/shoulder height relative to the calibrated stand
- [x] Ignore brief tracking dropouts without instantly failing the player
- [x] Expose a small typed player state: `{ lane, jumping, ducking, tracking }`
- [x] Add a debug HUD that shows lane, jump, duck, and confidence
- [ ] Tune thresholds on a real webcam with a person standing a few meters back

## Phase 3 — First playable runner

- [ ] Create a game canvas sized to the play area
- [ ] Draw a simple 3-lane track with a horizon so objects read as coming toward the player
- [ ] Spawn obstacles that approach the player over time
- [ ] Obstacle types:
  - [ ] Lane block: dodge by moving to another lane
  - [ ] Low barrier: jump
  - [ ] High barrier: duck
- [ ] Map player pose state onto the runner: lane position, jump, duck
- [ ] Detect collisions when an obstacle reaches the player
- [ ] Add score that increases with survival time / passed obstacles
- [ ] Add lives or a single-hit fail, then a game-over screen
- [ ] Add start, pause, restart
- [ ] Show score, lives, and current move on the HUD
- [ ] Keep game speed readable at first, then ramp difficulty slowly
- [ ] Play one full round using only body movement, with mouse/keyboard as a debug fallback

## Phase 4 — Feel, safety, and clarity

- [ ] Mirror the camera so moving left on screen matches the player’s left
- [ ] Make hit windows forgiving enough for webcam latency
- [ ] Add coyote time / input buffering for jump and duck
- [ ] Warn when the player is too close, too far, or partly out of frame
- [ ] Pause automatically if tracking is lost
- [ ] Add a visible countdown before obstacles start
- [ ] Add simple sound for dodge, hit, and game over
- [ ] Make the layout usable on a laptop webcam and a phone browser
- [ ] Test in Chrome and Safari
- [ ] Confirm a session can be played without the debug HUD

## Phase 5 — Session loop

- [ ] Home screen: title, start, how to play
- [ ] How to play: stand back, full body visible, three moves
- [ ] End screen: score, best score, play again
- [ ] Store best score locally in the browser
- [ ] Optional: session length and obstacles dodged
- [ ] Privacy note: pose runs on-device, camera frames stay local

## Phase 6 — Later, after the first game is fun

- [ ] Node.js + TypeScript API for accounts and score history
- [ ] More obstacle patterns and a second game
- [ ] PWA install support
- [ ] Android and iOS shells, reusing the TypeScript movement and game rules
- [ ] Native camera + MediaPipe adapters for mobile
- [ ] Store builds

## Current focus

Phase 2 movement detection is in place. Remaining playtest: stand a few meters back with the full body in frame, finish calibration, then check lane, jump, and duck on the debug HUD and tune thresholds if needed.

## Playtest notes

Record threshold and feel issues here while tuning.

- Lane sensitivity: default lane width is max(0.18, 1.7 × shoulder width), hysteresis 0.025
- Jump threshold: hip rise ≥ 0.07 and ankle rise ≥ 0.05 of calibrated body height
- Duck threshold: shoulder drop ≥ 0.11 of calibrated body height
- Camera distance: live check asked the player to step back because feet were out of frame
- Browser / device: Chromium localhost; synthetic landmark checks passed for lane, jump, duck, and dropout grace
