import { PoseLandmarker } from '@mediapipe/tasks-vision'
import type { PoseLandmark } from './types.ts'

const MIN_VISIBILITY = 0.4

export function drawPoseOverlay(
  context: CanvasRenderingContext2D,
  landmarks: PoseLandmark[] | null,
  width: number,
  height: number,
): void {
  context.clearRect(0, 0, width, height)

  if (!landmarks || landmarks.length === 0) {
    return
  }

  context.lineWidth = 3
  context.strokeStyle = '#34d399'
  context.fillStyle = '#f4f7f5'

  for (const connection of PoseLandmarker.POSE_CONNECTIONS) {
    const start = landmarks[connection.start]
    const end = landmarks[connection.end]

    if (!start || !end) {
      continue
    }

    if (start.visibility < MIN_VISIBILITY || end.visibility < MIN_VISIBILITY) {
      continue
    }

    context.beginPath()
    context.moveTo(start.x * width, start.y * height)
    context.lineTo(end.x * width, end.y * height)
    context.stroke()
  }

  for (const landmark of landmarks) {
    if (landmark.visibility < MIN_VISIBILITY) {
      continue
    }

    context.beginPath()
    context.arc(landmark.x * width, landmark.y * height, 4, 0, Math.PI * 2)
    context.fill()
    context.lineWidth = 2
    context.strokeStyle = '#0f9f6e'
    context.stroke()
    context.strokeStyle = '#34d399'
    context.lineWidth = 3
  }
}
