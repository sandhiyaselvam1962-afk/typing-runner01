/**
 * Typing Runner - HTML5 Canvas Game Engine & Gameplay Controller
 */
import { Player } from './player.js';
import { Obstacle, rectsIntersect } from './obstacles.js';
import { TypingEngine } from './typing.js';
import { ScoringSystem } from './scoring.js';
import { getLevelById } from './levels.js';

export class GameEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.groundY = 0;

    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.scrollOffset = 0;

    this.state = 'menu'; // menu | playing | paused | gameover | levelcomplete | victory
    this.level = getLevelById(1);
    this.maxLives = 3;
    this.lives = 3;

    this.player = new Player(this.groundY);
    this.typing = new TypingEngine();
    this.scoring = new ScoringSystem();

    this.obstacles = [];
    this.particles = [];
    this.nextObstacleId = 1;
    this.spawnTimer = 1.0;
    this.obstaclesSpawned = 0;
    this.obstaclesCleared = 0;
    this.bossSpawned = false;
    this.lastWord = '';
    this.hudSyncTimer = 0;

    this.handleResize = this.resize.bind(this);
    this.handleKeyDown = this.onKeyDown.bind(this);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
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
    if (this.player) {
      this.player.setGroundY(this.groundY);
    }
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

  startLevel(levelId) {
    this.level = getLevelById(levelId);
    this.lives = this.maxLives;
    this.obstacles = [];
    this.particles = [];
    this.obstaclesSpawned = 0;
    this.obstaclesCleared = 0;
    this.bossSpawned = false;
    this.spawnTimer = 0.9;
    this.lastWord = '';
    this.scrollOffset = 0;

    this.scoring.reset();
    this.typing.clearTarget();
    this.player.reset(this.groundY, this.width);
    this.player.accentColor = this.level.theme.accent;

    this.state = 'playing';
    this.emitHUD();
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      if (this.callbacks.onPauseChange) this.callbacks.onPauseChange(true);
    } else if (this.state === 'paused') {
      this.state = 'playing';
      if (this.callbacks.onPauseChange) this.callbacks.onPauseChange(false);
    }
  }

  onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const key = e.key;
    if (this.state === 'playing') {
      if (key === ' ' || key === 'ArrowUp') {
        e.preventDefault();
        if (this.player.jump() && this.callbacks.onJump) this.callbacks.onJump();
        return;
      }
      if (key === 'Escape' || key === 'p' || key === 'P') {
        e.preventDefault();
        this.togglePause();
        return;
      }
      if (/^[a-zA-Z]$/.test(key)) {
        e.preventDefault();
        this.handleTypedChar(key);
      }
    } else if (this.state === 'paused') {
      if (key === 'Escape' || key === 'p' || key === 'P') {
        e.preventDefault();
        this.togglePause();
      }
    } else if (this.state === 'gameover') {
      if (key === 'r' || key === 'R' || key === 'Enter') {
        e.preventDefault();
        this.startLevel(this.level.id);
        if (this.callbacks.onRestart) this.callbacks.onRestart();
      }
    }
  }

  handleTypedChar(ch) {
    if (this.state !== 'playing') return;
    const active = this.getActiveObstacle();
    if (!active) return;

    this.typing.setTarget(active.word);
    const result = this.typing.processKey(ch);

    if (result.status === 'correct') {
      this.scoring.recordChar(true);
      if (this.callbacks.onTypeCorrect) this.callbacks.onTypeCorrect();
    } else if (result.status === 'incorrect') {
      this.scoring.recordChar(false);
      if (this.callbacks.onTypeIncorrect) this.callbacks.onTypeIncorrect();
    } else if (result.status === 'complete') {
      this.scoring.recordChar(true);
      this.scoring.recordWordComplete(result.perfect, active.isSpecial);
      active.triggerClear();
      this.obstaclesCleared += 1;
      this.player.triggerSuccess();
      this.spawnBurst(active.x + active.width / 2, active.y + active.height / 2, active.isSpecial ? '#fde047' : '#4ade80', 18);
      if (this.callbacks.onWordComplete) this.callbacks.onWordComplete(active.isSpecial);

      this.syncActiveTarget();
      this.checkLevelCompletion();
    }

    this.emitHUD();
  }

  getActiveObstacle() {
    let closest = null;
    for (const obs of this.obstacles) {
      if (obs.cleared || obs.removed) continue;
      if (obs.x + obs.width < this.player.x - 10) continue;
      if (!closest || obs.x < closest.x) {
        closest = obs;
      }
    }
    return closest;
  }

  syncActiveTarget() {
    const active = this.getActiveObstacle();
    if (active) {
      this.typing.setTarget(active.word);
    } else {
      this.typing.clearTarget();
    }
  }

  pickWord() {
    const words = this.level.words;
    let choice = words[Math.floor(Math.random() * words.length)];
    if (words.length > 1 && choice === this.lastWord) {
      choice = words[(words.indexOf(choice) + 1) % words.length];
    }
    this.lastWord = choice;
    return choice;
  }

  spawnObstacle(isBoss = false) {
    if (isBoss) {
      const obs = new Obstacle({
        id: this.nextObstacleId++,
        type: 'boss',
        word: this.level.bossWord || 'CHAMPIONSHIP',
        x: this.width + 60,
        width: 96,
        height: 92,
        groundY: this.groundY,
        speed: this.level.speed * 0.72,
        pattern: 'bob',
        isSpecial: true,
      });
      this.obstacles.push(obs);
      this.obstaclesSpawned += 1;
      return;
    }

    const types = this.level.obstacleTypes;
    const spec = types[Math.floor(Math.random() * types.length)];
    const yOffset = spec.yOffset || 0;
    const obs = new Obstacle({
      id: this.nextObstacleId++,
      type: spec.type,
      word: this.pickWord(),
      x: this.width + 60,
      width: spec.width,
      height: spec.height,
      groundY: this.groundY,
      y: this.groundY - spec.height + yOffset,
      speed: this.level.speed,
      pattern: spec.pattern,
    });
    this.obstacles.push(obs);
    this.obstaclesSpawned += 1;
  }

  spawnBurst(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 90 + Math.random() * 210;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60,
        size: 3 + Math.random() * 5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  checkLevelCompletion() {
    if (this.obstaclesCleared < this.level.targetObstacles) return;

    if (this.level.hasBossFinale && !this.bossSpawned) {
      this.bossSpawned = true;
      this.spawnObstacle(true);
      return;
    }

    if (this.level.hasBossFinale && this.obstaclesCleared < this.level.targetObstacles + 1) {
      return;
    }

    const bonus = this.scoring.recordLevelComplete(this.lives, this.maxLives);
    const stars = this.scoring.getStars(this.lives, this.maxLives);
    const summary = {
      ...this.scoring.getSnapshot(),
      levelId: this.level.id,
      levelName: this.level.name,
      lives: this.lives,
      bonus,
      stars,
    };

    if (this.level.id === 6) {
      this.state = 'victory';
      if (this.callbacks.onVictory) this.callbacks.onVictory(summary);
    } else {
      this.state = 'levelcomplete';
      if (this.callbacks.onLevelComplete) this.callbacks.onLevelComplete(summary);
    }
  }

  update(dt) {
    if (this.state === 'menu') {
      this.scrollOffset += 90 * dt;
      return;
    }

    if (this.state !== 'playing') {
      this.updateParticles(dt);
      return;
    }

    this.scrollOffset += this.level.speed * dt;
    this.scoring.tick(dt);
    this.typing.update(dt);
    this.player.update(dt, this.level.speed / 200);

    // Spawn logic
    const totalToSpawn = this.level.targetObstacles;
    if (this.obstaclesSpawned < totalToSpawn) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnObstacle(false);
        const progress = this.obstaclesSpawned / totalToSpawn;
        const interval =
          this.level.spawnInterval -
          progress * (this.level.spawnInterval - this.level.minSpawnInterval);
        this.spawnTimer = interval;
      }
    }

    // Update obstacles and collision checks
    const playerBounds = this.player.getBounds();
    for (const obs of this.obstacles) {
      obs.update(dt);

      if (!obs.cleared && !obs.collided && rectsIntersect(playerBounds, obs.getBounds())) {
        if (!this.player.isInvulnerable()) {
          obs.collided = true;
          obs.triggerClear();
          this.lives -= 1;
          this.scoring.combo = 0;
          this.player.triggerHit();
          this.spawnBurst(this.player.x + 22, this.player.y + 34, '#ef4444', 20);
          if (this.callbacks.onCollision) this.callbacks.onCollision();

          if (this.lives <= 0) {
            this.state = 'gameover';
            const summary = {
              ...this.scoring.getSnapshot(),
              levelId: this.level.id,
              levelName: this.level.name,
              obstaclesCleared: this.obstaclesCleared,
            };
            if (this.callbacks.onGameOver) this.callbacks.onGameOver(summary);
            return;
          }
          this.emitHUD();
        }
      }
    }

    this.obstacles = this.obstacles.filter((o) => !o.removed);
    this.syncActiveTarget();
    this.updateParticles(dt);

    // Throttled HUD sync
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.15) {
      this.hudSyncTimer = 0;
      this.emitHUD();
    }
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  emitHUD() {
    if (!this.callbacks.onHUDUpdate) return;
    const total = this.level.targetObstacles + (this.level.hasBossFinale ? 1 : 0);
    this.callbacks.onHUDUpdate({
      ...this.scoring.getSnapshot(),
      levelId: this.level.id,
      levelName: this.level.name,
      lives: this.lives,
      maxLives: this.maxLives,
      cleared: this.obstaclesCleared,
      target: total,
      progress: Math.min(1, this.obstaclesCleared / Math.max(1, total)),
      typing: this.typing.getDisplayState(),
      tutorial: this.level.tutorial || '',
    });
  }

  render() {
    const ctx = this.ctx;
    const theme = this.state === 'menu'
      ? {
          skyTop: '#0f172a',
          skyBottom: '#1e293b',
          hillFar: '#16243d',
          hillNear: '#101a2e',
          ground: '#0c1322',
          groundLine: '#38bdf8',
        }
      : this.level.theme;

    ctx.clearRect(0, 0, this.width, this.height);

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, this.height);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.height);

    // Parallax hills
    this.renderParallaxHills(ctx, theme.hillFar, 0.25, 115, 0.0038);
    this.renderParallaxHills(ctx, theme.hillNear, 0.55, 68, 0.0068);

    // Ground
    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, this.groundY, this.width, this.height - this.groundY);
    ctx.fillStyle = theme.groundLine;
    ctx.fillRect(0, this.groundY, this.width, 4);

    if (this.state !== 'menu') {
      // Render player & obstacles
      const active = this.getActiveObstacle();
      const typingState = this.typing.getDisplayState();
      for (const obs of this.obstacles) {
        obs.render(ctx, active && obs.id === active.id, typingState);
      }
      this.player.render(ctx);

      // Desert sandstorm ambient overlay
      if (this.level.hasSandstorm) {
        ctx.fillStyle = `rgba(251, 191, 36, ${0.12 + Math.sin(this.elapsed * 2) * 0.06})`;
        ctx.fillRect(0, 0, this.width, this.height);
      }
    }

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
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
    window.removeEventListener('keydown', this.handleKeyDown);
  }
}
