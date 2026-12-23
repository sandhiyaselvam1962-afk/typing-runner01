/**
 * Typing Runner - Animated Player Character
 */
export class Player {
  constructor(groundY) {
    this.width = 44;
    this.height = 68;
    this.x = 140;
    this.groundY = groundY;
    this.y = groundY - this.height;

    this.vy = 0;
    this.gravity = 1900;
    this.jumpForce = -680;
    this.isGrounded = true;

    this.animTime = 0;
    this.state = 'running'; // running | jumping | hit | success
    this.stateTimer = 0;
    this.invulnerableTimer = 0;
    this.accentColor = '#38bdf8';
  }

  reset(groundY, width) {
    this.groundY = groundY;
    this.x = Math.max(70, Math.min(180, width * 0.16));
    this.y = groundY - this.height;
    this.vy = 0;
    this.isGrounded = true;
    this.state = 'running';
    this.stateTimer = 0;
    this.invulnerableTimer = 0;
  }

  setGroundY(groundY) {
    const delta = groundY - this.groundY;
    this.groundY = groundY;
    if (this.isGrounded) {
      this.y = groundY - this.height;
    } else {
      this.y += delta;
    }
  }

  jump() {
    if (!this.isGrounded) return false;
    this.vy = this.jumpForce;
    this.isGrounded = false;
    this.state = 'jumping';
    return true;
  }

  triggerHit() {
    this.state = 'hit';
    this.stateTimer = 0.45;
    this.invulnerableTimer = 1.6;
    this.vy = Math.min(this.vy, -240);
    this.isGrounded = false;
  }

  triggerSuccess() {
    if (this.isGrounded) {
      this.state = 'success';
      this.stateTimer = 0.3;
    }
  }

  isInvulnerable() {
    return this.invulnerableTimer > 0;
  }

  getBounds() {
    return {
      x: this.x + 8,
      y: this.y + 8,
      width: this.width - 16,
      height: this.height - 10,
    };
  }

  update(dt, speedMultiplier = 1) {
    this.animTime += dt * (8 + speedMultiplier * 3);

    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    }

    if (this.stateTimer > 0) {
      this.stateTimer = Math.max(0, this.stateTimer - dt);
      if (this.stateTimer === 0 && this.isGrounded) {
        this.state = 'running';
      }
    }

    // Apply gravity
    this.vy += this.gravity * dt;
    this.y += this.vy * dt;

    if (this.y >= this.groundY - this.height) {
      this.y = this.groundY - this.height;
      this.vy = 0;
      if (!this.isGrounded) {
        this.isGrounded = true;
        if (this.state === 'jumping') this.state = 'running';
      }
    }
  }

  render(ctx) {
    // Invulnerability flicker
    if (this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer * 16) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const cx = this.x + this.width / 2;
    const baseY = this.y + this.height;
    const runSwing = this.isGrounded ? Math.sin(this.animTime) : 0.7;
    const bob = this.isGrounded ? Math.abs(Math.cos(this.animTime)) * 4 : 0;

    ctx.save();
    ctx.translate(cx, baseY - bob);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, bob + 2, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Success glow aura
    if (this.state === 'success') {
      ctx.fillStyle = 'rgba(34, 197, 94, 0.25)';
      ctx.beginPath();
      ctx.arc(0, -34, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Flowing scarf
    ctx.strokeStyle = this.state === 'hit' ? '#ef4444' : this.accentColor;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -46);
    ctx.quadraticCurveTo(-20, -44 + Math.sin(this.animTime * 1.4) * 6, -34, -38 + Math.cos(this.animTime) * 5);
    ctx.stroke();

    // Legs
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-2, -24);
    ctx.lineTo(-2 + runSwing * 14, -4);
    ctx.stroke();

    ctx.strokeStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(2, -24);
    ctx.lineTo(2 - runSwing * 14, -4);
    ctx.stroke();

    // Torso
    ctx.fillStyle = this.state === 'hit' ? '#ef4444' : '#0ea5e9';
    ctx.beginPath();
    ctx.roundRect(-12, -48, 24, 28, 8);
    ctx.fill();

    // Arms
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(2, -42);
    ctx.lineTo(2 - runSwing * 13, -28);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(2, -59, 12, 0, Math.PI * 2);
    ctx.fill();

    // Headband / visor
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-10, -64, 24, 5);
    ctx.fillStyle = this.accentColor;
    ctx.fillRect(2, -62, 10, 4);

    // Eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(7, -57, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
