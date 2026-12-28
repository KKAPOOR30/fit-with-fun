import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const wasmSource = path.join(rootDir, 'node_modules', '@mediapipe', 'tasks-vision', 'wasm')
const wasmTarget = path.join(rootDir, 'public', 'mediapipe', 'wasm')
const modelDir = path.join(rootDir, 'public', 'models')
const modelTarget = path.join(modelDir, 'pose_landmarker_lite.task')
const modelUrl =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'

if (!existsSync(wasmSource)) {
  throw new Error('MediaPipe WASM files were not found. Run npm install first.')
}

mkdirSync(wasmTarget, { recursive: true })
cpSync(wasmSource, wasmTarget, { recursive: true })

mkdirSync(modelDir, { recursive: true })

if (!existsSync(modelTarget)) {
  const response = await fetch(modelUrl)
  if (!response.ok) {
    throw new Error(`Failed to download pose model: ${response.status} ${response.statusText}`)
  }

  const bytes = Buffer.from(await response.arrayBuffer())
  await writeFile(modelTarget, bytes)
}

console.log('MediaPipe WASM and pose model are ready.')
