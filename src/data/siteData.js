/**
 * ============================================================================
 *  siteData.js — single source of truth for Khushi's birthday scrapbook.
 * ============================================================================
 */

import khushiPhoto from '../assets/khushi.jpg';
import bestiesFestive from '../assets/besties-festive.jpg';
import bestiesMeadow from '../assets/besties-meadow.jpg';

/* ---------------------------------------------------------------------------
 * 1. The people
 * ------------------------------------------------------------------------ */

export const person = {
  name: 'Khushi',
  shortName: 'Khushi',
  birthday: '18 December',
  birthdayMonth: 12,
  birthdayDay: 18,
  photo: khushiPhoto,
  photoAlt: 'A portrait of Khushi smiling in sunglasses and a red shirt',
};

export const sender = {
  name: 'Siddharth',
  signature: 'Your Best Friend, Siddharth',
};

/* ---------------------------------------------------------------------------
 * 2. Theme Quotes (verbatim platonic Lana Del Rey lyrics across routes)
 * ------------------------------------------------------------------------ */

export const themeQuotes = {
  intro: {
    lyric: "Chucky's makin' birthday cake",
    song: 'Blue Banisters',
  },
  countdown: {
    lyric: "Look at you, kids, you know you're the coolest — the world is yours and you can't refuse it.",
    song: 'Love',
  },
  transition: {
    lyric: 'Catch a wave and take in the sweetness.',
    song: 'Mariners Apartment Complex',
  },
  treasureHunt: {
    lyric: "Three white butterflies to know you're near.",
    song: 'Grandfather Please Stand On The Shoulders Of My Father...',
  },
  notFound: {
    lyric: 'Not all those who wander are lost.',
    song: 'Not All Who Wander Are Lost',
  },
};

/* ---------------------------------------------------------------------------
 * 3. The little letter (mini envelope on the home page)
 * ------------------------------------------------------------------------ */

export const littleLetter = {
  from: 'Siddharth',
  date: '18 · 12 · 2026',
  epigraph: {
    lyric: "What you don't tell no one, you can tell me.",
    song: 'Cherry Blossom',
  },
  greeting: `Hey ${person.name},`,
  paragraphs: [
    'Happy birthday! I hope this little note finds you smiling in that effortless way that makes every room feel brighter.',
    'Thank you for being the kindest, funniest, most dependable best friend anyone could ask for. You turn ordinary afternoons into stories worth keeping.',
    'May this year bring you calm mornings, loud laughter, big wins, and every little thing you have been quietly wishing for.',
  ],
  closing: 'Always in your corner,',
  signature: 'Siddharth',
};

/* ---------------------------------------------------------------------------
 * 4. The big fold-out letter (BookCanvas modal)
 * ------------------------------------------------------------------------ */

export const bigLetter = {
  coverTo: `Dear ${person.name}`,
  coverTitle: 'Happy Birthday!',
  coverSubtitle: "“Don't have to write me a letter / 'Cause I'll always be right here.” — Sweet Carolina",
  spreadPhoto: bestiesMeadow,
  spreadPhotoAlt: 'Illustrated portrait of Khushi and Siddharth in a sunny meadow',
  spreadQuote: {
    lyric: "Don't have to write me a letter / 'Cause I'll always be right here.",
    song: 'Sweet Carolina',
  },
  heading: 'To My Best Friend',
  paragraphs: [
    `Happy Birthday, ${person.name}!`,
    'From the day we became friends, you have been one of the brightest parts of my days. You bring warmth, honesty, and the best kind of energy into every conversation, and life is genuinely better with a friend like you around.',
    'On your birthday, I just want you to know how grateful I am for our friendship. Through every busy week, every inside joke, and every new chapter ahead, I will always be in your corner — cheering you on, having your back, and reminding you how capable you are.',
    'Here is to another year of great memories, effortless laughs, and watching you achieve everything you set your mind to. Happy Birthday, bestie!',
  ],
  closingQuote: {
    lyric: 'Withstanding all the time, changes, and seasons.',
    song: 'Yosemite',
  },
  signature: sender.signature,
};

