export type RoutePath = '/' | '/collection' | '/plays' | '/about';

export interface BoardGame {
  id: string;
  title: string;
  players: string;
  genres: string[];
  publisher: string;
  year: number;
  featured?: boolean;
  featuredSpan?: 'tall' | 'wide' | 'normal';
  description: string;
  nightsPlayed: number;
  lastPlayed: string;
  houseChampion: string;
  totalTime: string;
  palette: {
    coverBg: string;
    coverAccent: string;
    spine: string;
    ink: string;
  };
  motif:
    | 'cat-mouth'
    | 'art-society'
    | 'bomb-busters'
    | 'brass'
    | 'camel-up'
    | 'catan'
    | 'kittens'
    | 'hot-streak'
    | 'athlete'
    | 'athlete-2'
    | 'quacks'
    | 'wavelength'
    | 'wingspan';
}

export interface SessionGameBreakdown {
  gameId: string;
  gameTitle: string;
  winner: string;
  minutes: number;
}

export interface PlaySession {
  id: string;
  index: number; // 1 = latest
  date: string; // e.g. "22 Dec 2026"
  year: number;
  weekday: string;
  players: string[];
  winner: string;
  totalMinutes: number;
  games: SessionGameBreakdown[];
}

export interface StatCard {
  id: string;
  label: string;
  value: string;
  sublabel: string;
  primary?: boolean;
  xPct: number;
  yPct: number;
  rotDeg: number;
}

export interface CraftItem {
  num: string;
  title: string;
  objectType: 'card' | 'king' | 'book' | 'tokens';
  description: string;
}

export interface DiePersona {
  face: number;
  title: string;
  quote: string;
  note: string;
}

export const BRAND_NAME = 'BOARD FOLIO';
export const STUDIO_NAME = 'ATELIER FOLIO';
export const STUDIO_EMAIL = 'hello@atelierfolio.co';

