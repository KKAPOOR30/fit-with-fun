export type TrackingStatus =
  | 'idle'
  | 'loading'
  | 'searching'
  | 'tracking'
  | 'lost'

export type PoseLandmark = {
  x: number
  y: number
  z: number
  visibility: number
}

export type CameraErrorCode =
  | 'insecure'
  | 'unsupported'
  | 'denied'
  | 'not-found'
  | 'in-use'
  | 'unknown'

export type CameraError = {
  code: CameraErrorCode
  message: string
}

export type PipelineFps = {
  camera: number
  inference: number
  overlay: number
}

export type PoseHudState = {
  status: TrackingStatus
  fps: PipelineFps
  error: CameraError | null
  calibration: 'waiting' | 'holding' | 'ready'
  calibrationProgress: number
  calibrationHint: string
  player: {
    lane: 'left' | 'center' | 'right'
    jumping: boolean
    ducking: boolean
    tracking: boolean
  }
  debug: {
    centerX: number
    hipRise: number
    ankleRise: number
    shoulderDrop: number
    confidence: number
  } | null
}
