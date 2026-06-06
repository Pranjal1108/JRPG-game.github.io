import { ABILITIES } from './config.js';

/**
 * Evaluates the battlefield and selects the best ability and target for the enemy boss.
 * @param {Character} boss - The enemy boss character.
 * @param {Character[]} heroes - The list of hero characters.
 * @returns {Object} Selected action: { abilityId, target }
 */
export function getEnemyAction(boss, heroes) {
  const livingHeroes = heroes.filter(h => h.isAlive);
  
  if (livingHeroes.length === 0) {
    return { abilityId: null, target: null };
  }

  // 1. Get all affordable abilities
  const affordableAbilities = boss.abilities
    .map(id => ABILITIES[id])
    .filter(ability => boss.mp >= ability.mpCost);

  if (affordableAbilities.length === 0) {
    // Fallback if somehow no MP and even 0 MP Claw is missing, but Claw is 0 MP.
    return { abilityId: 'claw', target: livingHeroes[0] };
  }

  const options = [];

  // 2. Score every combination of ability and target
  affordableAbilities.forEach(ability => {
    if (ability.type === 'aoe-damage') {
      // Arcane Burst
      let score = 0;
      const aliveCount = livingHeroes.length;
      
      if (aliveCount >= 3) {
        score = 70; // Highly preferred when many targets are alive
      } else {
        score = 25; // Less value if fewer targets
      }
      
      options.push({
        abilityId: ability.id,
        target: null,
        score: score
      });

    } else if (ability.type === 'heal-aoe-damage') {
      // Dark Heal
      let score = -999;
      const hpPercentage = (boss.hp / boss.maxHp) * 100;
      
      if (hpPercentage < 40) {
        // High priority heal! Scale score higher the lower the HP
        score = 110 + (40 - hpPercentage) * 2;
      }
      
      options.push({
        abilityId: ability.id,
        target: null,
        score: score
      });

    } else {
      // Single-target damage abilities: Claw, Bite, Shadow Bolt
      livingHeroes.forEach(hero => {
        // Calculate Target Priority Score
        let targetScore = 10; // Base score
        
        // Role adjustment
        if (hero.role === 'Healer') targetScore += 25;
        else if (hero.role === 'Mage') targetScore += 15;
        else if (hero.role === 'Archer') targetScore += 5;
        // Tank gets 0 base, relies on threat and HP
        
        // Threat adjustment (aggro)
        targetScore += hero.accumulatedThreat * 0.4;
        
        // Low HP scaling
        const missingHpRatio = 1 - (hero.hp / hero.maxHp);
        targetScore += missingHpRatio * 30;

        // Recent damage dealt adjustment (retaliation)
        targetScore += (hero.recentDamageDealt || 0) * 0.3;

        // Ability specific scoring against this target
        let abilityScore = 0;
        let finisherBonus = 0;

        if (ability.id === 'claw') {
          abilityScore = 15;
          const estimatedDamage = Math.max(1, Math.round((boss.attack * ability.multiplier) - hero.defense));
          if (hero.hp <= estimatedDamage) {
            finisherBonus = 45; // Can finish off target
          }
        } else if (ability.id === 'bite') {
          abilityScore = 25;
          const estimatedDamage = Math.max(1, Math.round((boss.attack * ability.multiplier) - hero.defense));
          if (hero.hp <= estimatedDamage) {
            finisherBonus = 55; // Highly preferred to finish off target
          }
        } else if (ability.id === 'shadow_bolt') {
          abilityScore = 30;
          // Shadow bolt prefers glass cannons (Healer or Mage)
          if (hero.role === 'Healer' || hero.role === 'Mage') {
            abilityScore += 20;
          }
          const estimatedDamage = Math.max(1, Math.round((boss.attack * ability.multiplier) - hero.defense));
          if (hero.hp <= estimatedDamage) {
            finisherBonus = 50;
          }
        }

        const totalScore = targetScore + abilityScore + finisherBonus;

        options.push({
          abilityId: ability.id,
          target: hero,
          score: totalScore
        });
      });
    }
  });

  // 3. Select option with the highest score
  options.sort((a, b) => b.score - a.score);
  const bestOption = options[0];

  return {
    abilityId: bestOption.abilityId,
    target: bestOption.target
  };
}
