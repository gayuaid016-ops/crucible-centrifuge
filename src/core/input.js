import { shortestAngleDiff } from './physics.js';

/**
 * Handles keyboard and mouse/pointer rotation controls for G1531: Crucible Centrifuge.
 */
export class InputController {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.keys = new Set();

    this.dragging = false;
    this.dragPointerId = null;
    this.dragCentrifugeIndex = 0;
    this.lastPointerAngle = 0;
    this.lastMoveTime = 0;

    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundKeyUp = (e) => this.handleKeyUp(e);
    this.boundBlur = () => this.keys.clear();

    this.boundPointerDown = (e) => this.handlePointerDown(e);
    this.boundPointerMove = (e) => this.handlePointerMove(e);
    this.boundPointerUp = (e) => this.handlePointerUp(e);

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('blur', this.boundBlur);

    this.canvas.addEventListener('pointerdown', this.boundPointerDown);
    window.addEventListener('pointermove', this.boundPointerMove);
    window.addEventListener('pointerup', this.boundPointerUp);
    window.addEventListener('pointercancel', this.boundPointerUp);
  }

  handlePointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!this.callbacks.canInteract?.()) return;

    const pt = this.callbacks.clientToLogical?.(e.clientX, e.clientY);
    if (!pt) return;

    const hit = this.callbacks.findCentrifugeAt?.(pt.x, pt.y);
    if (!hit) return;

    this.dragging = true;
    this.dragPointerId = e.pointerId;
    this.dragCentrifugeIndex = hit.index;
    this.lastPointerAngle = Math.atan2(pt.y - hit.centrifuge.y, pt.x - hit.centrifuge.x);
    this.lastMoveTime = performance.now();
    this.callbacks.onSelectCentrifuge?.(hit.index);
  }

  handlePointerMove(e) {
    if (!this.dragging || e.pointerId !== this.dragPointerId) return;
    if (!this.callbacks.canInteract?.()) {
      this.dragging = false;
      return;
    }

    const pt = this.callbacks.clientToLogical?.(e.clientX, e.clientY);
    const centrifuge = this.callbacks.getCentrifugeByIndex?.(this.dragCentrifugeIndex);
    if (!pt || !centrifuge) return;

    const now = performance.now();
    const dt = Math.max(0.008, (now - this.lastMoveTime) / 1000);
    this.lastMoveTime = now;

    const nextAngle = Math.atan2(pt.y - centrifuge.y, pt.x - centrifuge.x);
    const deltaAngle = shortestAngleDiff(this.lastPointerAngle, nextAngle);
    this.lastPointerAngle = nextAngle;

    if (Math.abs(deltaAngle) > 0.0001) {
      this.callbacks.onDragRotate?.(this.dragCentrifugeIndex, deltaAngle, dt);
    }
  }

  handlePointerUp(e) {
    if (this.dragging && e.pointerId === this.dragPointerId) {
      this.dragging = false;
      this.dragPointerId = null;
    }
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
      } else if (code === 'Digit3') {
        this.callbacks.onSelectCentrifuge?.(2);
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
    this.canvas.removeEventListener('pointerdown', this.boundPointerDown);
    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);
    window.removeEventListener('pointercancel', this.boundPointerUp);
  }
}