export const GAMES: BoardGame[] = [
  {
    id: 'cat-and-mouth',
    title: 'A Game of Cat & Mouth',
    players: '2 Players',
    genres: ['Family', 'Party'],
    publisher: 'Exploding Kittens, 2020',
    year: 2020,
    description:
      'A kinetic tabletop pinball duel played inside its own open box. Flick magnetic paws to launch yellow balls through the cat’s mouth before your opponent clears their side.',
    nightsPlayed: 4,
    lastPlayed: '19 Oct 2026',
    houseChampion: 'Mateo',
    totalTime: '2h 15m',
    palette: { coverBg: '#f2b705', coverAccent: '#1e1b18', spine: '#c88c04', ink: '#1a1512' },
    motif: 'cat-mouth',
  },
  {
    id: 'art-society',
    title: 'Art Society',
    players: '2-4 Players',
    genres: ['Family', 'Puzzle'],
    publisher: 'Mighty Boards, 2023',
    year: 2023,
    description:
      'Bid in secret to acquire gilt-framed paintings and curate the most fashionable salon wall in town. Every piece left behind shapes the taste of the entire gallery.',
    nightsPlayed: 6,
    lastPlayed: '08 Nov 2026',
    houseChampion: 'Elena',
    totalTime: '7h 40m',
    palette: { coverBg: '#1c3b4d', coverAccent: '#e8b349', spine: '#102430', ink: '#f8f2e4' },
    motif: 'art-society',
  },
  {
    id: 'bomb-busters',
    title: 'Bomb Busters',
    players: '2-5 Players',
    genres: ['Cooperative', 'Family'],
    publisher: 'Cocktail Games, 2024',
    year: 2024,
    featured: true,
    featuredSpan: 'normal',
    description:
      'A razor-taut cooperative deduction game of silent glances and careful math. Cut matching wire pairs together across sixty escalating missions without touching the red wire.',
    nightsPlayed: 9,
    lastPlayed: '14 Dec 2026',
    houseChampion: 'The Table',
    totalTime: '14h 10m',
    palette: { coverBg: '#c9382b', coverAccent: '#f7c548', spine: '#8c2219', ink: '#fffaf0' },
    motif: 'bomb-busters',
  },
  {
    id: 'brass-birmingham',
    title: 'Brass: Birmingham',
    players: '2-4 Players',
    genres: ['Strategy', 'Role-Playing'],
    publisher: 'Roxley Games, 2018',
    year: 2018,
    featured: true,
    featuredSpan: 'tall',
    description:
      'You play an entrepreneur in Birmingham during the Industrial Revolution, roughly 1770–1870. Over two eras, first canals and then railways, you build industries such as cotton mills, coal mines, ironworks, breweries, manufactories and potteries.',
    nightsPlayed: 2,
    lastPlayed: '22 Dec 2026',
    houseChampion: 'Cesar, Ale',
    totalTime: '6h 30m',
    palette: { coverBg: '#23272c', coverAccent: '#d4a14c', spine: '#13161a', ink: '#f3ede2' },
    motif: 'brass',
  },
  {
    id: 'camel-up',
    title: 'Camel Up',
    players: '3-8 Players',
    genres: ['Family', 'Party', 'Dice'],
    publisher: 'Pretzel Games, 2018',
    year: 2018,
    description:
      'Tip a cardboard pyramid to tumble colored dice and watch stacked camels carry each other across the desert finish line. Pure chaotic wagering around a single breathless table.',
    nightsPlayed: 8,
    lastPlayed: '29 Nov 2026',
    houseChampion: 'Ale',
    totalTime: '11h 20m',
    palette: { coverBg: '#e89d3c', coverAccent: '#235978', spine: '#b8721d', ink: '#1d140a' },
    motif: 'camel-up',
  },
  {
    id: 'catan',
    title: 'Catan',
    players: '3-4 Players',
    genres: ['Strategy', 'Family', 'Dice'],
    publisher: 'Catan Studio, 1995',
    year: 1995,
    featured: true,
    featuredSpan: 'normal',
    description:
      'The modern classic that taught a generation to trade wheat for brick by candlelight. Every hex island rewrites the evening’s alliances before the first settlement touches wood.',
    nightsPlayed: 7,
    lastPlayed: '03 Dec 2026',
    houseChampion: 'Cesar',
    totalTime: '12h 50m',
    palette: { coverBg: '#a63324', coverAccent: '#f2c14e', spine: '#6f1e14', ink: '#fff7e8' },
    motif: 'catan',
  },
  {
    id: 'exploding-kittens',
    title: 'Exploding Kittens: Party Pack',
    players: '2-10 Players',
    genres: ['Card Game', 'Party'],
    publisher: 'Exploding Kittens, 2017',
    year: 2017,
    description:
      'A high-stakes Russian-roulette card deck fueled by defuse cards, laser pointers, and dramatic table-wide betrayals that turn ten quiet guests into a roar.',
    nightsPlayed: 5,
    lastPlayed: '12 Oct 2026',
    houseChampion: 'Sofia',
    totalTime: '4h 10m',
    palette: { coverBg: '#b82424', coverAccent: '#f5b82e', spine: '#7c1414', ink: '#fffaf2' },
    motif: 'kittens',
  },
  {
    id: 'hot-streak',
    title: 'Hot Streak',
    players: '2-6 Players',
    genres: ['Party', 'Card Game'],
    publisher: 'CMYK, 2025',
    year: 2025,
    featured: true,
    featuredSpan: 'wide',
    description:
      'Four absurd stadium mascots sprint down a lane driven by a shared mystery deck. Bet early, hedge late, and scream as a hot dog trips three yards from the tape.',
    nightsPlayed: 10,
    lastPlayed: '18 Dec 2026',
    houseChampion: 'Ale',
    totalTime: '13h 15m',
    palette: { coverBg: '#1c6d82', coverAccent: '#f7b538', spine: '#0f4757', ink: '#ffffff' },
    motif: 'hot-streak',
  },
  {
    id: 'magical-athlete',
    title: 'Magical Athlete',
    players: '2-6 Players',
    genres: ['Family', 'Party', 'Dice'],
    publisher: 'CMYK, 2025',
    year: 2025,
    description:
      'Draft a roster of wildly broken fantasy sprinters—centaurs, necromancers, and tiny goblins—and let one roll of a single die unravel every careful plan.',
    nightsPlayed: 6,
    lastPlayed: '21 Nov 2026',
    houseChampion: 'Lucas',
    totalTime: '8h 05m',
    palette: { coverBg: '#3b2c68', coverAccent: '#f5bd42', spine: '#221740', ink: '#fdfaff' },
    motif: 'athlete',
  },
  {
    id: 'magical-athlete-second-wind',
    title: 'Magical Athlete Second Wind',
    players: '2-6 Players',
    genres: ['Family', 'Party'],
    publisher: 'CMYK, 2026',
    year: 2026,
    featured: true,
    featuredSpan: 'normal',
    description:
      'The expanded roster and double-sided circuit boards that push the sprint into glorious, rule-bending absurdity across four consecutive heats.',
    nightsPlayed: 5,
    lastPlayed: '15 Dec 2026',
    houseChampion: 'Ale',
    totalTime: '6h 55m',
    palette: { coverBg: '#274f78', coverAccent: '#f7b538', spine: '#13304d', ink: '#fdffff' },
    motif: 'athlete-2',
  },
  {
    id: 'quacks',
    title: 'Quacks',
    players: '2-4 Players',
    genres: ['Family', 'Strategy', 'Card Game'],
    publisher: 'Schmidt Spiele, 2018',
    year: 2018,
    featured: true,
    featuredSpan: 'tall',
    description:
      'Draw ingredients blind from a linen bag to brew the richest elixir in Quedlinburg—knowing one cherry bomb too many will blow the entire cauldron sky-high.',
    nightsPlayed: 29,
    lastPlayed: '20 Dec 2026',
    houseChampion: 'Ale',
    totalTime: '46h 20m',
    palette: { coverBg: '#1c4237', coverAccent: '#f0b643', spine: '#0f2821', ink: '#faf6eb' },
    motif: 'quacks',
  },
  {
    id: 'wavelength',
    title: 'Wavelength',
    players: '2-12 Players',
    genres: ['Party', 'Family'],
    publisher: 'CMYK, 2019',
    year: 2019,
    description:
      'Turn a tactile crimson dial between two opposing ideas—Hot vs. Cold, Underrated vs. Overrated—guided by a single clue and ten minutes of passionate table debate.',
    nightsPlayed: 7,
    lastPlayed: '05 Dec 2026',
    houseChampion: 'Elena',
    totalTime: '9h 45m',
    palette: { coverBg: '#162f52', coverAccent: '#ef6a42', spine: '#0b1b33', ink: '#ffffff' },
    motif: 'wavelength',
  },
  {
    id: 'wingspan',
    title: 'Wingspan',
    players: '1-5 Players',
    genres: ['Strategy', 'Family'],
    publisher: 'Stonemaier Games, 2019',
    year: 2019,
    description:
      'A serene engine-building sanctuary of watercolor ornithology, pastel eggs, and cascading habitat chains played beside a miniature wooden birdhouse dice tower.',
    nightsPlayed: 6,
    lastPlayed: '11 Dec 2026',
    houseChampion: 'Cesar',
    totalTime: '12h 10m',
    palette: { coverBg: '#d8e3e7', coverAccent: '#2c5c75', spine: '#a8bfc9', ink: '#08335d' },
    motif: 'wingspan',
  },
];

