import type { PoseLandmarker } from '@mediapipe/tasks-vision'
import { drawLaneGuides, MovementTracker } from '../game/index.ts'
import {
  describeCameraError,
  isCameraError,
  startCamera,
  stopCamera,
} from './camera.ts'
import { createPoseLandmarker } from './createLandmarker.ts'
import { drawPoseOverlay } from './drawPose.ts'
import { FpsCounter } from './fps.ts'
import { isPoseTracked, toPoseLandmarks } from './tracking.ts'
import type { PoseHudState, PoseLandmark, TrackingStatus } from './types.ts'

type PoseSessionOptions = {
  video: HTMLVideoElement
  canvas: HTMLCanvasElement
  onHud: (state: PoseHudState) => void
}

const HUD_INTERVAL_MS = 250
const LOST_GRACE_MS = 350

export class PoseSession {
  private readonly video: HTMLVideoElement
  private readonly canvas: HTMLCanvasElement
  private readonly onHud: (state: PoseHudState) => void
  private readonly cameraFps = new FpsCounter()
  private readonly inferenceFps = new FpsCounter()
  private readonly overlayFps = new FpsCounter()
  private readonly movement = new MovementTracker()

  private stream: MediaStream | null = null
  private landmarker: PoseLandmarker | null = null
  private animationFrame = 0
  private lastVideoTime = -1
  private lastHudAt = 0
  private lastTrackedAt = 0
  private hasTracked = false
  private latestLandmarks: PoseLandmark[] | null = null
  private status: TrackingStatus = 'loading'
  private stopped = true

  constructor(options: PoseSessionOptions) {
    this.video = options.video
    this.canvas = options.canvas
    this.onHud = options.onHud
  }

  async start(): Promise<void> {
    this.stopped = false
    this.status = 'loading'
    this.movement.reset()
    this.emitHud(true)

    try {
      this.stream = await startCamera()
      if (this.stopped) {
        stopCamera(this.stream)
        return
      }

      this.video.srcObject = this.stream
      this.video.muted = true
      this.video.playsInline = true
      await this.video.play()

      this.landmarker = await createPoseLandmarker()
      if (this.stopped) {
        this.landmarker.close()
        this.landmarker = null
        return
      }

      this.status = 'searching'
      this.emitHud(true)
      this.loop()
    } catch (error) {
      this.status = 'idle'
      this.onHud({
        status: 'idle',
        fps: this.readFps(),
        error: describeStartError(error),
        calibration: 'waiting',
        calibrationProgress: 0,
        calibrationHint: 'Stand in view so the camera can find you.',
        player: {
          lane: 'center',
          jumping: false,
          ducking: false,
          tracking: false,
        },
        debug: null,
      })
      this.stop()
    }
  }

  stop(): void {
    this.stopped = true
    cancelAnimationFrame(this.animationFrame)
    this.animationFrame = 0
    this.landmarker?.close()
    this.landmarker = null
    stopCamera(this.stream)
    this.stream = null
    this.video.srcObject = null
    this.latestLandmarks = null
    this.movement.reset()
  }

  private loop = (): void => {
    if (this.stopped) {
      return
    }

    const now = performance.now()
    this.overlayFps.tick(now)

    if (this.video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      this.syncCanvasSize()

      if (this.video.currentTime !== this.lastVideoTime && this.landmarker) {
        this.lastVideoTime = this.video.currentTime
        this.cameraFps.tick(now)

        try {
          const result = this.landmarker.detectForVideo(this.video, now)
          this.inferenceFps.tick(now)

          const pose = result.landmarks[0]
          this.latestLandmarks = pose ? toPoseLandmarks(pose) : null
          this.updateStatus(now)
          this.movement.update(
            this.latestLandmarks,
            this.status === 'tracking',
            now,
          )
        } catch (error) {
          console.warn('Pose inference failed for a camera frame.', error)
        }
      }

      const context = this.canvas.getContext('2d')
      if (context) {
        const movement = this.movement.snapshot()
        context.clearRect(0, 0, this.canvas.width, this.canvas.height)
        drawLaneGuides(
          context,
          movement.pose,
          movement.player.lane,
          this.canvas.width,
          this.canvas.height,
        )
        drawPoseOverlay(
          context,
          this.latestLandmarks,
          this.canvas.width,
          this.canvas.height,
        )
      }
    }

    this.emitHud(false, now)
    this.animationFrame = requestAnimationFrame(this.loop)
  }

  private updateStatus(now: number): void {
    if (isPoseTracked(this.latestLandmarks)) {
      this.hasTracked = true
      this.lastTrackedAt = now
      this.status = 'tracking'
      return
    }

    if (this.hasTracked && now - this.lastTrackedAt < LOST_GRACE_MS) {
      this.status = 'tracking'
      return
    }

    this.status = this.hasTracked ? 'lost' : 'searching'
  }

  private syncCanvasSize(): void {
    const width = this.video.videoWidth
    const height = this.video.videoHeight

    if (width === 0 || height === 0) {
      return
    }

    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width
      this.canvas.height = height
    }
  }

  private emitHud(force: boolean, now = performance.now()): void {
    if (!force && now - this.lastHudAt < HUD_INTERVAL_MS) {
      return
    }

    this.lastHudAt = now
    const movement = this.movement.snapshot()
    this.onHud({
      status: this.status,
      fps: this.readFps(),
      error: null,
      calibration: movement.calibration,
      calibrationProgress: movement.calibrationProgress,
      calibrationHint: movement.calibrationHint,
      player: movement.player,
      debug: movement.debug,
    })
  }

  private readFps() {
    return {
      camera: this.cameraFps.value,
      inference: this.inferenceFps.value,
      overlay: this.overlayFps.value,
    }
  }
}

function describeStartError(error: unknown) {
  if (isCameraError(error) || error instanceof DOMException) {
    return isCameraError(error) ? error : describeCameraError(error)
  }

  return {
    code: 'unknown' as const,
    message:
      'The pose model could not be loaded. Refresh the page and try again.',
  }
}
