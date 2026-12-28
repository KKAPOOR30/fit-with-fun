export class FpsCounter {
  private frames = 0
  private windowStart = performance.now()
  private fps = 0

  tick(now = performance.now()): void {
    this.frames += 1
    const elapsed = now - this.windowStart

    if (elapsed >= 500) {
      this.fps = (this.frames * 1000) / elapsed
      this.frames = 0
      this.windowStart = now
    }
  }

  get value(): number {
    return this.fps
  }
}
