import type { PoseLandmark } from '../pose/types.ts'
import {
  averageCalibration,
  calibrationHint,
  readBodyFeatures,
  type BodyFeatures,
} from './calibration.ts'
import type {
  CalibrationPose,
  Lane,
  MovementSnapshot,
  PlayerMoveState,
} from './types.ts'

export const MOVEMENT_THRESHOLDS = {
  laneHysteresis: 0.025,
  jumpHipRise: 0.07,
  jumpAnkleRise: 0.05,
  duckShoulderDrop: 0.11,
  dropoutGraceMs: 350,
  calibrationHoldMs: 1400,
} as const

const IDLE_PLAYER: PlayerMoveState = {
  lane: 'center',
  jumping: false,
  ducking: false,
  tracking: false,
}

export class MovementTracker {
  private calibrationStatus: MovementSnapshot['calibration'] = 'waiting'
  private calibrationStartedAt = 0
  private samples: BodyFeatures[] = []
  private pose: CalibrationPose | null = null
  private player: PlayerMoveState = { ...IDLE_PLAYER }
  private lastTrackedAt = 0
  private debug: MovementSnapshot['debug'] = null
  private hint = 'Stand in view so the camera can find you.'
  private lastNow = 0

  reset(): void {
    this.calibrationStatus = 'waiting'
    this.calibrationStartedAt = 0
    this.samples = []
    this.pose = null
    this.player = { ...IDLE_PLAYER }
    this.lastTrackedAt = 0
    this.debug = null
    this.hint = 'Stand in view so the camera can find you.'
    this.lastNow = 0
  }

  update(
    landmarks: PoseLandmark[] | null,
    tracking: boolean,
    now: number,
  ): MovementSnapshot {
    this.lastNow = now
    const features = tracking ? readBodyFeatures(landmarks) : null

    if (this.calibrationStatus !== 'ready') {
      this.updateCalibration(landmarks, tracking, features, now)
      return this.snapshot()
    }

    this.updatePlayer(features, tracking, now)
    return this.snapshot()
  }

  snapshot(): MovementSnapshot {
    const holdMs = MOVEMENT_THRESHOLDS.calibrationHoldMs
    const progress =
      this.calibrationStatus === 'ready'
        ? 1
        : this.calibrationStatus === 'holding'
          ? Math.min(1, (this.lastNow - this.calibrationStartedAt) / holdMs)
          : 0

    return {
      calibration: this.calibrationStatus,
      calibrationProgress: progress,
      calibrationHint: this.hint,
      player: { ...this.player },
      debug: this.debug,
      pose: this.pose,
    }
  }

  private updateCalibration(
    landmarks: PoseLandmark[] | null,
    tracking: boolean,
    features: BodyFeatures | null,
    now: number,
  ): void {
    this.hint = calibrationHint(landmarks, tracking)
    this.player = { ...IDLE_PLAYER, tracking }
    this.debug = features
      ? {
          centerX: features.centerX,
          hipRise: 0,
          ankleRise: 0,
          shoulderDrop: 0,
          confidence: features.confidence,
        }
      : null

    if (!features) {
      this.calibrationStatus = 'waiting'
      this.calibrationStartedAt = 0
      this.samples = []
      return
    }

    if (this.calibrationStatus !== 'holding') {
      this.calibrationStatus = 'holding'
      this.calibrationStartedAt = now
      this.samples = [features]
      return
    }

    this.samples.push(features)

    if (now - this.calibrationStartedAt >= MOVEMENT_THRESHOLDS.calibrationHoldMs) {
      this.pose = averageCalibration(this.samples)
      this.calibrationStatus = 'ready'
      this.lastTrackedAt = now
      this.hint = 'Calibration complete. Step, jump, and duck to test the moves.'
      this.player = {
        lane: 'center',
        jumping: false,
        ducking: false,
        tracking: true,
      }
    }
  }

  private updatePlayer(
    features: BodyFeatures | null,
    tracking: boolean,
    now: number,
  ): void {
    if (!this.pose) {
      return
    }

    if (!features || !tracking) {
      if (now - this.lastTrackedAt < MOVEMENT_THRESHOLDS.dropoutGraceMs) {
        this.player = { ...this.player, tracking: true }
        return
      }

      this.player = { ...this.player, tracking: false, jumping: false, ducking: false }
      this.hint = 'Tracking lost. Step back into frame.'
      return
    }

    this.lastTrackedAt = now

    const hipRise = (this.pose.hipY - features.hipY) / this.pose.bodyHeight
    const ankleRise = (this.pose.ankleY - features.ankleY) / this.pose.bodyHeight
    const shoulderDrop =
      (features.shoulderY - this.pose.shoulderY) / this.pose.bodyHeight
    const jumping =
      hipRise >= MOVEMENT_THRESHOLDS.jumpHipRise &&
      ankleRise >= MOVEMENT_THRESHOLDS.jumpAnkleRise
    const ducking =
      !jumping && shoulderDrop >= MOVEMENT_THRESHOLDS.duckShoulderDrop

    this.player = {
      lane: this.nextLane(features.centerX),
      jumping,
      ducking,
      tracking: true,
    }
    this.debug = {
      centerX: features.centerX,
      hipRise,
      ankleRise,
      shoulderDrop,
      confidence: features.confidence,
    }
    this.hint = 'Calibration complete. Step, jump, and duck to test the moves.'
  }

  private nextLane(centerX: number): Lane {
    if (!this.pose) {
      return 'center'
    }

    const half = this.pose.laneWidth / 2
    const hysteresis = MOVEMENT_THRESHOLDS.laneHysteresis
    const leftEdge = this.pose.centerX - half
    const rightEdge = this.pose.centerX + half
    const current = this.player.lane

    if (current === 'left') {
      return centerX > leftEdge + hysteresis ? 'center' : 'left'
    }

    if (current === 'right') {
      return centerX < rightEdge - hysteresis ? 'center' : 'right'
    }

    if (centerX < leftEdge - hysteresis) {
      return 'left'
    }

    if (centerX > rightEdge + hysteresis) {
      return 'right'
    }

    return 'center'
  }
}
