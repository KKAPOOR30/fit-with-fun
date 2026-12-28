import { useEffect, useRef, useState } from 'react'
import { PoseSession } from '../pose/PoseSession.ts'
import type { PoseHudState } from '../pose/types.ts'
import { trackingStatusLabel } from './statusCopy.ts'
import './TrackerScreen.css'

type TrackerScreenProps = {
  onExit: () => void
}

const INITIAL_HUD: PoseHudState = {
  status: 'loading',
  fps: { camera: 0, inference: 0, overlay: 0 },
  error: null,
}

export function TrackerScreen({ onExit }: TrackerScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hud, setHud] = useState<PoseHudState>(INITIAL_HUD)
  const [sessionKey, setSessionKey] = useState(0)

  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current

    if (!video || !canvas) {
      return
    }

    const session = new PoseSession({
      video,
      canvas,
      onHud: setHud,
    })

    void session.start()

    return () => {
      session.stop()
    }
  }, [sessionKey])

  return (
    <main className="tracker-shell">
      <header className="tracker-header">
        <div>
          <p className="eyebrow">Fit With Fun</p>
          <h1>Pose tracker</h1>
        </div>
        <button type="button" className="ghost-button" onClick={onExit}>
          Back
        </button>
      </header>

      <section className="tracker-stage" aria-live="polite">
        <video ref={videoRef} className="tracker-video" playsInline muted />
        <canvas ref={canvasRef} className="tracker-overlay" />
        <p className={`tracker-status status-${hud.status}`}>
          {hud.error ? 'Could not start' : trackingStatusLabel(hud.status)}
        </p>
      </section>

      {hud.error ? (
        <section className="tracker-error">
          <p>{hud.error.message}</p>
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              setHud(INITIAL_HUD)
              setSessionKey((value) => value + 1)
            }}
          >
            Try again
          </button>
        </section>
      ) : (
        <section className="tracker-hud">
          <p>Stand back so your head, hips, and feet are visible.</p>
          <dl className="fps-grid">
            <div>
              <dt>Camera</dt>
              <dd>{hud.fps.camera.toFixed(0)} fps</dd>
            </div>
            <div>
              <dt>Inference</dt>
              <dd>{hud.fps.inference.toFixed(0)} fps</dd>
            </div>
            <div>
              <dt>Overlay</dt>
              <dd>{hud.fps.overlay.toFixed(0)} fps</dd>
            </div>
          </dl>
        </section>
      )}
    </main>
  )
}
