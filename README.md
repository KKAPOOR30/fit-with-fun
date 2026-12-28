# Fit With Fun

Camera games where movement is the controller. The first game is a lane runner: the camera tracks your body, obstacles move toward you, and you dodge by stepping left or right, jumping, and ducking.

Pose detection runs on the device. Camera frames stay in the browser.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL Vite prints, usually `http://localhost:5173`.

Other useful commands:

```bash
npm run lint
npm run typecheck
npm run build
```

## Camera and play space

- The browser will ask for camera permission once tracking is added. Allow it to play.
- Camera access works on `localhost`. Any other host needs HTTPS.
- Stand far enough back that your head, hips, and feet are visible.
- Leave room to step left and right, jump, and duck.
- A laptop webcam works if you can step back. A phone propped up a few meters away is often easier.

## Project layout

- `src/app` — app shell
- `src/pose` — camera and body tracking
- `src/game` — runner rules and rendering
- `src/ui` — screens and HUD
- `tracker.md` — current tasks
