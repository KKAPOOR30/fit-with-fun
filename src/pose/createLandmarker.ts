import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'

const WASM_PATH = '/mediapipe/wasm'
const MODEL_PATH = '/models/pose_landmarker_lite.task'

async function createWithDelegate(
  delegate: 'GPU' | 'CPU',
): Promise<PoseLandmarker> {
  const vision = await FilesetResolver.forVisionTasks(WASM_PATH)

  return PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: MODEL_PATH,
      delegate,
    },
    runningMode: 'VIDEO',
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  })
}

export async function createPoseLandmarker(): Promise<PoseLandmarker> {
  try {
    return await createWithDelegate('GPU')
  } catch (gpuError) {
    console.warn('GPU pose delegate failed, falling back to CPU.', gpuError)
    return createWithDelegate('CPU')
  }
}
