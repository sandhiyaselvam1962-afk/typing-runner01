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
];

export function getLevelById(id) {
  return LEVELS.find((lvl) => lvl.id === id) || LEVELS[0];
}
