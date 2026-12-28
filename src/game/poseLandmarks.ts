import type { PoseLandmark } from '../pose/types.ts'

export const POSE = {
  nose: 0,
  leftShoulder: 11,
  rightShoulder: 12,
  leftHip: 23,
  rightHip: 24,
  leftAnkle: 27,
  rightAnkle: 28,
} as const

const MIN_VISIBILITY = 0.5

export function getLandmark(
  landmarks: PoseLandmark[],
  index: number,
): PoseLandmark | null {
  const landmark = landmarks[index]
  if (!landmark || landmark.visibility < MIN_VISIBILITY) {
    return null
  }

  return landmark
}

export function midpoint(
  a: PoseLandmark,
  b: PoseLandmark,
): { x: number; y: number; visibility: number } {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    visibility: Math.min(a.visibility, b.visibility),
  }
}

export function mirroredX(x: number): number {
  return 1 - x
}
