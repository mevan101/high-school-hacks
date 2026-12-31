/** Three marigolds per game. Each game reports one number; `less` means a smaller number is better. */
export interface Award { id: string; name: string; key: string; goals: [number, number, number]; less?: boolean; say: (n: number) => string }
export const awards: Award[] = [
  { id: 'rush', name: 'Rickshaw rush', key: 'rush-points', goals: [150, 500, 1500], say: (n) => `score ${n} points` },
  { id: 'carrom', name: 'Carrom', key: 'carrom-level', goals: [1, 2, 3], say: (n) => `beat the ${['', 'easy', 'medium', 'hard'][n]} computer` },
  { id: 'drive', name: 'Drive the rickshaw', key: 'drive-solved', goals: [2, 5, 8], say: (n) => `solve ${n} puzzles` },
  { id: 'fuchka', name: 'Fuchka stall', key: 'fuchka', goals: [5, 10, 15], say: (n) => `serve ${n} customers` },
  { id: 'find', name: 'Find the district', key: 'find', goals: [5, 8, 10], say: (n) => `find ${n} out of 10` },
  { id: 'clock', name: 'Stop the clock', key: 'clock', goals: [1, 0.4, 0.1], less: true, say: (n) => `stop within ${n === 1 ? 'a second' : `${n} seconds`}` },
];
