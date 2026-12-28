import type { TrackingStatus } from '../pose/types.ts'

export function trackingStatusLabel(status: TrackingStatus): string {
  switch (status) {
    case 'idle':
      return 'Idle'
    case 'loading':
      return 'Loading camera and pose model'
    case 'searching':
      return 'Searching for a person'
    case 'tracking':
      return 'Tracking'
    case 'lost':
      return 'Tracking lost'
  }
}
