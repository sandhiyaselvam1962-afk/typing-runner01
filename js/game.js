/**
 * Typing Runner - HTML5 Canvas Game Engine
 */
export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.groundY = 0;

    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.scrollOffset = 0;

    this.state = 'menu'; // menu | playing | paused | gameover | levelcomplete | victory
    this.onUpdate = null;
    this.onRender = null;

    this.handleResize = this.resize.bind(this);
    window.addEventListener('resize', this.handleResize);
    this.resize();
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.groundY = Math.round(this.height * 0.74);
  }

  start() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now) => {
      const rawDt = (now - this.lastTime) / 1000;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      this.lastTime = now;
      this.elapsed += dt;

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  setState(newState) {
    this.state = newState;
  }

  update(dt) {
    if (this.state === 'menu') {
      this.scrollOffset += 90 * dt;
    }
    if (this.onUpdate) {
      this.onUpdate(dt);
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Default rich night-arcade sky gradient (overridden by active level theme)
    const sky = ctx.createLinearGradient(0, 0, 0, this.height);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.65, '#1e293b');
    sky.addColorStop(1, '#0b1120');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.height);

    // Ambient scrolling hills / skyline for menu preview
    this.renderParallaxHills(ctx, '#16243d', 0.25, 110, 0.004);
    this.renderParallaxHills(ctx, '#101a2e', 0.55, 65, 0.007);

    // Ground strip
    ctx.fillStyle = '#0c1322';
    ctx.fillRect(0, this.groundY, this.width, this.height - this.groundY);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.fillRect(0, this.groundY, this.width, 3);

    if (this.onRender) {
      this.onRender(ctx, this.width, this.height, this.groundY);
    }
  }

  renderParallaxHills(ctx, color, speedFactor, amplitude, freq) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, this.groundY);
    for (let x = 0; x <= this.width + 40; x += 40) {
      const y =
        this.groundY -
        amplitude * 0.6 -
        Math.sin((x + this.scrollOffset * speedFactor) * freq) * amplitude * 0.4 -
        Math.cos((x + this.scrollOffset * speedFactor) * freq * 0.5) * amplitude * 0.2;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(this.width, this.groundY);
    ctx.closePath();
    ctx.fill();
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this.handleResize);
  }
}
