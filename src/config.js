export const INITIAL_HEROES = [
  {
    id: 'tank',
    name: 'Grom',
    role: 'Tank',
    hp: 160,
    maxHp: 160,
    mp: 30,
    maxMp: 50,
    attack: 16,
    defense: 12,
    speed: 8,
    threat: 35,
    abilities: ['shield_bash', 'heavy_slam'],
    sprite: 'sprites/Tank.png'
  },
  {
    id: 'healer',
    name: 'Elysia',
    role: 'Healer',
    hp: 95,
    maxHp: 95,
    mp: 60,
    maxMp: 100,
    attack: 12,
    defense: 5,
    speed: 10,
    threat: 10,
    abilities: ['heal', 'smite'],
    sprite: 'sprites/Healer.png'
  },
  {
    id: 'mage',
    name: 'Kael',
    role: 'Mage',
    hp: 75,
    maxHp: 75,
    mp: 80,
    maxMp: 120,
    attack: 26,
    defense: 3,
    speed: 12,
    threat: 15,
    abilities: ['fireball', 'ice_spike'],
    sprite: 'sprites/Mage.png'
  },
  {
    id: 'archer',
    name: 'Lyra',
    role: 'Archer',
    hp: 105,
    maxHp: 105,
    mp: 20,
    maxMp: 50,
    attack: 18,
    defense: 7,
    speed: 14,
    threat: 18,
    abilities: ['arrow_shot', 'power_shot'],
    sprite: 'sprites/Archer.png'
  }
];

export const INITIAL_ENEMY = {
  id: 'enemy_boss',
  name: 'Malakor the Dreadlord',
  role: 'Boss',
  hp: 500,
  maxHp: 500,
  mp: 40,
  maxMp: 100,
  attack: 24,
  defense: 10,
  speed: 11,
  threat: 0,
  abilities: ['claw', 'bite', 'shadow_bolt', 'arcane_burst', 'dark_heal'],
  sprite: 'sprites/Enemy.png'
};


export const ABILITIES = {
  // Tank Abilities
  shield_bash: {
    id: 'shield_bash',
    name: 'Shield Bash',
    description: 'Deals light damage. Generates high threat (+40 threat).',
    mpCost: 0,
    type: 'damage',
    multiplier: 0.8,
    threatBonus: 40
  },
  heavy_slam: {
    id: 'heavy_slam',
    name: 'Heavy Slam',
    description: 'Deals heavy physical damage to a single enemy.',
    mpCost: 15,
    type: 'damage',
    multiplier: 2.2,
    threatBonus: 15
  },

  // Healer Abilities
  heal: {
    id: 'heal',
    name: 'Heal',
    description: 'Restores HP to a friendly target. Generates high threat (+25 threat).',
    mpCost: 20,
    type: 'heal',
    multiplier: 2.8,
    threatBonus: 25
  },
  smite: {
    id: 'smite',
    name: 'Smite',
    description: 'Strikes the enemy with holy light, dealing medium magic damage.',
    mpCost: 5,
    type: 'damage',
    multiplier: 1.2,
    threatBonus: 5
  },

  // Mage Abilities
  fireball: {
    id: 'fireball',
    name: 'Fireball',
    description: 'Unleashes a massive blast of fire, dealing extreme magic damage.',
    mpCost: 25,
    type: 'damage',
    multiplier: 3.2,
    threatBonus: 20
  },
  ice_spike: {
    id: 'ice_spike',
    name: 'Ice Spike',
    description: 'Pierces the enemy with ice, dealing medium magic damage.',
    mpCost: 15,
    type: 'damage',
    multiplier: 1.8,
    threatBonus: 10
  },

  // Archer Abilities
  arrow_shot: {
    id: 'arrow_shot',
    name: 'Arrow Shot',
    description: 'Fires a standard arrow, dealing medium physical damage.',
    mpCost: 0,
    type: 'damage',
    multiplier: 1.3,
    threatBonus: 12
  },
  power_shot: {
    id: 'power_shot',
    name: 'Power Shot',
    description: 'Takes aim and shoots a heavy arrow, dealing high physical damage.',
    mpCost: 10,
    type: 'damage',
    multiplier: 2.3,
    threatBonus: 18
  },

  // Enemy Abilities
  claw: {
    id: 'claw',
    name: 'Claw',
    description: 'Slashes a hero with sharp claws. Basic physical damage.',
    mpCost: 0,
    type: 'damage',
    multiplier: 1.0
  },
  bite: {
    id: 'bite',
    name: 'Bite',
    description: 'Bites a hero. Strong physical damage.',
    mpCost: 5,
    type: 'damage',
    multiplier: 1.6
  },
  shadow_bolt: {
    id: 'shadow_bolt',
    name: 'Shadow Bolt',
    description: 'Blasts a hero with dark energy. Medium magical damage.',
    mpCost: 15,
    type: 'damage',
    multiplier: 1.9
  },
  arcane_burst: {
    id: 'arcane_burst',
    name: 'Arcane Burst',
    description: 'Erupts with energy, dealing physical damage to all living heroes.',
    mpCost: 30,
    type: 'aoe-damage',
    multiplier: 0.9
  },
  dark_heal: {
    id: 'dark_heal',
    name: 'Dark Heal',
    description: 'Heals the enemy boss, while casting a dark siphon dealing damage to all living heroes.',
    mpCost: 35,
    type: 'heal-aoe-damage',
    healMultiplier: 2.5,
    damageMultiplier: 0.7
  }
};