export const GENRE_LEDGER: { name: string; count: string }[] = [
  { name: 'Family', count: '09' },
  { name: 'Party', count: '06' },
  { name: 'Strategy', count: '04' },
  { name: 'Card Game', count: '03' },
  { name: 'Dice', count: '03' },
  { name: 'Cooperative', count: '01' },
  { name: 'Role-Playing', count: '01' },
  { name: 'Puzzle', count: '01' },
];

export const STAT_CARDS: StatCard[] = [
  { id: 'plays', label: 'Plays', value: '83', sublabel: 'Sessions logged', primary: true, xPct: 50, yPct: 48, rotDeg: -2 },
  { id: 'avg', label: 'Average Night', value: '1h 52m', sublabel: 'Per session', xPct: 82, yPct: 22, rotDeg: 4 },
  { id: 'total', label: 'Total Time', value: '155h 25m', sublabel: 'Across all nights', xPct: 63, yPct: 77, rotDeg: -3 },
  { id: 'most', label: 'Most Played', value: 'Quacks', sublabel: '29 times', xPct: 20, yPct: 26, rotDeg: -5 },
  { id: 'longest', label: 'Longest Night', value: '3h 50m', sublabel: '03 May 2026', xPct: 16, yPct: 68, rotDeg: 3 },
  { id: 'busiest', label: 'Busiest Night', value: 'Saturdays', sublabel: '35 sessions', xPct: 84, yPct: 74, rotDeg: 2.5 },
  { id: 'players', label: 'The Regulars', value: '6', sublabel: 'Regulars at the table', xPct: 62, yPct: 24, rotDeg: -1.5 },
  { id: 'champ', label: 'House Champion', value: 'Ale', sublabel: '51 wins', xPct: 35, yPct: 76, rotDeg: 4.5 },
  { id: 'with', label: 'Most Played With', value: 'Cesar', sublabel: '78 sessions', xPct: 36, yPct: 22, rotDeg: -3.5 },
];

