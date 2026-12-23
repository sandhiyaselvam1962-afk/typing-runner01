/**
 * Typing Runner - UI, HUD & Screen Navigation Manager
 */
import { LEVELS } from './levels.js';

export class UIManager {
  constructor() {
    this.screens = {
      menu: document.getElementById('screen-menu'),
      levels: document.getElementById('screen-levels'),
      howto: document.getElementById('screen-howto'),
      highscores: document.getElementById('screen-highscores'),
      settings: document.getElementById('screen-settings'),
      game: document.getElementById('screen-game'),
      pause: document.getElementById('screen-pause'),
      gameover: document.getElementById('screen-gameover'),
      levelcomplete: document.getElementById('screen-levelcomplete'),
      victory: document.getElementById('screen-victory'),
    };
    this.activeScreen = 'menu';
    this.bindNavigation();
  }

  bindNavigation() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-nav');
        if (target) this.showScreen(target);
      });
    });

    const btnLevels = document.getElementById('btn-levels');
    const btnHowto = document.getElementById('btn-howto');
    const btnHighscores = document.getElementById('btn-highscores');
    const btnSettings = document.getElementById('btn-settings');

    if (btnLevels) btnLevels.addEventListener('click', () => this.showScreen('levels'));
    if (btnHowto) btnHowto.addEventListener('click', () => this.showScreen('howto'));
    if (btnHighscores) btnHighscores.addEventListener('click', () => this.showScreen('highscores'));
    if (btnSettings) btnSettings.addEventListener('click', () => this.showScreen('settings'));
  }

  showScreen(name) {
    Object.entries(this.screens).forEach(([key, el]) => {
      if (!el) return;
      el.classList.toggle('screen-active', key === name);
    });
    this.activeScreen = name;
  }

  renderLevelsGrid(storage, onSelectLevel) {
    const grid = document.getElementById('levels-grid');
    if (!grid) return;
    grid.innerHTML = '';

    LEVELS.forEach((lvl) => {
      const unlocked = storage.isLevelUnlocked(lvl.id);
      const completed = storage.isLevelCompleted(lvl.id);
      const best = storage.getHighScore(lvl.id);
      const stars = storage.getStars(lvl.id);

      const card = document.createElement('article');
      card.className = `level-card${unlocked ? '' : ' locked'}`;
      card.innerHTML = `
        <div class="level-banner" style="background: ${lvl.theme.previewGradient}">
          <span class="level-badge">Level ${lvl.id}</span>
          <span class="level-badge">${unlocked ? (completed ? 'DONE' : lvl.difficulty) : '🔒 LOCKED'}</span>
        </div>
        <div class="level-body">
          <div class="level-name">${lvl.name}</div>
          <div class="level-meta">${lvl.subtitle} &bull; ${lvl.targetObstacles} obstacles</div>
          <div class="level-meta">Best: ${best}</div>
          <div class="level-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
          <button class="btn ${unlocked ? 'btn-primary' : 'btn-ghost'} btn-sm" type="button" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? (completed ? 'Replay' : 'Play') : 'Locked'}
          </button>
        </div>
      `;

      const playBtn = card.querySelector('button');
      if (unlocked && playBtn) {
        playBtn.addEventListener('click', () => onSelectLevel(lvl.id));
      }
      grid.appendChild(card);
    });
  }

  renderHighScores(storage) {
    const list = document.getElementById('highscores-list');
    if (!list) return;
    list.innerHTML = '';

    LEVELS.forEach((lvl) => {
      const row = document.createElement('div');
      row.className = 'highscore-row';
      row.innerHTML = `
        <div>
          <strong>Level ${lvl.id}: ${lvl.name}</strong>
          <div class="level-meta">${storage.isLevelCompleted(lvl.id) ? 'Completed' : 'Not completed'}</div>
        </div>
        <div class="hud-value">${storage.getHighScore(lvl.id)}</div>
      `;
      list.appendChild(row);
    });
  }

  updateHUD(data) {
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('hud-level', `${data.levelId}`);
    set('hud-score', `${data.score}`);
    set('hud-cleared', `${data.cleared}/${data.target}`);
    set('hud-combo', `${data.combo}x`);
    set('hud-accuracy', `${data.accuracy}%`);
    set('hud-wpm', `${data.wpm}`);
    set('hud-lives', '❤️'.repeat(Math.max(0, data.lives)));

    const bar = document.getElementById('hud-progress-bar');
    if (bar) bar.style.width = `${Math.round(data.progress * 100)}%`;

    const tutorial = document.getElementById('hud-tutorial');
    if (tutorial) {
      if (data.tutorial && data.cleared < 3) {
        tutorial.textContent = data.tutorial;
        tutorial.style.display = 'block';
      } else {
        tutorial.style.display = 'none';
      }
    }

    const panel = document.getElementById('hud-typing-panel');
    const wordEl = document.getElementById('hud-word');
    if (panel && wordEl && data.typing) {
      panel.classList.toggle('error', Boolean(data.typing.errorFlash));
      if (data.typing.word) {
        wordEl.innerHTML = `<span class="char-typed">${data.typing.typed}</span><span class="char-remaining">${data.typing.remaining}</span>`;
      } else {
        wordEl.innerHTML = '<span class="char-remaining">...</span>';
      }
    }
  }

  showGameOver(summary) {
    document.getElementById('go-score').textContent = summary.score;
    document.getElementById('go-cleared').textContent = summary.obstaclesCleared;
    document.getElementById('go-accuracy').textContent = `${summary.accuracy}%`;
    document.getElementById('go-wpm').textContent = summary.wpm;
    this.showScreen('gameover');
  }

  showLevelComplete(summary) {
    document.getElementById('lc-stars').textContent = '★'.repeat(summary.stars) + '☆'.repeat(3 - summary.stars);
    document.getElementById('lc-score').textContent = summary.score;
    document.getElementById('lc-accuracy').textContent = `${summary.accuracy}%`;
    document.getElementById('lc-wpm').textContent = summary.wpm;
    document.getElementById('lc-bonus').textContent = `+${summary.bonus}`;
    this.showScreen('levelcomplete');
  }

  showVictory(summary) {
    document.getElementById('vic-score').textContent = summary.score;
    document.getElementById('vic-accuracy').textContent = `${summary.accuracy}%`;
    document.getElementById('vic-wpm').textContent = summary.wpm;
    this.showScreen('victory');
  }
}
