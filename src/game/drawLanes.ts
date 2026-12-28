import type { CalibrationPose, Lane } from './types.ts'

export function drawLaneGuides(
  context: CanvasRenderingContext2D,
  pose: CalibrationPose | null,
  lane: Lane,
  width: number,
  height: number,
): void {
  if (!pose) {
    return
  }

  const half = pose.laneWidth / 2
  const leftMirrored = pose.centerX - half
  const rightMirrored = pose.centerX + half
  const leftRaw = 1 - rightMirrored
  const rightRaw = 1 - leftMirrored

  context.save()
  context.lineWidth = 3
  context.setLineDash([10, 8])
  context.strokeStyle = 'rgba(244, 247, 245, 0.7)'
  context.beginPath()
  context.moveTo(leftRaw * width, 0)
  context.lineTo(leftRaw * width, height)
  context.moveTo(rightRaw * width, 0)
  context.lineTo(rightRaw * width, height)
  context.stroke()

  const laneCenterMirrored =
    lane === 'left'
      ? pose.centerX - pose.laneWidth
      : lane === 'right'
        ? pose.centerX + pose.laneWidth
        : pose.centerX
  const laneCenterRaw = 1 - laneCenterMirrored

  context.setLineDash([])
  context.fillStyle = 'rgba(52, 211, 153, 0.18)'
  context.fillRect(
    (laneCenterRaw - pose.laneWidth / 2) * width,
    0,
    pose.laneWidth * width,
    height,
  )
  context.restore()
}
