import { saveDebates, saveUsers, saveVotes, getDebates, setCurrentUser } from './storage.js'

const NOW = Date.now()
const DAY = 86400000

const SEED_USERS = [
  {
    id: 'u001',
    username: 'SportsFan92',
    avatar: '',
    bio: 'NFL and NBA obsessive. Been watching games since I could walk.',
    isAdmin: false,
    createdAt: NOW - 30 * DAY,
  },
  {
    id: 'u002',
    username: 'CourtVision',
    avatar: '',
    bio: 'Basketball analytics nerd. Advanced stats tell the real story.',
    isAdmin: false,
    createdAt: NOW - 25 * DAY,
  },
  {
    id: 'u003',
    username: 'Pitchside',
    avatar: '',
    bio: 'Soccer purist. The beautiful game deserves serious debate.',
    isAdmin: false,
    createdAt: NOW - 20 * DAY,
  },
  {
    id: 'u004',
    username: 'AdminUser',
    avatar: '',
    bio: 'Site moderator. Here to keep debates fair and productive.',
    isAdmin: true,
    createdAt: NOW - 60 * DAY,
  },
]

const SEED_DEBATES = [
  {
    id: 'd001',
    title: 'Is Patrick Mahomes the Greatest QB of His Generation?',
    description:
      'With three Super Bowl titles before age 30, Mahomes has a legitimate claim. But does longevity, consistency across adversity, or raw stats change the picture?',
    category: 'NFL',
    tags: ['quarterback', 'GOAT debate', 'Super Bowl', 'Kansas City Chiefs'],
    author: 'u001',
    createdAt: NOW - 7 * DAY,
    pro: [
      {
        id: 'a001',
        author: 'u001',
        body: 'Three Super Bowl rings by age 29 is historically unprecedented. Montana had four but spread across a longer career.',
        upvotes: 3,
        replies: [
          {
            id: 'r001',
            author: 'u002',
            body: 'Agreed — and he has done it with multiple different supporting casts.',
            createdAt: NOW - 6 * DAY,
          },
        ],
      },
      {
        id: 'a002',
        author: 'u003',
        body: 'His passer rating under pressure leads the league by a significant margin every season. No other QB performs better when it matters most.',
        upvotes: 2,
        replies: [],
      },
    ],
    con: [
      {
        id: 'a003',
        author: 'u002',
        body: 'It is too early to declare a generational GOAT. Brady won 7 titles over 20 years. One down stretch could change the narrative entirely.',
        upvotes: 2,
        replies: [
          {
            id: 'r002',
            author: 'u001',
            body: 'Fair point, but trajectory matters — no QB has peaked this high this early.',
            createdAt: NOW - 6 * DAY + 3600000,
          },
        ],
      },
      {
        id: 'a004',
        author: 'u004',
        body: "His offensive line and Andy Reid's scheme deserve more credit. Relocate him to a rebuilding team and the numbers look very different.",
        upvotes: 1,
        replies: [],
      },
    ],
    poll: {
      options: ['Yes, already the GOAT of his era', 'Too early to say', 'No — Brady/Manning set the bar too high'],
      votes: {
        'Yes, already the GOAT of his era': ['u003', 'u004'],
        'Too early to say': ['u001'],
        'No — Brady/Manning set the bar too high': ['u002'],
      },
    },
    evidence: [
      { label: 'NFL Passer Rating Leaders', url: 'https://www.nfl.com/stats/player-stats/' },
      { label: 'Super Bowl QB winners by age', url: 'https://en.wikipedia.org/wiki/Super_Bowl' },
    ],
  },
  {
    id: 'd002',
    title: 'Should the NBA Eliminate the One-and-Done Rule?',
    description:
      "The NCAA one-and-done policy forces top prospects to spend a year in college before entering the draft. Is this good for player development or just free labor?",
    category: 'NBA',
    tags: ['draft', 'NCAA', 'player development', 'G-League'],
    author: 'u002',
    createdAt: NOW - 3 * DAY,
    pro: [
      {
        id: 'a005',
        author: 'u002',
        body: 'Elite prospects like LeBron and Kobe proved NBA-ready at 18. Forcing a college year delays earning potential for young men from disadvantaged backgrounds.',
        upvotes: 3,
        replies: [
          {
            id: 'r003',
            author: 'u003',
            body: 'The G-League Ignite program already proves an alternative path works.',
            createdAt: NOW - 2 * DAY,
          },
          {
            id: 'r004',
            author: 'u001',
            body: 'The wage suppression argument is the strongest one here.',
            createdAt: NOW - 2 * DAY + 1800000,
          },
        ],
      },
      {
        id: 'a006',
        author: 'u004',
        body: 'International players can enter straight from their home league at any age. The rule only restricts American players, which is patently unfair.',
        upvotes: 2,
        replies: [],
      },
    ],
    con: [
      {
        id: 'a007',
        author: 'u003',
        body: 'Most prospects are not LeBron. One year of structured development reduces catastrophic busts like the early 2000s prep-to-pro era produced.',
        upvotes: 2,
        replies: [
          {
            id: 'r005',
            author: 'u002',
            body: 'The bust rate for prep-to-pro players versus one-and-done is not meaningfully different statistically.',
            createdAt: NOW - 2 * DAY + 7200000,
          },
        ],
      },
      {
        id: 'a008',
        author: 'u001',
        body: "College basketball exposure builds the player's brand, which benefits their long-term earning power through endorsements.",
        upvotes: 1,
        replies: [],
      },
    ],
    poll: {
      options: ['Yes, allow players to enter at 18', 'Keep the one-and-done rule', 'Require two years of college'],
      votes: {
        'Yes, allow players to enter at 18': ['u001', 'u002', 'u004'],
        'Keep the one-and-done rule': ['u003'],
        'Require two years of college': [],
      },
    },
    evidence: [
      { label: 'G-League Ignite program overview', url: 'https://gleague.nba.com/ignite/' },
      { label: 'NBA Draft eligibility rules', url: 'https://www.nba.com/news/nba-draft-eligibility' },
    ],
  },
  {
    id: 'd003',
    title: 'Messi vs. Ronaldo — Who Had the Better Career?',
    description:
      'The greatest rivalry in football history. Two players who dominated an era — but only one can be considered the better overall career. Statistics, trophies, and legacy all in play.',
    category: 'Soccer',
    tags: ['Messi', 'Ronaldo', 'GOAT debate', 'Ballon d\'Or', 'World Cup'],
    author: 'u001',
    createdAt: NOW - 5 * DAY,
    pro: [
      {
        id: 'a009',
        author: 'u001',
        body: "Messi won the 2022 World Cup, the one trophy that eluded him for years. Combined with 8 Ballon d'Or awards, his legacy is complete in a way Ronaldo's is not.",
        upvotes: 0,
        replies: [],
      },
      {
        id: 'a010',
        author: 'u003',
        body: 'Messi spent his entire peak at one club and still dominated world football. His natural talent and creativity set him apart as a once-in-a-generation playmaker.',
        upvotes: 0,
        replies: [],
      },
    ],
    con: [
      {
        id: 'a011',
        author: 'u002',
        body: 'Ronaldo has scored 800+ career goals across multiple top leagues — La Liga, Premier League, Serie A. His consistency across different teams and styles is unmatched.',
        upvotes: 0,
        replies: [],
      },
      {
        id: 'a012',
        author: 'u004',
        body: 'Ronaldo won league titles in three different countries. Proving yourself in England, Spain, and Italy is a different challenge than spending 20 years at Barcelona.',
        upvotes: 0,
        replies: [],
      },
    ],
    poll: {
      options: [
        'Messi had the better career',
        'Ronaldo had the better career',
        'They are equal — different greatness',
      ],
      votes: {
        'Messi had the better career': [],
        'Ronaldo had the better career': [],
        'They are equal — different greatness': [],
      },
    },
    evidence: [
      { label: 'Ballon d\'Or all-time winners', url: 'https://en.wikipedia.org/wiki/Ballon_d%27Or' },
    ],
  },
  {
    id: 'd004',
    title: 'Is Serena Williams the Greatest Tennis Player of All Time?',
    description:
      "Serena won 23 Grand Slam singles titles and dominated women's tennis for two decades. But is she the greatest ever, or does the comparison extend beyond her era?",
    category: 'Tennis',
    tags: ['Serena Williams', 'Grand Slam', 'GOAT debate', "women's tennis"],
    author: 'u003',
    createdAt: NOW - 4 * DAY,
    pro: [
      {
        id: 'a013',
        author: 'u003',
        body: "23 Grand Slam singles titles, Olympic gold medals, and dominance spanning three decades. No women's player has combined longevity and peak performance at this level.",
        upvotes: 0,
        replies: [],
      },
      {
        id: 'a014',
        author: 'u001',
        body: 'Serena won titles on all surfaces and returned to win majors after pregnancy and serious health issues. Her resilience and mental strength are unparalleled.',
        upvotes: 0,
        replies: [],
      },
    ],
    con: [
      {
        id: 'a015',
        author: 'u004',
        body: "Margaret Court holds the all-time record with 24 Grand Slam titles. Steffi Graf's golden slam in 1988 — all four majors plus Olympic gold in one year — has never been replicated.",
        upvotes: 0,
        replies: [],
      },
      {
        id: 'a016',
        author: 'u002',
        body: "Comparing eras is inherently difficult. The depth and athleticism of today's tour is greater, but so is sports science and recovery support. The GOAT debate has no clean answer.",
        upvotes: 0,
        replies: [],
      },
    ],
    poll: {
      options: ['Yes, Serena is the GOAT', 'No — another player deserves it', 'Impossible to compare across eras'],
      votes: {
        'Yes, Serena is the GOAT': [],
        'No — another player deserves it': [],
        'Impossible to compare across eras': [],
      },
    },
    evidence: [
      {
        label: 'WTA all-time Grand Slam leaders',
        url: 'https://en.wikipedia.org/wiki/List_of_Grand_Slam_women%27s_singles_champions',
      },
    ],
  },
  {
    id: 'd005',
    title: "Is the NFL's Overtime Rule Fair?",
    description:
      "The NFL's overtime format has been revised multiple times, but critics say it still gives an unfair advantage to the team that wins the coin flip. Is the current rule the best solution?",
    category: 'NFL',
    tags: ['overtime', 'NFL rules', 'fairness', 'playoffs'],
    author: 'u004',
    createdAt: NOW - 2 * DAY,
    pro: [
      {
        id: 'a017',
        author: 'u004',
        body: 'The current playoff OT rule gives both teams a possession unless the first team scores a touchdown. This is a fair compromise that preserves sudden-death excitement.',
        upvotes: 0,
        replies: [],
      },
      {
        id: 'a018',
        author: 'u001',
        body: 'Defense is a legitimate part of the game. If your defense cannot stop one drive, losing in overtime is a fair outcome — both teams had 60 minutes to decide it.',
        upvotes: 0,
        replies: [],
      },
    ],
    con: [
      {
        id: 'a019',
        author: 'u002',
        body: 'Coin flip outcomes have determined conference championships and Super Bowl appearances. A random 50/50 chance should not influence who advances in a league of this caliber.',
        upvotes: 0,
        replies: [],
      },
      {
        id: 'a020',
        author: 'u003',
        body: "College football's alternating possession format ensures both offenses get equal opportunity. The NFL should adopt a similar system to remove luck from the equation entirely.",
        upvotes: 0,
        replies: [],
      },
    ],
    poll: {
      options: ['Current rule is fair', 'Both teams should always get a possession', 'Adopt the college format'],
      votes: {
        'Current rule is fair': [],
        'Both teams should always get a possession': [],
        'Adopt the college format': [],
      },
    },
    evidence: [
      {
        label: 'NFL overtime rules history',
        url: 'https://en.wikipedia.org/wiki/Overtime_in_American_football',
      },
    ],
  },
  {
    id: 'd006',
    title: 'Are Analytics Ruining How We Watch Sports?',
    description:
      'From launch angles in baseball to third-down conversion rates in football, analytics have transformed team strategy. But has optimization come at the cost of entertainment?',
    category: 'General',
    tags: ['analytics', 'sabermetrics', 'entertainment', 'strategy'],
    author: 'u002',
    createdAt: NOW - 1 * DAY,
    pro: [
      {
        id: 'a021',
        author: 'u002',
        body: 'Analytics improve competitive balance by helping smaller-market teams identify undervalued players. The Moneyball era democratized access to talent evaluation.',
        upvotes: 0,
        replies: [],
      },
      {
        id: 'a022',
        author: 'u004',
        body: 'Better data leads to better decisions, which produces closer games. A more level playing field is ultimately better for fans of every team, not just big-market franchises.',
        upvotes: 0,
        replies: [],
      },
    ],
    con: [
      {
        id: 'a023',
        author: 'u003',
        body: 'Baseball has become unwatchable for casual fans. Analytics-driven strikeout rates and defensive shifts removed the small-ball action that made games exciting for 100 years.',
        upvotes: 0,
        replies: [],
      },
      {
        id: 'a024',
        author: 'u001',
        body: 'Every NBA team now runs near-identical offenses optimized for corner threes and rim attacks. Analytics has homogenized playstyles, removing the strategic diversity that made the game beautiful.',
        upvotes: 0,
        replies: [],
      },
    ],
    poll: {
      options: ['Yes, analytics hurt the viewing experience', 'No, analytics make sports better', 'Depends on the sport'],
      votes: {
        'Yes, analytics hurt the viewing experience': [],
        'No, analytics make sports better': [],
        'Depends on the sport': [],
      },
    },
    evidence: [
      {
        label: 'MLB rule changes to counter analytics effects',
        url: 'https://www.mlb.com/official-information/umpires/rules',
      },
    ],
  },
]

const SEED_VOTES = {
  'd001_a001': ['u002', 'u003', 'u004'],
  'd001_a002': ['u001', 'u004'],
  'd001_a003': ['u001', 'u002'],
  'd001_a004': ['u003'],
  'd002_a005': ['u001', 'u003', 'u004'],
  'd002_a006': ['u001', 'u002'],
  'd002_a007': ['u002', 'u004'],
  'd002_a008': ['u003'],
}

export function initSeed() {
  if (getDebates().length > 0) return
  saveUsers(SEED_USERS)
  saveDebates(SEED_DEBATES)
  saveVotes(SEED_VOTES)
  setCurrentUser('u001')
  console.log('[seed] Storage initialized')
}

export function resetStorage() {
  localStorage.clear()
  initSeed()
  console.log('[seed] Storage reset and re-seeded')
}
