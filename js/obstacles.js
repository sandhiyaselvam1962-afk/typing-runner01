/**
 * Typing Runner - Obstacles, Words & Collision System
 */
export class Obstacle {
  constructor(config) {
    this.id = config.id;
    this.type = config.type || 'box';
    this.word = (config.word || 'RUN').toUpperCase();
    this.x = config.x;
    this.width = config.width || 52;
    this.height = config.height || 54;
    this.groundY = config.groundY;
    this.baseY = config.y !== undefined ? config.y : this.groundY - this.height;
    this.y = this.baseY;

    this.speed = config.speed || 220;
    this.pattern = config.pattern || 'static'; // static | bob | roll | fly | fall
    this.patternTime = Math.random() * Math.PI * 2;
    this.isSpecial = Boolean(config.isSpecial);

    this.cleared = false;
    this.collided = false;
    this.clearAnim = 0;
    this.removed = false;
    this.angle = 0;
  }

  getBounds() {
    return {
      x: this.x + 6,
      y: this.y + 6,
      width: Math.max(12, this.width - 12),
      height: Math.max(12, this.height - 8),
    };
  }

  update(dt) {
    this.patternTime += dt;

    if (this.cleared) {
      this.clearAnim += dt * 4;
      this.y -= 90 * dt;
      if (this.clearAnim >= 1) {
        this.removed = true;
      }
      return;
    }

    this.x -= this.speed * dt;

    if (this.pattern === 'roll') {
      this.angle -= dt * 7;
    } else if (this.pattern === 'bob') {
      this.y = this.baseY + Math.sin(this.patternTime * 4) * 18;
    } else if (this.pattern === 'fly') {
      this.y = this.baseY + Math.sin(this.patternTime * 5) * 24;
    } else if (this.pattern === 'fall') {
      this.y = Math.min(this.groundY - this.height, this.y + 55 * dt);
    }

    if (this.x + this.width < -120) {
      this.removed = true;
    }
  }

  triggerClear() {
    if (this.cleared) return;
    this.cleared = true;
    this.clearAnim = 0;
  }

  render(ctx, isActive, typingState) {
    ctx.save();
    if (this.cleared) {
      ctx.globalAlpha = Math.max(0, 1 - this.clearAnim);
      const scale = 1 + this.clearAnim * 0.45;
      ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
      ctx.scale(scale, scale);
      ctx.translate(-(this.x + this.width / 2), -(this.y + this.height / 2));
    }

    this.renderShape(ctx);

    if (!this.cleared) {
      this.renderWordBadge(ctx, isActive, typingState);
    }

    ctx.restore();
  }

  renderShape(ctx) {
    const { x, y, width: w, height: h } = this;
    const cx = x + w / 2;
    const cy = y + h / 2;

    switch (this.type) {
      case 'rock':
      case 'boulder':
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.angle);
        ctx.fillStyle = this.type === 'boulder' ? '#a16207' : '#64748b';
        ctx.beginPath();
        ctx.moveTo(-w * 0.45, h * 0.25);
        ctx.lineTo(-w * 0.35, -h * 0.3);
        ctx.lineTo(w * 0.05, -h * 0.48);
        ctx.lineTo(w * 0.42, -h * 0.18);
        ctx.lineTo(w * 0.46, h * 0.32);
        ctx.lineTo(-w * 0.1, h * 0.46);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
        break;

      case 'spike':
        ctx.fillStyle = '#dc2626';
        for (let i = 0; i < 3; i++) {
          const sx = x + (i * w) / 3;
          ctx.beginPath();
          ctx.moveTo(sx, y + h);
          ctx.lineTo(sx + w / 6, y);
          ctx.lineTo(sx + w / 3, y + h);
          ctx.closePath();
          ctx.fill();
        }
        break;

      case 'log':
      case 'branch':
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.angle);
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.4);
        ctx.fill();
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(w * 0.2, 0, h * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;

      case 'roadblock':
      case 'barrier':
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.roundRect(x, y + 6, w, h - 14, 6);
        ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x + 8, y + 6, 10, h - 14);
        ctx.fillRect(x + w - 18, y + 6, 10, h - 14);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(x + 6, y + h - 10, 6, 10);
        ctx.fillRect(x + w - 12, y + h - 10, 6, 10);
        break;

      case 'bird':
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.ellipse(cx, cy, w * 0.42, h * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        const wing = Math.sin(this.patternTime * 14) * 14;
        ctx.strokeStyle = '#fdf2f8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 8, cy);
        ctx.quadraticCurveTo(cx - 22, cy - wing - 10, cx - 34, cy - wing);
        ctx.moveTo(cx + 8, cy);
        ctx.quadraticCurveTo(cx + 22, cy - wing - 10, cx + 34, cy - wing);
        ctx.stroke();
        break;

      case 'laser':
      case 'drone':
        ctx.shadowColor = this.type === 'laser' ? '#ec4899' : '#38bdf8';
        ctx.shadowBlur = 16;
        ctx.fillStyle = this.type === 'laser' ? '#f43f5e' : '#0ea5e9';
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, this.type === 'drone' ? 18 : 6);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'boss':
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 24;
        ctx.fillStyle = '#7e22ce';
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 14);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(cx - 12, cy - 8, 7, 0, Math.PI * 2);
        ctx.arc(cx + 12, cy - 8, 7, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'box':
      default:
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 8);
        ctx.fill();
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 8, y + 8);
        ctx.lineTo(x + w - 8, y + h - 8);
        ctx.moveTo(x + w - 8, y + 8);
        ctx.lineTo(x + 8, y + h - 8);
        ctx.stroke();
        break;
    }
  }

  renderWordBadge(ctx, isActive, typingState) {
    const label = this.word;
    ctx.font = isActive ? '800 18px "Cascadia Code", Consolas, monospace' : '700 15px "Cascadia Code", Consolas, monospace';
    const textWidth = ctx.measureText(label).width;
    const padX = 14;
    const badgeW = textWidth + padX * 2;
    const badgeH = isActive ? 34 : 28;
    const bx = this.x + this.width / 2 - badgeW / 2;
    const by = this.y - badgeH - 12;

    ctx.fillStyle = isActive
      ? typingState && typingState.errorFlash
        ? 'rgba(220, 38, 38, 0.94)'
        : 'rgba(15, 23, 42, 0.94)'
      : 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath();
    ctx.roundRect(bx, by, badgeW, badgeH, 8);
    ctx.fill();

    ctx.strokeStyle = isActive ? (this.isSpecial ? '#fde047' : '#38bdf8') : 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = isActive ? 2.5 : 1.5;
    ctx.stroke();

    ctx.textBaseline = 'middle';
    const textY = by + badgeH / 2;

    if (isActive && typingState && typingState.typed) {
      const typedW = ctx.measureText(typingState.typed).width;
      ctx.fillStyle = '#4ade80';
      ctx.fillText(typingState.typed, bx + padX, textY);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(typingState.remaining, bx + padX + typedW, textY);
    } else {
      ctx.fillStyle = isActive ? '#f8fafc' : '#cbd5e1';
      ctx.fillText(label, bx + padX, textY);
    }
  }
}

export function rectsIntersect(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