/* ---------------------------------------------------------------------------
 * 5. The floating postcards page (/love-letter)
 * ------------------------------------------------------------------------ */

export const loveNotes = [
  {
    track: 'NOTE 01',
    lyric: 'I showed up for you, you showed up for me / We did it for the right reasons.',
    song: 'Yosemite',
    text: `Happy birthday, ${person.name}! Thank you for being the kind of friend who always shows up, no matter how busy life gets.`,
  },
  {
    track: 'NOTE 02',
    lyric: "Don't look too far, right where you are, that's where I am.",
    song: 'Mariners Apartment Complex',
    text: 'Whenever you need a rant session, a second opinion, or someone to hype you up, you know I am always one text away.',
  },
  {
    track: 'NOTE 03',
    lyric: 'We laugh about nothing as the summer gets cool.',
    song: 'Chemtrails Over The Country Club',
    text: 'Half of my favourite memories with you are just us laughing over completely ridiculous things that nobody else would understand.',
  },
  {
    track: 'NOTE 04',
    lyric: "And when you're scared / I'll be right here.",
    song: 'Cherry Blossom',
    text: 'No matter how big the challenge or how hectic the week feels, you never have to figure everything out on your own.',
  },
  {
    track: 'NOTE 05',
    lyric: "You've got us, we've got you.",
    song: 'Sweet Carolina',
    text: 'Here is to another year of easy conversations, great energy, and a friendship that only gets stronger with time.',
  },
];

/* ---------------------------------------------------------------------------
 * 6. Home page labels
 * ------------------------------------------------------------------------ */

export const home = {
  editionStamp: 'SIDE A · 18 DECEMBER COLLECTOR EDITION',
  heroQuote: {
    lyric: "Seasons may change / But we won't change / Isn't it sweet how we know that already?",
    song: 'Yosemite',
  },
  greeting: `Dear ${person.name}`,
  date: person.birthday,
  letterButton: `Read Your Letter`,
  candleButton: `Make a Wish`,
  notesButton: `Notes From ${sender.name}`,
  scrapbookLabel: 'Our Scrapbook',
};

/* ---------------------------------------------------------------------------
 * 7. Scrapbook: memories (6 Polaroid frames)
 * ------------------------------------------------------------------------ */

export const memories = [
  {
    title: 'Meadow Golden Hour',
    date: 'SIDE B · TRACK 01',
    lyric: "Seasons may change / But we won't change.",
    song: 'Yosemite',
    caption: 'Calm skies, easy conversations, and a friendship that stays steady through every season.',
    image: bestiesMeadow,
    imageAlt: 'Illustrated portrait of Khushi and Siddharth standing in a sunlit meadow',
    imageFit: 'cover',
    imagePosition: 'center 16%',
  },
  {
    title: 'Bestie Festive Energy',
    date: 'SIDE B · TRACK 02',
    lyric: 'You get ready, you get all dressed up / To go nowhere in particular.',
    song: 'Love',
    caption: 'All dressed up, warm lights, goofy poses, and the best kind of best-friend energy.',
    image: bestiesFestive,
    imageAlt: 'Illustrated portrait of Khushi and Siddharth in festive traditional outfits',
    imageFit: 'cover',
    imagePosition: 'center 14%',
  },
  {
    title: 'Main Character Frame',
    date: 'SIDE B · TRACK 03',
    lyric: 'Now my life is sweet like cinnamon.',
    song: 'Radio',
    caption: 'Confident, radiant, and completely unstoppable — carrying main-character energy everywhere you go.',
    image: '/main-character-close.jpg',
    imageAlt: 'Khushi wearing a teal and yellow traditional outfit',
    imageFit: 'cover',
    imagePosition: 'center 14%',
  },
  {
    title: 'A Little Daydream',
    date: 'SIDE B · TRACK 04',
    lyric: "There's something in the air... The beginning of something big happening.",
    song: 'Violets for Roses',
    caption: 'A bright little moment saved just for you — here is to everything exciting ahead this year.',
    image: '/a-little-daydream.webp',
    imageAlt: 'Khushi posing in her blue and green outfit',
    imageFit: 'cover',
    imagePosition: 'center 24%',
  },
  {
    title: 'Birthday Sparkle',
    date: 'SIDE B · TRACK 05',
    lyric: "That's how the light gets in / Then you're golden.",
    song: 'Kintsugi',
    caption: 'All dressed up and bringing warmth, grace, and genuine sparkle into every room.',
    image: '/birthday-sparkle.webp',
    imageAlt: 'Khushi smiling in a red traditional outfit',
    imageFit: 'cover',
    imagePosition: 'center 20%',
  },
  {
    title: 'Flower For You',
    date: 'SIDE B · TRACK 06',
    lyric: 'Winter to spring / Spring back to fall.',
    song: 'Yosemite',
    caption: 'A tiny bloom for the friend who brings good vibes and quiet kindness in every season.',
    image: '/flower-for-you.webp',
    imageAlt: 'A white plumeria flower with a yellow center held in a hand',
    imageFit: 'cover',
    imagePosition: 'center 66%',
  },
];