export const CRAFTS: CraftItem[] = [
  {
    num: '01',
    title: 'Illustration',
    objectType: 'card',
    description:
      'Someone painted the world before anyone sat down to play in it. The lid, the board and every card face are drawn to be read across a table, by lamplight, upside down.',
  },
  {
    num: '02',
    title: 'Sculpture',
    objectType: 'king',
    description:
      'A king you can turn in your fingers. Every piece is carved to be recognised at a glance, picked up without thinking and held for a whole evening.',
  },
  {
    num: '03',
    title: 'Writing',
    objectType: 'book',
    description:
      'The rulebook is a short story told in instructions. It has to teach, settle arguments and set a mood, and the world lives between its lines.',
  },
  {
    num: '04',
    title: 'Systems',
    objectType: 'tokens',
    description:
      'Chance and choice, balanced by hand. A good system makes every decision feel like yours, and gives everyone at the table a reason to stay.',
  },
];

export const DIE_PERSONAS: DiePersona[] = [
  {
    face: 1,
    title: 'The strategist',
    quote: '“Give me thirty seconds, I see a line.”',
    note: 'Counts three turns ahead while everyone else is still pouring tea.',
  },
  {
    face: 2,
    title: 'The diplomat',
    quote: '“Think about it—this trade helps us both.”',
    note: 'Turns every dry resource exchange into a velvet-gloved summit.',
  },
  {
    face: 3,
    title: 'The chaos agent',
    quote: '“I know it’s reckless. I’m drawing anyway.”',
    note: 'Lives for the one-in-ten pull that brings the whole table to its feet.',
  },
  {
    face: 4,
    title: 'The storyteller',
    quote: '“Remember when the red camel jumped three spaces?”',
    note: 'Keeps the lore of every evening alive long after the box is closed.',
  },
  {
    face: 5,
    title: 'The teacher',
    quote: '“Here’s what I would have done.”',
    note: 'The game ends, and the conversation begins.',
  },
  {
    face: 6,
    title: 'The keeper',
    quote: '“Wait—let me log this before we pack up.”',
    note: 'Counts the tokens, sleeves the cards, and guards the archive.',
  },
];

