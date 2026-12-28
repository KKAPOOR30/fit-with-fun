export type Lane = 'left' | 'center' | 'right'

export type PlayerMoveState = {
  lane: Lane
  jumping: boolean
  ducking: boolean
  tracking: boolean
}
