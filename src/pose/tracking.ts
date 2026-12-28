import type { PoseLandmark } from './types.ts'

const KEY_LANDMARKS = [0, 11, 12]
const MIN_VISIBILITY = 0.5

export function isPoseTracked(landmarks: PoseLandmark[] | null): boolean {
  if (!landmarks || landmarks.length < 25) {
    return false
  }

  return KEY_LANDMARKS.every((index) => {
    const landmark = landmarks[index]
    return landmark !== undefined && landmark.visibility >= MIN_VISIBILITY
  })
}

export function toPoseLandmarks(
  landmarks: Array<{ x: number; y: number; z: number; visibility?: number }>,
): PoseLandmark[] {
  return landmarks.map((landmark) => ({
    x: landmark.x,
    y: landmark.y,
    z: landmark.z,
    visibility: landmark.visibility ?? 0,
  }))
}
