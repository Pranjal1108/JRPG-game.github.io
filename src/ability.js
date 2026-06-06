import { ABILITIES } from './config.js';

/**
 * Executes an ability and applies its effects on the target(s).
 * @param {string} abilityId - The ID of the ability to execute.
 * @param {Character} attacker - The character performing the action.
 * @param {Character} target - The selected target character (for single target moves).
 * @param {Character[]} heroes - List of all heroes.
 * @param {Character[]} enemies - List of all enemies (boss).
 * @returns {Object} Execution details for logging and UI rendering.
 */
export function executeAbility(abilityId, attacker, target, heroes, enemies) {
  const ability = ABILITIES[abilityId];
  if (!ability) {
    throw new Error(`Ability ${abilityId} not found in configuration.`);
  }

  // 1. MP Check
  if (attacker.mp < ability.mpCost) {
    return {
      success: false,
      error: 'Insufficient MP'
    };
  }

  // 2. Consume MP
  attacker.consumeMP(ability.mpCost);

  const results = {
    success: true,
    abilityName: ability.name,
    attacker: attacker,
    type: ability.type,
    effects: [] // Array of { target, damageDealt, healed, type }
  };

  // 3. Perform ability logic based on type
  if (ability.type === 'damage') {
    // Single Target Damage
    const rawDamage = attacker.attack * ability.multiplier;
    const damageDealt = target.takeDamage(rawDamage);
    
    results.effects.push({
      target: target,
      damageDealt: damageDealt,
      healed: 0,
      type: 'damage'
    });

    // Threat calculations
    if (attacker.isHero) {
      // Heroes generate threat based on damage + ability bonus
      const threatGained = Math.round(damageDealt * 0.8) + (ability.threatBonus || 0);
      attacker.addThreat(threatGained);
      // Track that the hero recently dealt damage for AI priority
      attacker.recentDamageDealt = (attacker.recentDamageDealt || 0) + damageDealt;
    }

  } else if (ability.type === 'heal') {
    // Single Target Heal
    const rawHeal = attacker.attack * ability.multiplier;
    const healed = target.heal(rawHeal);

    results.effects.push({
      target: target,
      damageDealt: 0,
      healed: healed,
      type: 'heal'
    });

    // Threat calculations
    if (attacker.isHero) {
      // Healer generates threat based on healing + ability bonus
      const threatGained = Math.round(healed * 1.0) + (ability.threatBonus || 0);
      attacker.addThreat(threatGained);
    }

  } else if (ability.type === 'aoe-damage') {
    // Area of Effect Damage (Malakor's Arcane Burst)
    const targets = heroes.filter(h => h.isAlive);
    
    targets.forEach(t => {
      const rawDamage = attacker.attack * ability.multiplier;
      const damageDealt = t.takeDamage(rawDamage);
      
      results.effects.push({
        target: t,
        damageDealt: damageDealt,
        healed: 0,
        type: 'damage'
      });
    });

  } else if (ability.type === 'heal-aoe-damage') {
    // Combined Enemy Heal and Party AOE Damage (Malakor's Dark Heal)
    // Heal self (attacker is enemy)
    const rawHeal = attacker.attack * ability.healMultiplier;
    const healed = attacker.heal(rawHeal);
    
    results.effects.push({
      target: attacker,
      damageDealt: 0,
      healed: healed,
      type: 'heal'
    });

    // Damage all living heroes
    const targets = heroes.filter(h => h.isAlive);
    targets.forEach(t => {
      const rawDamage = attacker.attack * ability.damageMultiplier;
      const damageDealt = t.takeDamage(rawDamage);
      
      results.effects.push({
        target: t,
        damageDealt: damageDealt,
        healed: 0,
        type: 'damage'
      });
    });
  }

  return results;
}
