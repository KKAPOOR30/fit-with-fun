export type Lane = 'left' | 'center' | 'right'

export type PlayerMoveState = {
  lane: Lane
  jumping: boolean
  ducking: boolean
  tracking: boolean
}

export type CalibrationStatus = 'waiting' | 'holding' | 'ready'

export type CalibrationPose = {
  centerX: number
  hipY: number
  shoulderY: number
  headY: number
  ankleY: number
  bodyHeight: number
  laneWidth: number
}

export type MovementDebug = {
  centerX: number
  hipRise: number
  ankleRise: number
  shoulderDrop: number
  confidence: number
}

export type MovementSnapshot = {
  calibration: CalibrationStatus
  calibrationProgress: number
  calibrationHint: string
  player: PlayerMoveState
  debug: MovementDebug | null
  pose: CalibrationPose | null
}
