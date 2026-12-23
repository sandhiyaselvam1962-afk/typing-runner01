/**
 * Typing Runner - Application Entry Point
 */
import { UIManager } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  const ui = new UIManager();
  ui.showScreen('menu');
});
