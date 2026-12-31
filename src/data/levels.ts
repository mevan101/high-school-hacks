// Drive the rickshaw. Grid: . road, s student, H school, # buildings, > where the rickshaw starts, facing right.
// F forward, L turn left, R turn right, T run the trick. `answer` is one way to do it; the tests drive every one.
export interface Level { hint: string; grid: string[]; main: number; trick: number; answer: [string, string] }
export const levels: Level[] = [
  { hint: 'Drive straight to the school.', grid: ['>..H'], main: 4, trick: 0, answer: ['FFF', ''] },
  { hint: 'Turning doesn’t move you. It only changes where you face.', grid: ['>.s', '##.', '##H'], main: 6, trick: 0, answer: ['FFRFF', ''] },
  { hint: 'Pick up the student before school.', grid: ['#.sH', '>.##'], main: 7, trick: 0, answer: ['FLFRFF', ''] },
  { hint: 'Four stairs, all the same. Teach the trick one stair, then run it four times.', grid: ['####H', '###..', '##s.#', '#..##', '>.###'], main: 4, trick: 4, answer: ['TTTT', 'FLFR'] },
  { hint: 'Every side of the block is the same. Almost.', grid: ['>...s', 'H###.', '.###.', '.###.', 's....'], main: 6, trick: 5, answer: ['TTTFFF', 'FFFFR'] },
  { hint: 'Look for the shape that repeats.', grid: ['######H', '####s..', '##.s.##', '>..####'], main: 3, trick: 5, answer: ['TTT', 'FFLFR'] },
  { hint: 'One step only. A trick can run itself, again and again.', grid: ['######H', '#####..', '####s.#', '###..##', '##s.###', '#..####', '>.#####'], main: 1, trick: 5, answer: ['T', 'FLFRT'] },
  { hint: 'Down one road, back along the next.', grid: ['>..s', 's...', '...H'], main: 9, trick: 3, answer: ['TRFRTLFLT', 'FFF'] },
];
