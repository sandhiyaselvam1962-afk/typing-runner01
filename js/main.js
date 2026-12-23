/**
 * Typing Runner - Application Bootstrap & Controller Integration
 */
import { UIManager } from './ui.js';
import { GameEngine } from './game.js';
import { StorageManager } from './storage.js';
import { AudioManager } from './audio.js';

document.addEventListener('DOMContentLoaded', () => {
  const ui = new UIManager();
  const storage = new StorageManager();
  const audio = new AudioManager();

  // Apply saved audio preferences
  const savedSettings = storage.getSettings();
  audio.setSfxEnabled(savedSettings.sfx);
  audio.setMusicEnabled(savedSettings.music);

  const toggleSfx = document.getElementById('toggle-sfx');
  const toggleMusic = document.getElementById('toggle-music');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');

  const syncSoundUI = () => {
    const s = storage.getSettings();
    if (toggleSfx) toggleSfx.checked = s.sfx;
    if (toggleMusic) toggleMusic.checked = s.music;
    if (btnSoundToggle) {
      const anyOn = s.sfx || s.music;
      btnSoundToggle.textContent = anyOn ? 'Sound: ON' : 'Sound: OFF';
      btnSoundToggle.setAttribute('aria-pressed', String(anyOn));
    }
  };
  syncSoundUI();

  const canvas = document.getElementById('game-canvas');
  let activeLevelId = 1;

  const engine = new GameEngine(canvas, {
    onHUDUpdate: (hud) => ui.updateHUD(hud),
    onTypeCorrect: () => audio.playTypeCorrect(),
    onTypeIncorrect: () => audio.playTypeIncorrect(),
    onWordComplete: (isSpecial) => audio.playWordComplete(isSpecial),
    onJump: () => audio.playJump(),
    onCollision: () => audio.playCollision(),
    onPauseChange: (paused) => ui.showScreen(paused ? 'pause' : 'game'),
    onGameOver: (summary) => {
      audio.playGameOver();
      ui.showGameOver(summary);
    },
    onLevelComplete: (summary) => {
      audio.playLevelComplete();
      storage.recordLevelComplete(summary.levelId, summary.score, summary.stars);
      ui.showLevelComplete(summary);
    },
    onVictory: (summary) => {
      audio.playVictory();
      storage.recordLevelComplete(summary.levelId, summary.score, summary.stars);
      ui.showVictory(summary);
    },
    onRestart: () => {
      ui.showScreen('game');
    },
  });

  const launchLevel = (levelId) => {
    activeLevelId = levelId;
    audio.unlock();
    if (storage.getSettings().music) audio.startMusic();
    ui.showScreen('game');
    engine.startLevel(levelId);
  };

  // Menu buttons
  document.getElementById('btn-play')?.addEventListener('click', () => {
    launchLevel(storage.data.unlockedLevel || 1);
  });

  document.getElementById('btn-levels')?.addEventListener('click', () => {
    ui.renderLevelsGrid(storage, launchLevel);
    ui.showScreen('levels');
  });

  document.getElementById('btn-highscores')?.addEventListener('click', () => {
    ui.renderHighScores(storage);
    ui.showScreen('highscores');
  });

  // Pause & Result buttons
  document.getElementById('btn-pause')?.addEventListener('click', () => engine.togglePause());
  document.getElementById('btn-resume')?.addEventListener('click', () => engine.togglePause());
  document.getElementById('btn-pause-restart')?.addEventListener('click', () => launchLevel(activeLevelId));
  document.getElementById('btn-pause-menu')?.addEventListener('click', () => {
    engine.setState('menu');
    ui.showScreen('menu');
  });

  document.getElementById('btn-retry')?.addEventListener('click', () => launchLevel(activeLevelId));
  document.getElementById('btn-go-menu')?.addEventListener('click', () => {
    engine.setState('menu');
    ui.showScreen('menu');
  });

  document.getElementById('btn-next-level')?.addEventListener('click', () => {
    const next = Math.min(6, activeLevelId + 1);
    launchLevel(next);
  });
  document.getElementById('btn-lc-replay')?.addEventListener('click', () => launchLevel(activeLevelId));
  document.getElementById('btn-lc-menu')?.addEventListener('click', () => {
    engine.setState('menu');
    ui.showScreen('menu');
  });

  document.getElementById('btn-vic-levels')?.addEventListener('click', () => {
    engine.setState('menu');
    ui.renderLevelsGrid(storage, launchLevel);
    ui.showScreen('levels');
  });
  document.getElementById('btn-vic-menu')?.addEventListener('click', () => {
    engine.setState('menu');
    ui.showScreen('menu');
  });

  // Settings & Audio controls
  toggleSfx?.addEventListener('change', (e) => {
    storage.setSetting('sfx', e.target.checked);
    audio.setSfxEnabled(e.target.checked);
    syncSoundUI();
  });

  toggleMusic?.addEventListener('change', (e) => {
    storage.setSetting('music', e.target.checked);
    audio.setMusicEnabled(e.target.checked);
    syncSoundUI();
  });

  btnSoundToggle?.addEventListener('click', () => {
    const s = storage.getSettings();
    const next = !(s.sfx || s.music);
    storage.setSetting('sfx', next);
    storage.setSetting('music', next);
    audio.setSfxEnabled(next);
    audio.setMusicEnabled(next);
    syncSoundUI();
  });

  document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
    storage.resetAll();
    syncSoundUI();
    ui.renderLevelsGrid(storage, launchLevel);
    ui.renderHighScores(storage);
  });

  // Mobile typing input support
  const typingPanel = document.getElementById('hud-typing-panel');
  const mobileInput = document.getElementById('mobile-type-input');
  typingPanel?.addEventListener('click', () => {
    if (mobileInput) mobileInput.focus();
  });
  mobileInput?.addEventListener('input', (e) => {
    const val = e.target.value;
    if (val) {
      const ch = val[val.length - 1];
      if (/^[a-zA-Z]$/.test(ch)) {
        engine.handleTypedChar(ch);
      }
      e.target.value = '';
    }
  });

  // Start render loop
  engine.start();
  ui.showScreen('menu');
});
