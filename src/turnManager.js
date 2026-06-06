import { ABILITIES } from './config.js';
import { executeAbility } from './ability.js';
import { getEnemyAction } from './ai.js';
import { combatLog } from './combatLog.js';

export class TurnManager {
  constructor() {
    this.heroes = [];
    this.enemy = null;
    this.round = 1;
    this.activeHero = null;
    this.selectedAbilityId = null;
    this.state = 'INIT'; // INIT, SELECTING_HERO, SELECTING_ABILITY, SELECTING_TARGET, EXECUTING_ACTION, ENEMY_TURN, GAME_OVER
    this.ui = null; // UI controller injected at runtime
  }

  /**
   * Initializes the turn manager.
   */
  init(heroes, enemy, ui) {
    this.heroes = heroes;
    this.enemy = enemy;
    this.ui = ui;
    this.round = 1;
    this.activeHero = null;
    this.selectedAbilityId = null;
    
    this.heroes.forEach(h => {
      h.resetRoundState();
      h.resetThreat();
      h.recentDamageDealt = 0;
    });
    this.enemy.resetRoundState();
    
    combatLog.clear();
    combatLog.log(`Round 1 begins. Select a hero to act.`, 'turn');
    
    this.setState('SELECTING_HERO');
  }

  /**
   * Sets the game state and updates the UI.
   * @param {string} newState 
   */
  setState(newState) {
    this.state = newState;
    if (this.ui) {
      this.ui.update();
    }
  }

  /**
   * Called when a player clicks on a hero card.
   * @param {Character} hero 
   */
  selectHero(hero) {
    if (this.state !== 'SELECTING_HERO') return;
    if (!hero.isAlive) {
      combatLog.log(`${hero.name} is fallen and cannot act.`, 'system');
      return;
    }
    if (hero.hasActed) {
      combatLog.log(`${hero.name} has already acted this round.`, 'system');
      return;
    }

    this.activeHero = hero;
    
    // Regenerate +5 MP at the start of their turn
    this.activeHero.startTurn();
    combatLog.log(`${hero.name} is ready (+5 MP regenerated).`, 'system');
    
    this.setState('SELECTING_ABILITY');
  }

  /**
   * Called when a player selects an ability for the active hero.
   * @param {string} abilityId 
   */
  selectAbility(abilityId) {
    if (this.state !== 'SELECTING_ABILITY' && this.state !== 'SELECTING_TARGET') return;
    
    const ability = ABILITIES[abilityId];
    if (this.activeHero.mp < ability.mpCost) {
      combatLog.log(`Not enough MP to cast ${ability.name}.`, 'system');
      return;
    }

    this.selectedAbilityId = abilityId;
    this.setState('SELECTING_TARGET');
  }

  /**
   * Cancels the active ability selection and returns to hero selection.
   */
  cancelActiveHero() {
    if (this.state !== 'SELECTING_ABILITY' && this.state !== 'SELECTING_TARGET') return;
    
    // Roll back the MP regeneration so it triggers again when they are re-selected
    // (To prevent infinite MP regen by clicking and canceling, we only regenerate MP
    // if the hero hasn't been selected yet this turn. Let's make it simple: 
    // we only regenerate MP if we select them, but if they cancel, we deduct 5 MP to prevent exploit.)
    this.activeHero.mp = Math.max(0, this.activeHero.mp - 5);
    
    this.activeHero = null;
    this.selectedAbilityId = null;
    this.setState('SELECTING_HERO');
  }

  /**
   * Executes an action on a selected target.
   * @param {Character} target 
   */
  async selectTarget(target) {
    if (this.state !== 'SELECTING_TARGET') return;

    const ability = ABILITIES[this.selectedAbilityId];
    
    // Targeting validations
    if (ability.type === 'heal' && !target.isHero) {
      combatLog.log(`Can only cast healing on allies.`, 'system');
      return;
    }
    if (ability.type === 'damage' && target.isHero) {
      combatLog.log(`Can only target enemies with damage.`, 'system');
      return;
    }
    if (!target.isAlive) {
      combatLog.log(`Cannot target dead units.`, 'system');
      return;
    }

    this.setState('EXECUTING_ACTION');

    const result = executeAbility(this.selectedAbilityId, this.activeHero, target, this.heroes, [this.enemy]);
    
    if (result.success) {
      this.activeHero.hasActed = true;
      this.logActionResult(result);
      
      // Trigger UI visual effects (shake, flash, floating numbers)
      await this.ui.animateActionResult(result);
      
      // Clear selection
      this.activeHero = null;
      this.selectedAbilityId = null;
      
      // Check win/loss
      if (this.checkBattleEnd()) return;

      // Check if there are other heroes who can act
      const livingHeroesLeft = this.heroes.some(h => h.isAlive && !h.hasActed);
      if (livingHeroesLeft) {
        this.setState('SELECTING_HERO');
      } else {
        // Automatically start enemy turn
        await this.runEnemyTurn();
      }
    } else {
      combatLog.log(`Failed to execute ability: ${result.error}`, 'system');
      this.setState('SELECTING_ABILITY');
    }
  }

