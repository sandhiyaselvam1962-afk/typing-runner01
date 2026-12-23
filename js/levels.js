/**
 * Typing Runner - Level Definitions & Word Banks
 */
export const LEVELS = [
  {
    id: 1,
    name: 'Beginner Run',
    subtitle: 'Green Countryside',
    difficulty: 'Very Easy',
    targetObstacles: 10,
    speed: 175,
    spawnInterval: 2.9,
    minSpawnInterval: 2.2,
    theme: {
      skyTop: '#38bdf8',
      skyBottom: '#bae6fd',
      hillFar: '#4ade80',
      hillNear: '#22c55e',
      ground: '#15803d',
      groundLine: '#86efac',
      accent: '#22c55e',
      previewGradient: 'linear-gradient(135deg, #38bdf8, #22c55e)',
    },
    tutorial: 'Type the word above each obstacle to clear it!',
    obstacleTypes: [
      { type: 'box', width: 52, height: 50, pattern: 'static' },
      { type: 'rock', width: 54, height: 44, pattern: 'static' },
      { type: 'barrier', width: 60, height: 52, pattern: 'static' },
    ],
    words: [
      'CAT', 'SUN', 'RUN', 'DOG', 'SKY', 'HAT', 'BOX', 'MAP', 'CUP', 'PEN',
      'BED', 'FOX', 'KEY', 'BUS', 'CAR', 'TREE', 'BIRD', 'WIND', 'STAR', 'BOOK',
      'JUMP', 'FAST', 'PLAY', 'GOOD', 'HOME', 'ROAD', 'PARK', 'LAKE', 'FISH', 'BELL',
    ],
  },
  {
    id: 2,
    name: 'City Dash',
    subtitle: 'Modern City Streets',
    difficulty: 'Easy',
    targetObstacles: 15,
    speed: 220,
    spawnInterval: 2.5,
    minSpawnInterval: 1.85,
    consecutiveChance: 0.25,
    theme: {
      skyTop: '#1e3a8a',
      skyBottom: '#60a5fa',
      hillFar: '#334155',
      hillNear: '#1e293b',
      ground: '#0f172a',
      groundLine: '#f59e0b',
      accent: '#f59e0b',
      previewGradient: 'linear-gradient(135deg, #1e3a8a, #f59e0b)',
    },
    obstacleTypes: [
      { type: 'roadblock', width: 64, height: 52, pattern: 'static' },
      { type: 'barrier', width: 60, height: 50, pattern: 'static' },
      { type: 'box', width: 54, height: 52, pattern: 'bob' },
    ],
    words: [
      'TRAIN', 'HOUSE', 'LIGHT', 'STREET', 'BRIDGE', 'METRO', 'TOWER', 'CLOCK',
      'DRIVE', 'SPEED', 'BLOCK', 'CROSS', 'TRACK', 'GLASS', 'STORE', 'MUSIC',
      'POWER', 'WHEEL', 'PHONE', 'SIGNAL', 'AVENUE', 'CORNER', 'CITY', 'TAXI',
    ],
  },
  {
    id: 3,
    name: 'Forest Survival',
    subtitle: 'Dense Forest',
    difficulty: 'Medium',
    targetObstacles: 20,
    speed: 255,
    spawnInterval: 2.25,
    minSpawnInterval: 1.6,
    consecutiveChance: 0.3,
    theme: {
      skyTop: '#064e3b',
      skyBottom: '#10b981',
      hillFar: '#065f46',
      hillNear: '#047857',
      ground: '#14532d',
      groundLine: '#34d399',
      accent: '#10b981',
      previewGradient: 'linear-gradient(135deg, #064e3b, #10b981)',
    },
    obstacleTypes: [
      { type: 'log', width: 64, height: 42, pattern: 'roll' },
      { type: 'branch', width: 72, height: 28, pattern: 'fall', yOffset: -110 },
      { type: 'rock', width: 58, height: 50, pattern: 'bob' },
    ],
    words: [
      'FOREST', 'NATURE', 'BRANCH', 'ANIMAL', 'FLOWER', 'JUNGLE', 'TIMBER', 'CANOPY',
      'SHADOW', 'RIVER', 'MEADOW', 'CREEK', 'FERNS', 'PINECONE', 'WILDLIFE', 'MOSSY',
      'BREEZE', 'LEAVES', 'TRAIL', 'OWL', 'HUNTER', 'SPRUCE', 'ROOTS', 'GROVE',
    ],
  },
];

export function getLevelById(id) {
  return LEVELS.find((lvl) => lvl.id === id) || LEVELS[0];
}
