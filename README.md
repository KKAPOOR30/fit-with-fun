# Fit With Fun

Camera games where movement is the controller. The first game is a lane runner: the camera tracks your body, obstacles move toward you, and you dodge by stepping left or right, jumping, and ducking.

Pose detection runs on the device. Camera frames stay in the browser.

## Run locally

```bash
npm install
npm run dev
```

`npm install` also copies the MediaPipe WASM files and downloads the lite pose model.

Open the local URL Vite prints, usually `http://localhost:5173`. Click **Start camera** and allow camera access. Stand back until your head, hips, and feet are visible, then hold still while the detector calibrates.

Other useful commands:

```bash
npm run lint
npm run typecheck
npm run build
npm run setup:mediapipe
```

## Camera and play space

- Allow camera permission when the browser asks.
- Camera access works on `localhost`. Any other host needs HTTPS.
- Stand far enough back that your head, hips, and feet are visible.
- Leave room to step left and right, jump, and duck.
- A laptop webcam works if you can step back. A phone propped up a few meters away is often easier.
- The tracker screen shows whether pose tracking is loading, searching, tracking, or lost, plus camera, inference, and overlay FPS.
- After calibration, the debug HUD shows lane, jump, duck, tracking, and confidence.

## Project layout

- `src/app` — app shell
- `src/pose` — camera and body tracking
- `src/game` — runner rules and rendering
- `src/ui` — screens and HUD
- `tracker.md` — current tasks