/* ---------------------------------------------------------------------------
 * 8. Scrapbook: reasons (6 flip-cards)
 * ------------------------------------------------------------------------ */

export const reasons = [
  {
    front: '01 · Unshakeable Loyalty',
    lyric: 'I showed up for you, you showed up for me.',
    song: 'Yosemite',
    back: 'You are the friend who always checks in, remembers the small details, and genuinely cares.',
  },
  {
    front: '02 · The Safe Vault',
    lyric: "What you don't tell no one, you can tell me.",
    song: 'Cherry Blossom',
    back: 'Talking to you is effortless — zero judgment, complete trust, and the best advice when it counts.',
  },
  {
    front: '03 · Pure Main-Character Spirit',
    lyric: "I'm the board, the lightning, the thunder.",
    song: 'Mariners Apartment Complex',
    back: 'You walk into every new chapter with quiet resilience and make big goals look completely achievable.',
  },
  {
    front: '04 · Gentle Warmth',
    lyric: 'To light up your night / With only my smile and nothing that burns.',
    song: 'Wildflower Wildfire',
    back: 'Your smile shows up before you even say a word and immediately makes the whole day lighter.',
  },
  {
    front: '05 · Best-Friend Verdict',
    lyric: "When you're right, you're right / Even when you're wrong.",
    song: 'Paris, Texas',
    back: 'Even in the silliest debates, you keep things hilarious and somehow win every argument anyway.',
  },
  {
    front: '06 · Unapologetically Yourself',
    lyric: "I'm not bored or unhappy, I'm still so strange and wild.",
    song: 'Chemtrails Over The Country Club',
    back: 'Never lose that quirky, fearless, completely original energy that makes you impossible to forget.',
  },
];

/* ---------------------------------------------------------------------------
 * 9. Scrapbook: wish jar (8 structured wishes)
 * ------------------------------------------------------------------------ */

export const wishes = [
  {
    lyric: 'Out of the black / Into the blue.',
    song: 'Get Free',
    text: 'May every heavy day clear out into bright skies, fresh starts, and calm peace of mind.',
  },
  {
    lyric: 'Change is a powerful thing, people are powerful beings.',
    song: 'Change',
    text: 'Wishing you bold new chapters and the confidence to outgrow anything that no longer fits.',
  },
  {
    lyric: "If you're ever stressed out, just dance in the night.",
    song: 'Sweet Carolina',
    text: 'May you always find music, good coffee, and a reason to shake off a long week.',
  },
  {
    lyric: 'I promise you, like, a million tomorrows.',
    song: 'Wildflower Wildfire',
    text: 'Here is to endless hangouts, late-night catch-ups, and a hundred more stories ahead.',
  },
  {
    lyric: "There's much to learn / And so much to see.",
    song: 'Cherry Blossom',
    text: 'Wishing you new places, inspiring people, and adventures that keep your eyes lit up.',
  },
  {
    lyric: "Just know this is your song / It'll live on and on, way past me and you.",
    song: 'Sweet Carolina',
    text: 'May this year feel like your favourite album on repeat — unforgettable from start to finish.',
  },
  {
    lyric: 'Finally / I’m crossing the threshold / From the ordinary world.',
    song: 'Get Free',
    text: 'May every door you knock on open into something even better than you imagined.',
  },
  {
    lyric: "There's a change gonna come... But whenever it does, we'll be here for it.",
    song: 'Change',
    text: 'Whatever this next year brings, you will always have your best friend cheering from the front row.',
  },
];

