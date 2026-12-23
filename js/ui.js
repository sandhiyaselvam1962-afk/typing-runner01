/**
 * Typing Runner - UI & Screen Navigation Manager
 */
export class UIManager {
  constructor() {
    this.screens = {
      menu: document.getElementById('screen-menu'),
      levels: document.getElementById('screen-levels'),
      howto: document.getElementById('screen-howto'),
      highscores: document.getElementById('screen-highscores'),
      settings: document.getElementById('screen-settings'),
      game: document.getElementById('screen-game'),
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
}
