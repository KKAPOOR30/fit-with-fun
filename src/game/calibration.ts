import type { PoseLandmark } from '../pose/types.ts'
import {
  POSE,
  getLandmark,
  midpoint,
  mirroredX,
} from './poseLandmarks.ts'
import type { CalibrationPose } from './types.ts'

const MIN_BODY_HEIGHT = 0.38
const MAX_BODY_HEIGHT = 0.96

export type BodyFeatures = {
  centerX: number
  hipY: number
  shoulderY: number
  headY: number
  ankleY: number
  bodyHeight: number
  bodyWidth: number
  confidence: number
}

export function readBodyFeatures(
  landmarks: PoseLandmark[] | null,
): BodyFeatures | null {
  if (!landmarks) {
    return null
  }

  const nose = getLandmark(landmarks, POSE.nose)
  const leftShoulder = getLandmark(landmarks, POSE.leftShoulder)
  const rightShoulder = getLandmark(landmarks, POSE.rightShoulder)
  const leftHip = getLandmark(landmarks, POSE.leftHip)
  const rightHip = getLandmark(landmarks, POSE.rightHip)
  const leftAnkle = getLandmark(landmarks, POSE.leftAnkle)
  const rightAnkle = getLandmark(landmarks, POSE.rightAnkle)

  if (
    !nose ||
    !leftShoulder ||
    !rightShoulder ||
    !leftHip ||
    !rightHip ||
    !leftAnkle ||
    !rightAnkle
  ) {
    return null
  }

  const shoulders = midpoint(leftShoulder, rightShoulder)
  const hips = midpoint(leftHip, rightHip)
  const ankles = midpoint(leftAnkle, rightAnkle)
  const bodyHeight = ankles.y - nose.y

  if (bodyHeight < MIN_BODY_HEIGHT || bodyHeight > MAX_BODY_HEIGHT) {
    return null
  }

  return {
    centerX: mirroredX(hips.x),
    hipY: hips.y,
    shoulderY: shoulders.y,
    headY: nose.y,
    ankleY: ankles.y,
    bodyHeight,
    bodyWidth: Math.abs(leftShoulder.x - rightShoulder.x),
    confidence:
      (nose.visibility +
        shoulders.visibility +
        hips.visibility +
        ankles.visibility) /
      4,
  }
}

export function averageCalibration(samples: BodyFeatures[]): CalibrationPose {
  const total = samples.reduce(
    (sum, sample) => ({
      centerX: sum.centerX + sample.centerX,
      hipY: sum.hipY + sample.hipY,
      shoulderY: sum.shoulderY + sample.shoulderY,
      headY: sum.headY + sample.headY,
      ankleY: sum.ankleY + sample.ankleY,
      bodyHeight: sum.bodyHeight + sample.bodyHeight,
      bodyWidth: sum.bodyWidth + sample.bodyWidth,
    }),
    {
      centerX: 0,
      hipY: 0,
      shoulderY: 0,
      headY: 0,
      ankleY: 0,
      bodyHeight: 0,
      bodyWidth: 0,
    },
  )

  const count = samples.length
  const bodyWidth = total.bodyWidth / count

  return {
    centerX: total.centerX / count,
    hipY: total.hipY / count,
    shoulderY: total.shoulderY / count,
    headY: total.headY / count,
    ankleY: total.ankleY / count,
    bodyHeight: total.bodyHeight / count,
    laneWidth: Math.max(0.18, bodyWidth * 1.7),
  }
}

export function calibrationHint(
  landmarks: PoseLandmark[] | null,
  tracking: boolean,
): string {
  if (!tracking || !landmarks) {
    return 'Stand in view so the camera can find you.'
  }

  if (!readBodyFeatures(landmarks)) {
    return 'Step back until your head, hips, and feet are visible.'
  }

  return 'Hold still in the center while calibration finishes.'
}
