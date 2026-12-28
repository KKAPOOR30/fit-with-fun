import type { CameraError } from './types.ts'

const CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: {
    facingMode: 'user',
    width: { ideal: 1280 },
    height: { ideal: 720 },
  },
}

export function getCameraSupportError(): CameraError | null {
  if (!window.isSecureContext) {
    return {
      code: 'insecure',
      message:
        'Camera access needs HTTPS or localhost. Open the app from the local Vite URL and try again.',
    }
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    return {
      code: 'unsupported',
      message: 'This browser does not support camera access.',
    }
  }

  return null
}

export function describeCameraError(error: unknown): CameraError {
  if (error instanceof DOMException) {
    if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
      return {
        code: 'denied',
        message:
          'Camera permission was denied. Allow camera access in the browser, then try again.',
      }
    }

    if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
      return {
        code: 'not-found',
        message: 'No camera was found. Connect a webcam or use a device with a camera.',
      }
    }

    if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
      return {
        code: 'in-use',
        message:
          'The camera is already in use or could not be started. Close other apps using it and try again.',
      }
    }
  }

  return {
    code: 'unknown',
    message: 'The camera could not be started. Check permissions and try again.',
  }
}

export async function startCamera(): Promise<MediaStream> {
  const supportError = getCameraSupportError()
  if (supportError) {
    throw supportError
  }

  return navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS)
}

export function stopCamera(stream: MediaStream | null): void {
  stream?.getTracks().forEach((track) => {
    track.stop()
  })
}

export function isCameraError(value: unknown): value is CameraError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'code' in value &&
    'message' in value
  )
}