/* ---------------------------------------------------------------------------
 * 10. Scrapbook: page copy
 * ------------------------------------------------------------------------ */

export const scrapbook = {
  title: 'Our Scrapbook',
  intro:
    'Some friendships feel like a favourite vinyl record — warm, timeless, and worth replaying. Here is a collection of memories, notes, wishes, and keepsakes for your birthday.',
  footer: 'Pressed with care by Siddharth for his best friend Khushi — 18 December Collector Edition.',
};

/* ---------------------------------------------------------------------------
 * 11. Interactive Birthday Candle & Private Wish Time-Capsule
 * ------------------------------------------------------------------------ */

export const candleRitual = {
  eyebrow: 'SIDE A · BIRTHDAY WISH RITUAL',
  title: `Make a Birthday Wish, ${person.name}`,
  instructionLit: 'Close your eyes, make a wish, and hold the button below (or tap once) to blow out your candle.',
  instructionOut: 'Candle blown out! Seal a personal wish or goal into your birthday time-capsule below.',
  quote: {
    lyric: "Look at you, kids, you know you're the coolest — the world is yours and you can't refuse it.",
    song: 'Love',
  },
  placeholder: 'Write a secret birthday wish or a goal for the year ahead (stored privately on your device)...',
};

/* ---------------------------------------------------------------------------
 * 12. Gold-Foil Scratch-Off Best-Friend Collector Pass
 * ------------------------------------------------------------------------ */

export const goldenTicket = {
  kicker: 'SIDE B · 04 — GOLD FOIL COLLECTOR PASS',
  title: 'Scratch-off birthday voucher',
  subtitle: 'Rub the gilded foil with your cursor or finger to reveal your best-friend pass.',
  foilTitle: '18 DECEMBER · GILDED FOIL SEAL',
  foilHint: 'Drag across foil to scratch · or tap Reveal Pass',
  passCode: 'PASS NO. 1812-KHUSHI',
  passHeading: 'All-Access Best Friend Pass',
  passPerks: [
    'Unlimited zero-judgment rant sessions & hype speeches',
    'Spontaneous hangout, snack run, or celebratory treat on demand',
    '24/7 reliable backup whenever life gets chaotic',
  ],
  passQuote: {
    lyric: "You've got us, we've got you.",
    song: 'Sweet Carolina',
  },
  signedBy: `Issued & Guaranteed by ${sender.name}`,
};

/* ---------------------------------------------------------------------------
 * 13. Keepsake Pinboard Hidden Liner Notes
 * ------------------------------------------------------------------------ */

export const keepsakeNotes = {
  '18 DEC Vinyl Pressing': 'Track 01 on the turntable — pressed specifically to celebrate December 18.',
  'Crimson Rose': 'A classic vintage bloom for a friend who brings grace and warmth everywhere.',
  'Cherry Blossom Sprig': 'Inspired by "Cherry Blossom" — a reminder that you never have to carry heavy weeks alone.',
  'Pressed Botanicals': 'Saved between the pages for calm days, good coffee, and quiet peace of mind.',
  "Khushi's Mixtape": 'Every road trip, inside joke, and celebratory playlist rolled into one cassette.',
  'Coastal Butterfly': 'A nod to the three hidden white butterflies scattered across your birthday archive.',
  'Coastal Wave Stamp': 'First-class coastal airmail — delivering good energy all year round.',
  'Wild Lavender': 'For restful evenings, bright mornings, and a year that unfolds effortlessly.',
};
