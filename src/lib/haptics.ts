class HapticEngine {
  private enabled = true;

  public setEnabled(next: boolean): void {
    this.enabled = next;
  }

  private vibrate(pattern: number | number[]): void {
    if (!this.enabled) return;
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    try {
      navigator.vibrate(pattern);
    } catch {
      // Unsupported browser or permission blocked
    }
  }

  public tap(): void {
    this.vibrate(14);
  }

  public fail(): void {
    this.vibrate([45, 30, 65]);
  }

  public win(): void {
    this.vibrate([25, 25, 55]);
  }

  public boss(): void {
    this.vibrate([50, 30, 50, 30, 90]);
  }
}

export const haptics = new HapticEngine();
