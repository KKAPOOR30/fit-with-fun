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
