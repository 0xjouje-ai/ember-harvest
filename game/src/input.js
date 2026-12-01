// Ember Harvest — keyboard and mouse input. Arrows or A/D steer, the mouse steers
// by position, Enter starts, R restarts, P pauses, M mutes. Clicks are consumed
// one at a time so a click never double-fires a state change.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.mouseX = null; // canvas-space x, null until the mouse moves
    this.mouseActive = false;
    this.clickQueued = false;
    this.anyKeyQueued = false;

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        this.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
        this.anyKeyQueued = true;
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    });
    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scale = canvas.width / Math.max(1, rect.width);
      this.mouseX = (e.clientX - rect.left) * scale;
      this.mouseActive = true;
    });
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const scale = canvas.width / Math.max(1, rect.width);
      this.mouseX = (e.clientX - rect.left) * scale;
      this.mouseActive = true;
      this.clickQueued = true;
    });
    window.addEventListener('blur', () => this.keys.clear());
  }

  get left() {
    return this.keys.has('ArrowLeft') || this.keys.has('a');
  }

  get right() {
    return this.keys.has('ArrowRight') || this.keys.has('d');
  }

  pressed(...names) {
    return names.some((n) => this.keys.has(n));
  }

  consumeClick() {
    const c = this.clickQueued;
    this.clickQueued = false;
    return c;
  }

  consumeAnyKey() {
    const k = this.anyKeyQueued;
    this.anyKeyQueued = false;
    return k;
  }
}