  /**
   * Logic for executing the enemy boss's turn.
   */
  async runEnemyTurn() {
    this.setState('ENEMY_TURN');
    combatLog.log(`Enemy turn begins...`, 'turn');
    
    // Wait for dramatic effect
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (!this.enemy.isAlive) return;

    // Enemy starts turn -> regenerate +5 MP
    this.enemy.startTurn();

    // AI selects action
    const action = getEnemyAction(this.enemy, this.heroes);
    
    if (action.abilityId) {
      const result = executeAbility(action.abilityId, this.enemy, action.target, this.heroes, [this.enemy]);
      this.logActionResult(result);
      
      // Trigger animations
      await this.ui.animateActionResult(result);
      
      // Check win/loss
      if (this.checkBattleEnd()) return;
    } else {
      combatLog.log(`${this.enemy.name} passes their turn.`, 'system');
    }

    // Decay recent threat levels for heroes at the end of the round
    this.heroes.forEach(h => {
      h.decayThreat(0.8);
      // Reset recent damage tracker for AI priority calculations
      h.recentDamageDealt = Math.round((h.recentDamageDealt || 0) * 0.5);
    });

    // Start a new round
    this.round += 1;
    this.heroes.forEach(h => h.resetRoundState());
    
    await new Promise(resolve => setTimeout(resolve, 800));
    
    combatLog.log(`Round ${this.round} begins. Select a hero to act.`, 'turn');
    this.setState('SELECTING_HERO');
  }

  /**
   * Helper to format action details and print to combat log.
   */
  logActionResult(result) {
    const attackerName = result.attacker.name;
    const abilityName = result.abilityName;

    if (result.type === 'damage') {
      const effect = result.effects[0];
      const targetName = effect.target.name;
      const isDead = !effect.target.isAlive;
      
      combatLog.log(`${attackerName} used ${abilityName} on ${targetName} for ${effect.damageDealt} damage.`, 'damage');
      
      if (isDead) {
        combatLog.log(`${targetName} has been defeated!`, 'death');
      }
    } else if (result.type === 'heal') {
      const effect = result.effects[0];
      const targetName = effect.target.name;
      
      combatLog.log(`${attackerName} restored ${effect.healed} HP to ${targetName}.`, 'heal');
    } else if (result.type === 'aoe-damage') {
      combatLog.log(`${attackerName} cast ${abilityName}!`, 'damage');
      
      result.effects.forEach(effect => {
        const targetName = effect.target.name;
        const isDead = !effect.target.isAlive;
        
        combatLog.log(`└─ ${targetName} took ${effect.damageDealt} damage.`, 'damage');
        if (isDead) {
          combatLog.log(`${targetName} has been defeated!`, 'death');
        }
      });
    } else if (result.type === 'heal-aoe-damage') {
      const selfHeal = result.effects.find(e => e.target === result.attacker);
      combatLog.log(`${attackerName} cast ${abilityName}, siphoning life!`, 'heal');
      
      if (selfHeal) {
        combatLog.log(`└─ ${attackerName} healed for ${selfHeal.healed} HP.`, 'heal');
      }
      
      result.effects.forEach(effect => {
        if (effect.target !== result.attacker) {
          const targetName = effect.target.name;
          const isDead = !effect.target.isAlive;
          
          combatLog.log(`└─ ${targetName} took ${effect.damageDealt} damage.`, 'damage');
          if (isDead) {
            combatLog.log(`${targetName} has been defeated!`, 'death');
          }
        }
      });
    }
  }

  /**
   * Checks if victory or defeat has occurred.
   * @returns {boolean} true if battle ended, false otherwise
   */
  checkBattleEnd() {
    if (!this.enemy.isAlive) {
      combatLog.log(`VICTORY! All threats have been vanquished.`, 'system');
      this.setState('GAME_OVER');
      this.ui.showEndScreen(true);
      return true;
    }

    const allHeroesDead = this.heroes.every(h => !h.isAlive);
    if (allHeroesDead) {
      combatLog.log(`DEFEAT! Your party has been wiped out.`, 'death');
      this.setState('GAME_OVER');
      this.ui.showEndScreen(false);
      return true;
    }

    return false;
  }
}
