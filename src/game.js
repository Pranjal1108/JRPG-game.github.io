import { INITIAL_HEROES, INITIAL_ENEMY } from './config.js';
import { Character } from './character.js';
import { TurnManager } from './turnManager.js';
import { UI } from './ui.js';
import { combatLog } from './combatLog.js';

// 1. Create singleton managers
const turnManager = new TurnManager();
const ui = new UI();

/**
 * Boots or restarts the combat game.
 * Recreates characters with baseline HP/MP, binds DOM references, and resets state.
 */
function bootGame() {
  // Re-instantiate characters to wipe out any previous state
  const heroes = INITIAL_HEROES.map(cfg => new Character(cfg, true));
  const enemy = new Character(INITIAL_ENEMY, false);

  // Initialize UI elements and turn manager bindings
  ui.init(turnManager);
  turnManager.init(heroes, enemy, ui);
}

// Provide UI with a back-reference to reboot the game on click
turnManager.gameBootstrapper = bootGame;

// Once document load finishes, run boot
document.addEventListener('DOMContentLoaded', () => {
  const logFeed = document.getElementById('log-feed');
  combatLog.init(logFeed);
  
  // Initial Boot
  bootGame();
});

// Fallback if DOMContentLoaded already fired (e.g. dynamic imports)
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  const logFeed = document.getElementById('log-feed');
  if (logFeed && !combatLog.logElement) {
    combatLog.init(logFeed);
    bootGame();
  }
}
