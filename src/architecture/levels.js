export const LEVELS = [
  {
    id: 'studio',
    number: '00',
    name: 'Studio',
    use: 'The threshold',
    description: 'A quiet arrival, open to the garden and the work within.',
    height: 0.08,
  },
  {
    id: 'projects',
    number: '01',
    name: 'Projects',
    use: 'The atelier',
    description: 'A working floor for making, gathering and exchange.',
    height: 2.72,
  },
  {
    id: 'materials',
    number: '02',
    name: 'Materials',
    use: 'The archive',
    description: 'Stone, timber and light collected as a living material library.',
    height: 5.36,
  },
  {
    id: 'contact',
    number: '03',
    name: 'Contact',
    use: 'The belvedere',
    description: 'An open roof terrace held between the horizon and the sky.',
    height: 8,
  },
]

export const LEVEL_BY_ID = Object.fromEntries(LEVELS.map((level, index) => [level.id, { ...level, index }]))
