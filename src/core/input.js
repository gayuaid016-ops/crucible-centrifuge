/**
 * Handles keyboard and mouse/pointer rotation controls for G1531: Crucible Centrifuge.
 */
export class InputController {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.keys = new Set();

    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundKeyUp = (e) => this.handleKeyUp(e);
    this.boundBlur = () => this.keys.clear();

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('blur', this.boundBlur);
  }

  handleKeyDown(e) {
    const code = e.code;

    if (
      code === 'Space' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Tab'
    ) {
      e.preventDefault();
    }

    if (!e.repeat) {
      if (code === 'Space') {
        this.callbacks.onTogglePause?.();
      } else if (code === 'KeyR') {
        this.callbacks.onRestart?.();
      } else if (code === 'Escape') {
        this.callbacks.onReturnToMenu?.();
      } else if (code === 'Digit1') {
        this.callbacks.onSelectCentrifuge?.(0);
      } else if (code === 'Digit2') {
        this.callbacks.onSelectCentrifuge?.(1);
      } else if (code === 'Tab') {
        this.callbacks.onCycleCentrifuge?.();
      }
    }

    this.keys.add(code);
  }

  handleKeyUp(e) {
    this.keys.delete(e.code);
  }

  /**
   * Returns -1 (anticlockwise), +1 (clockwise), or 0 (neutral).
   */
  getTorqueDirection() {
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft');
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight');
    if (left && !right) return -1;
    if (right && !left) return 1;
    return 0;
  }

  destroy() {
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('blur', this.boundBlur);
  }
}
