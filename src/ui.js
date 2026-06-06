import { ABILITIES } from './config.js';
import { combatLog } from './combatLog.js';

export class UI {
  constructor() {
    this.turnManager = null;
    this.wrapper = document.getElementById('game-wrapper');
    this.startScreen = document.getElementById('start-screen');
    this.battleScreen = document.getElementById('battle-screen');
    this.endScreen = document.getElementById('end-screen');
    
    this.heroesContainer = document.getElementById('heroes-container');
    this.enemyContainer = document.getElementById('enemy-container');
    
    this.actionTitle = document.getElementById('action-title');
    this.actionInstructions = document.getElementById('action-instructions');
    this.abilitiesContainer = document.getElementById('abilities-container');
    this.cancelButton = document.getElementById('btn-cancel-action');
    
    this.roundIndicator = document.getElementById('round-indicator');
    this.phaseIndicator = document.getElementById('phase-indicator');
    
    this.startBtn = document.getElementById('btn-start');
    this.restartBtn = document.getElementById('btn-restart');
    this.headerRestartBtn = document.getElementById('btn-header-restart');
  }

  /**
   * Binds the TurnManager and registers button triggers.
   */
  init(turnManager) {
    this.turnManager = turnManager;
    this.setupListeners();
  }

  setupListeners() {
    // Start game button
    this.startBtn.addEventListener('click', () => {
      this.startScreen.classList.remove('active');
      this.battleScreen.classList.add('active');
    });

    // Cancel active hero selection button
    this.cancelButton.addEventListener('click', () => {
      this.turnManager.cancelActiveHero();
    });

    // End-screen restart button
    this.restartBtn.addEventListener('click', () => {
      this.endScreen.classList.remove('active', 'victory', 'defeat');
      this.battleScreen.classList.add('active');
      this.startNewBattle();
    });

    // Header restart button
    this.headerRestartBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to restart the battle?')) {
        this.endScreen.classList.remove('active', 'victory', 'defeat');
        this.battleScreen.classList.add('active');
        this.startNewBattle();
      }
    });
  }

  startNewBattle() {
    if (this.turnManager && this.turnManager.gameBootstrapper) {
      this.turnManager.gameBootstrapper();
    }
  }

  /**
   * Redraws the entire HUD, character sprites on the field, and action panel.
   */
  update() {
    this.updateHUD();
    this.renderHeroes();
    this.renderEnemy();
    this.renderControls();
  }

  updateHUD() {
    if (!this.turnManager) return;
    this.roundIndicator.textContent = `Round ${this.turnManager.round}`;
    
    const state = this.turnManager.state;
    if (state === 'ENEMY_TURN') {
      this.phaseIndicator.textContent = 'Enemy Phase';
      this.phaseIndicator.style.color = 'var(--color-enemy)';
    } else if (state === 'GAME_OVER') {
      this.phaseIndicator.textContent = 'Combat Ended';
      this.phaseIndicator.style.color = '#94a3b8';
    } else {
      this.phaseIndicator.textContent = 'Hero Phase';
      this.phaseIndicator.style.color = '#fbbf24'; // Fun yellow hero color
    }
  }

  renderHeroes() {
    this.heroesContainer.innerHTML = '';
    
    this.turnManager.heroes.forEach(hero => {
      const card = document.createElement('div');
      card.id = `card-${hero.id}`;
      card.className = 'sprite-wrapper';
      
      // Determine selection/state classes
      if (!hero.isAlive) {
        card.classList.add('dead-sprite');
      } else {
        if (hero.hasActed) card.classList.add('acted');
        
        if (this.turnManager.state === 'SELECTING_HERO' && !hero.hasActed) {
          card.classList.add('hero-selectable');
        }
        if (this.turnManager.activeHero === hero) {
          card.classList.add('active-hero');
        }
        
        // Handle Targeting Highlights
        if (this.turnManager.state === 'SELECTING_TARGET') {
          const ability = ABILITIES[this.turnManager.selectedAbilityId];
          if (ability.type === 'heal') {
            card.classList.add('targetable', 'targetable-heal');
          }
        }
      }

      card.innerHTML = `
        <!-- Bouncing pointer cursor -->
        <div class="sprite-cursor">👇</div>
        
        <!-- Floating Game HUD (Nameplate) -->
        <div class="sprite-nameplate">
          <div class="nameplate-header">
            <span class="nameplate-name">${hero.name}</span>
            ${hero.isAlive ? `<span class="nameplate-badge">T: ${hero.accumulatedThreat}</span>` : ''}
          </div>
          <div class="nameplate-bar-container">
            <div class="nameplate-bar hp" style="width: ${hero.hpPercentage}%"></div>
          </div>
          <div class="nameplate-text">HP: ${hero.hp}/${hero.maxHp}</div>
          
          <div class="nameplate-bar-container">
            <div class="nameplate-bar mp" style="width: ${hero.mpPercentage}%"></div>
          </div>
          <div class="nameplate-text">MP: ${hero.mp}/${hero.maxMp}</div>
        </div>
        
        <!-- PNG Sprite Image -->
        <img class="sprite-image" src="${hero.sprite}" alt="${hero.name}">
        
        <!-- Shadow / Target circle -->
        <div class="sprite-shadow"></div>
      `;

      card.addEventListener('click', (e) => {
        if (!hero.isAlive) {
          e.stopPropagation();
          combatLog.log(`${hero.name} has fallen and cannot act or be targeted.`, 'system');
          return;
        }
        if (this.turnManager.state === 'SELECTING_HERO') {
          this.turnManager.selectHero(hero);
        } else if (this.turnManager.state === 'SELECTING_TARGET') {
          this.turnManager.selectTarget(hero);
        }
      });

      this.heroesContainer.appendChild(card);
    });
  }

  renderEnemy() {
    this.enemyContainer.innerHTML = '';
    const enemy = this.turnManager.enemy;
    
    const card = document.createElement('div');
    card.id = `card-${enemy.id}`;
    card.className = 'sprite-wrapper';

    if (!enemy.isAlive) {
      card.classList.add('dead-sprite');
    } else {
      // Handle Targeting Highlights
      if (this.turnManager.state === 'SELECTING_TARGET') {
        const ability = ABILITIES[this.turnManager.selectedAbilityId];
        if (ability.type !== 'heal') {
          card.classList.add('targetable');
        }
      }
    }

    card.innerHTML = `
      <!-- Bouncing target pointer cursor -->
      <div class="sprite-cursor">🎯</div>
      
      <!-- Floating Boss HUD -->
      <div class="sprite-nameplate">
        <div class="nameplate-header">
          <span class="nameplate-name">${enemy.name}</span>
        </div>
        <div class="nameplate-bar-container">
          <div class="nameplate-bar hp" style="width: ${enemy.hpPercentage}%"></div>
        </div>
        <div class="nameplate-text">HP: ${enemy.hp}/${enemy.maxHp}</div>
        
        <div class="nameplate-bar-container">
          <div class="nameplate-bar mp" style="width: ${enemy.mpPercentage}%"></div>
        </div>
        <div class="nameplate-text">MP: ${enemy.mp}/${enemy.maxMp}</div>
      </div>
      
      <!-- PNG Sprite Image -->
      <img class="sprite-image" src="${enemy.sprite}" alt="${enemy.name}">
      
      <!-- Shadow / Target circle -->
      <div class="sprite-shadow"></div>
    `;

    card.addEventListener('click', (e) => {
      if (!enemy.isAlive) {
        e.stopPropagation();
        combatLog.log(`${enemy.name} is already defeated!`, 'system');
        return;
      }
      if (this.turnManager.state === 'SELECTING_TARGET') {
        this.turnManager.selectTarget(enemy);
      }
    });

    this.enemyContainer.appendChild(card);
  }

  renderControls() {
    const state = this.turnManager.state;
    
    // Hide cancel button by default
    this.cancelButton.classList.add('hidden');
    
    if (state === 'SELECTING_HERO') {
      this.actionTitle.textContent = 'Choose Active Hero';
      this.actionInstructions.textContent = 'Click on a hero sprite standing on the field to start their turn!';
      this.actionInstructions.classList.remove('hidden');
      this.abilitiesContainer.classList.add('hidden');
      
    } else if (state === 'SELECTING_ABILITY' || state === 'SELECTING_TARGET') {
      const active = this.turnManager.activeHero;
      this.actionTitle.textContent = `${active.name}'s Move`;
      this.actionInstructions.classList.add('hidden');
      this.abilitiesContainer.classList.remove('hidden');
      this.cancelButton.classList.remove('hidden');
      
      this.renderAbilities(active);
      
    } else if (state === 'EXECUTING_ACTION') {
      this.actionTitle.textContent = 'Resolving Ability...';
      this.actionInstructions.textContent = 'Watch the action unfold on the field!';
      this.actionInstructions.classList.remove('hidden');
      this.abilitiesContainer.classList.add('hidden');
      
    } else if (state === 'ENEMY_TURN') {
      this.actionTitle.textContent = 'Malakor is Active';
      this.actionInstructions.textContent = 'The Dreadlord prepares his attack...';
      this.actionInstructions.classList.remove('hidden');
      this.abilitiesContainer.classList.add('hidden');
      
    } else if (state === 'GAME_OVER') {
      this.actionTitle.textContent = 'Battle Concluded';
      this.actionInstructions.textContent = 'Review the final combat log.';
      this.actionInstructions.classList.remove('hidden');
      this.abilitiesContainer.classList.add('hidden');
    }
  }

  renderAbilities(hero) {
    this.abilitiesContainer.innerHTML = '';
    
    hero.abilities.forEach(id => {
      const ability = ABILITIES[id];
      const btn = document.createElement('button');
      btn.className = 'ability-btn';
      
      const isSelected = this.turnManager.selectedAbilityId === id;
      if (isSelected) {
        btn.style.borderColor = '#fbbf24';
        btn.style.background = 'linear-gradient(to bottom, #2563eb, #1e40af)';
      }
      
      // Disabled if insufficient MP or executing action
      if (hero.mp < ability.mpCost || this.turnManager.state === 'EXECUTING_ACTION') {
        btn.disabled = true;
      }
      
      btn.innerHTML = `
        <div class="ability-header">
          <span class="ability-name">${ability.name}</span>
          <span class="ability-mp">${ability.mpCost > 0 ? `${ability.mpCost} MP` : '0 MP'}</span>
        </div>
        <div class="ability-desc" title="${ability.description}">${ability.description}</div>
      `;
      
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.turnManager.selectAbility(id);
      });
      
      this.abilitiesContainer.appendChild(btn);
    });
  }

  /**
   * Spawns a floating comic-style damage/heal label that rises and fades away.
   */
  spawnFloatingNumber(charId, text, type) {
    const card = document.getElementById(`card-${charId}`);
    if (!card) return;

    const wrapperRect = this.wrapper.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    // Center coordinates relative to the #game-wrapper
    const x = cardRect.left - wrapperRect.left + (cardRect.width / 2);
    // Add small randomized offset to stagger multiple numbers (e.g. AOE attacks)
    const staggerX = (Math.random() - 0.5) * 50;
    const staggerY = (Math.random() - 0.5) * 20;
    const y = cardRect.top - wrapperRect.top + (cardRect.height / 2) + staggerY - 10;

    const floatDiv = document.createElement('div');
    floatDiv.className = `floating-number floating-${type}`;
    floatDiv.textContent = text;
    floatDiv.style.left = `${x + staggerX}px`;
    floatDiv.style.top = `${y}px`;

    this.wrapper.appendChild(floatDiv);

    // Garbage collection after animation runs
    setTimeout(() => {
      floatDiv.remove();
    }, 1200);
  }

  /**
   * Resolves visual lunge, shake, and flash animations and returns a promise.
   */
  animateActionResult(result) {
    return new Promise(resolve => {
      const attacker = result.attacker;
      const attackerWrapper = document.getElementById(`card-${attacker.id}`);
      
      // 1. Play Physical Lunge Dash
      if (attackerWrapper) {
        if (attacker.isHero) {
          attackerWrapper.classList.add('anim-attack-dash-right');
          setTimeout(() => attackerWrapper.classList.remove('anim-attack-dash-right'), 600);
        } else {
          attackerWrapper.classList.add('anim-attack-dash-left');
          setTimeout(() => attackerWrapper.classList.remove('anim-attack-dash-left'), 600);
        }
      }

      // 2. Resolve Impacts (shakes, flashes, and numbers) after lunge delay (250ms)
      setTimeout(() => {
        const carriesDamage = result.effects.some(e => e.damageDealt > 0);
        if (carriesDamage) {
          // screenshake
          this.wrapper.classList.add('shake');
          setTimeout(() => this.wrapper.classList.remove('shake'), 350);
        }

        result.effects.forEach(effect => {
          const char = effect.target;
          const targetWrapper = document.getElementById(`card-${char.id}`);
          if (!targetWrapper) return;

          if (effect.damageDealt > 0) {
            // Shake and Red Flash
            targetWrapper.classList.add('anim-hit-shake', 'anim-hit-flash');
            setTimeout(() => targetWrapper.classList.remove('anim-hit-shake', 'anim-hit-flash'), 450);
            
            // Spawn float
            this.spawnFloatingNumber(char.id, `-${effect.damageDealt}`, 'damage');
            
            if (!char.isAlive) {
              setTimeout(() => {
                this.spawnFloatingNumber(char.id, 'DEFEATED', 'status');
              }, 300);
            }
          } else if (effect.healed > 0) {
            // Green Flash
            targetWrapper.classList.add('anim-heal-flash');
            setTimeout(() => targetWrapper.classList.remove('anim-heal-flash'), 450);
            
            // Spawn float
            this.spawnFloatingNumber(char.id, `+${effect.healed}`, 'heal');
          }
        });

        // Force UI bars to redraw with new values
        this.update();
      }, 250);

      // Complete execution resolution lock (give players time to watch animations)
      setTimeout(resolve, 1100);
    });
  }

  /**
   * Opens the End-game victory/defeat overlay.
   */
  showEndScreen(isVictory) {
    this.battleScreen.classList.remove('active');
    this.endScreen.classList.add('active');
    
    const rounds = this.turnManager.round;
    const roundsText = document.getElementById('end-rounds-text');
    roundsText.textContent = `Completed in ${rounds} ${rounds === 1 ? 'round' : 'rounds'}.`;

    if (isVictory) {
      this.endScreen.classList.add('victory');
      document.getElementById('end-title').textContent = 'VICTORY';
      document.getElementById('end-subtitle').textContent = 'Malakor the Dreadlord has been vanquished!';
    } else {
      this.endScreen.classList.add('defeat');
      document.getElementById('end-title').textContent = 'DEFEAT';
      document.getElementById('end-subtitle').textContent = 'Your party has fallen. Darkness prevails...';
    }
  }
}