export const STUDIO_PILLARS: { num: string; title: string; body: string }[] = [
  {
    num: '01',
    title: 'Find the point of view.',
    body: 'Every subject has a posture. Before a single grid is drawn, we look for the quiet truth that separates a collection from a catalog.',
  },
  {
    num: '02',
    title: 'Make room for discovery.',
    body: 'A card you can pick up, a die you can throw, a table you can gild with your hand—delight belongs inside the structure, never bolted on.',
  },
  {
    num: '03',
    title: 'Build the feeling.',
    body: 'Typography, pacing, soundless weight, and light work together so the screen carries the warmth of a wooden table at midnight.',
  },
  {
    num: '04',
    title: 'Care all the way through.',
    body: 'From the first hover to the eighty-third logged evening, the smallest line and hairline rule receive the same attention as the hero.',
  },
];

export const PLAYERS_LIST = ['Cesar', 'Ale', 'Elena', 'Mateo', 'Sofia', 'Lucas'];

export function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// Generate deterministic 83-session archive matching the site's exact stats
function generateSessions(): PlaySession[] {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const weekdays = ['Saturdays', 'Fridays', 'Sundays', 'Thursdays', 'Wednesdays'];
  const curatedTop: PlaySession[] = [
    {
      id: 's-1',
      index: 1,
      date: '22 Dec 2026',
      year: 2026,
      weekday: 'Saturdays',
      players: ['Cesar', 'Ale'],
      winner: 'Cesar',
      totalMinutes: 180,
      games: [{ gameId: 'brass-birmingham', gameTitle: 'Brass: Birmingham', winner: 'Cesar', minutes: 180 }],
    },
    {
      id: 's-2',
      index: 2,
      date: '20 Dec 2026',
      year: 2026,
      weekday: 'Sundays',
      players: ['Cesar', 'Ale', 'Elena', 'Mateo'],
      winner: 'Ale',
      totalMinutes: 135,
      games: [
        { gameId: 'quacks', gameTitle: 'Quacks', winner: 'Ale', minutes: 75 },
        { gameId: 'hot-streak', gameTitle: 'Hot Streak', winner: 'Ale', minutes: 60 },
      ],
    },
    {
      id: 's-3',
      index: 3,
      date: '18 Dec 2026',
      year: 2026,
      weekday: 'Fridays',
      players: ['Cesar', 'Ale', 'Sofia', 'Lucas'],
      winner: 'Ale',
      totalMinutes: 120,
      games: [
        { gameId: 'hot-streak', gameTitle: 'Hot Streak', winner: 'Ale', minutes: 55 },
        { gameId: 'wavelength', gameTitle: 'Wavelength', winner: 'Sofia', minutes: 65 },
      ],
    },
    {
      id: 's-4',
      index: 4,
      date: '15 Dec 2026',
      year: 2026,
      weekday: 'Saturdays',
      players: ['Cesar', 'Ale', 'Elena'],
      winner: 'Ale',
      totalMinutes: 145,
      games: [
        { gameId: 'magical-athlete-second-wind', gameTitle: 'Magical Athlete Second Wind', winner: 'Ale', minutes: 65 },
        { gameId: 'quacks', gameTitle: 'Quacks', winner: 'Cesar', minutes: 80 },
      ],
    },
    {
      id: 's-5',
      index: 5,
      date: '14 Dec 2026',
      year: 2026,
      weekday: 'Saturdays',
      players: ['Cesar', 'Ale', 'Mateo', 'Elena'],
      winner: 'The Table',
      totalMinutes: 110,
      games: [{ gameId: 'bomb-busters', gameTitle: 'Bomb Busters', winner: 'The Table', minutes: 110 }],
    },
    {
      id: 's-6',
      index: 6,
      date: '11 Dec 2026',
      year: 2026,
      weekday: 'Fridays',
      players: ['Cesar', 'Ale', 'Elena'],
      winner: 'Cesar',
      totalMinutes: 130,
      games: [{ gameId: 'wingspan', gameTitle: 'Wingspan', winner: 'Cesar', minutes: 130 }],
    },
    {
      id: 's-7',
      index: 7,
      date: '05 Dec 2026',
      year: 2026,
      weekday: 'Saturdays',
      players: ['Cesar', 'Ale', 'Elena', 'Sofia', 'Lucas'],
      winner: 'Elena',
      totalMinutes: 150,
      games: [
        { gameId: 'wavelength', gameTitle: 'Wavelength', winner: 'Elena', minutes: 60 },
        { gameId: 'camel-up', gameTitle: 'Camel Up', winner: 'Ale', minutes: 90 },
      ],
    },
    {
      id: 's-8',
      index: 8,
      date: '03 Dec 2026',
      year: 2026,
      weekday: 'Thursdays',
      players: ['Cesar', 'Ale', 'Mateo'],
      winner: 'Cesar',
      totalMinutes: 115,
      games: [{ gameId: 'catan', gameTitle: 'Catan', winner: 'Cesar', minutes: 115 }],
    },
    {
      id: 's-9',
      index: 9,
      date: '29 Nov 2026',
      year: 2026,
      weekday: 'Sundays',
      players: ['Cesar', 'Ale', 'Lucas', 'Sofia'],
      winner: 'Ale',
      totalMinutes: 140,
      games: [
        { gameId: 'camel-up', gameTitle: 'Camel Up', winner: 'Ale', minutes: 70 },
        { gameId: 'quacks', gameTitle: 'Quacks', winner: 'Ale', minutes: 70 },
      ],
    },
    {
      id: 's-10',
      index: 10,
      date: '21 Nov 2026',
      year: 2026,
      weekday: 'Saturdays',
      players: ['Cesar', 'Ale', 'Lucas', 'Elena'],
      winner: 'Lucas',
      totalMinutes: 165,
      games: [
        { gameId: 'magical-athlete', gameTitle: 'Magical Athlete', winner: 'Lucas', minutes: 75 },
        { gameId: 'art-society', gameTitle: 'Art Society', winner: 'Elena', minutes: 90 },
      ],
    },
  ];

  const out: PlaySession[] = [...curatedTop];
  for (let i = 11; i <= 83; i++) {
    const dayOffset = i * 4;
    const monthIdx = Math.max(0, Math.min(11, 10 - Math.floor(dayOffset / 31)));
    const dayNum = ((28 - (dayOffset % 27)) % 28) + 1;
    const g1 = GAMES[(i * 5) % GAMES.length];
    const g2 = GAMES[(i * 7 + 3) % GAMES.length];
    const twoGames = i % 3 !== 0 && g1.id !== g2.id;
    const m1 = 55 + ((i * 17) % 65);
    const m2 = twoGames ? 45 + ((i * 13) % 50) : 0;
    const isLongest = i === 42;
    const totalMinutes = isLongest ? 230 : m1 + m2;
    const pCount = 2 + (i % 4);
    const players = PLAYERS_LIST.slice(0, pCount);
    const winner = i % 2 === 0 ? 'Ale' : players[i % players.length];
    out.push({
      id: `s-${i}`,
      index: i,
      date: isLongest ? '03 May 2026' : `${String(dayNum).padStart(2, '0')} ${months[monthIdx]} 2026`,
      year: 2026,
      weekday: weekdays[i % weekdays.length],
      players,
      winner,
      totalMinutes,
      games: twoGames
        ? [
            { gameId: g1.id, gameTitle: g1.title, winner, minutes: m1 },
            { gameId: g2.id, gameTitle: g2.title, winner: players[(i + 1) % players.length], minutes: m2 },
          ]
        : [{ gameId: g1.id, gameTitle: g1.title, winner, minutes: totalMinutes }],
    });
  }
  return out;
}

export const PLAY_SESSIONS: PlaySession[] = generateSessions();
