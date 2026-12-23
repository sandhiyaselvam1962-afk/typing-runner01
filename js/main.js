/**
 * Typing Runner - Application Entry Point
 */
import { UIManager } from './ui.js';
import { GameEngine } from './game.js';

document.addEventListener('DOMContentLoaded', () => {
  const ui = new UIManager();
  const canvas = document.getElementById('game-canvas');
  const engine = new GameEngine(canvas);
  engine.start();
  ui.showScreen('menu');

  const btnPlay = document.getElementById('btn-play');
  if (btnPlay) {
    btnPlay.addEventListener('click', () => {
      engine.setState('playing');
      ui.showScreen('game');
    });
  }
});
