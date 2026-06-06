export class Character {
  constructor(config, isHero = true) {
    this.id = config.id;
    this.name = config.name;
    this.role = config.role;
    this.maxHp = config.maxHp;
    this.hp = config.hp;
    this.maxMp = config.maxMp;
    this.mp = config.mp;
    this.attack = config.attack;
    this.defense = config.defense;
    this.speed = config.speed;
    this.baseThreat = config.threat || 0;
    this.accumulatedThreat = this.baseThreat;
    this.abilities = [...config.abilities];
    this.isHero = isHero;
    this.sprite = config.sprite;
    
    // Track if this character has acted this round
    this.hasActed = false;
    
    // For future expansions: status effects, buffs, debuffs, equipment
    this.statusEffects = [];
  }

  get isAlive() {
    return typeof this.hp === 'number' && this.hp > 0 && !isNaN(this.hp);
  }

  get hpPercentage() {
    return Math.max(0, Math.min(100, (this.hp / this.maxHp) * 100));
  }

  get mpPercentage() {
    return Math.max(0, Math.min(100, (this.mp / this.maxMp) * 100));
  }

  /**
   * Applies damage to the character, incorporating defense reduction.
   * @param {number} rawDamage 
   * @returns {number} Actual damage dealt
   */
  takeDamage(rawDamage) {
    if (!this.isAlive) return 0;
    
    // Simple defense reduction: actual = max(1, raw - defense)
    const actualDamage = Math.max(1, Math.round(rawDamage - this.defense));
    this.hp = Math.max(0, this.hp - actualDamage);
    
    return actualDamage;
  }

  /**
   * Restores HP to the character.
   * @param {number} amount 
   * @returns {number} Actual amount healed
   */
  heal(amount) {
    if (!this.isAlive) return 0;
    
    const previousHp = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + Math.round(amount));
    
    return this.hp - previousHp;
  }

  /**
   * Restores MP to the character.
   * @param {number} amount 
   */
  regenerateMP(amount) {
    if (!this.isAlive) return;
    this.mp = Math.min(this.maxMp, this.mp + amount);
  }

  /**
   * Consumes MP for casting abilities.
   * @param {number} amount 
   */
  consumeMP(amount) {
    this.mp = Math.max(0, this.mp - amount);
  }

  /**
   * Increases the character's threat value (for heroes).
   * @param {number} amount 
   */
  addThreat(amount) {
    if (!this.isHero) return;
    this.accumulatedThreat += amount;
  }

  /**
   * Decays accumulated threat toward the base threat.
   * Helps ensure recent actions are weighted higher.
   * @param {number} rate decay rate (e.g. 0.90)
   */
  decayThreat(rate = 0.9) {
    if (!this.isHero) return;
    const excessThreat = this.accumulatedThreat - this.baseThreat;
    if (excessThreat > 0) {
      this.accumulatedThreat = this.baseThreat + Math.round(excessThreat * rate);
    }
  }

  /**
   * Resets threat back to the base threat value.
   */
  resetThreat() {
    this.accumulatedThreat = this.baseThreat;
  }

  /**
   * Resets round-level state.
   */
  resetRoundState() {
    this.hasActed = false;
  }

  /**
   * Triggered at the beginning of the character's turn.
   */
  startTurn() {
    if (!this.isAlive) return;
    this.regenerateMP(5);
  }
}
