// Clue chain data for The Clockwork Conservatory v2.
// Five locks chain logically: clock + painting give the keypad code, the
// drawer gives the brass key, the cabinet gives the watering can and star
// map, watering the ferns SUN-MOON-STAR blooms the crystal lens, the lens
// in the telescope reveals the crank, and the dials + crank open the exit.
// SUN-MOON-STAR is corroborated four ways: star map, carpet, telescope
// ring, and the three fern planters, so no step needs guessing.

export const DRAWER_CODE = '0417';

export const DIAL_SYMBOLS = ['SUN', 'MOON', 'STAR'];
export const DIAL_TARGET = [0, 1, 2]; // SUN, MOON, STAR
export const CRANK_TURNS_NEEDED = 3;
export const WATER_ORDER = ['sun', 'moon', 'star'];
export const TOTAL_LOCKS = 5;

export const ITEMS = {
  'brass-key': { name: 'Brass Key', short: 'KEY', blurb: 'Heavy brass key from the desk drawer.' },
  note: { name: 'Gardener Note', short: 'NOTE', blurb: 'Water the moon ferns in the order the sky names.' },
  'watering-can': { name: 'Watering Can', short: 'CAN', blurb: 'Fill it at the rain barrel, then water the ferns.' },
  'star-map': { name: 'Star Map', short: 'MAP', blurb: 'Chart: SUN, then MOON, then STAR. Turn the crank three times.' },
  'crystal-lens': { name: 'Crystal Lens', short: 'LENS', blurb: 'Bloomed from the moon orchid. Fits the telescope.' },
  crank: { name: 'Crank Handle', short: 'CRANK', blurb: 'Iron crank hidden in the telescope base.' },
};

export const EXAMINE_TEXT = {
  clock: 'The wall clock stopped at 04:17. Its hands point at 4, then 1, then 7.',
  painting: 'Painting: four orchids, one moon, seven stars. Title plate: "4 - 1 - 7".',
  window: 'A locked arched window. Moonlight falls on the rain barrel below it. No way out here.',
  books: 'Botany books. A pressed orchid marks a page: "Moon ferns bloom only when watered in sky order."',
  telescope: 'The telescope lens is cracked and cloudy. Its brass ring reads SUN, MOON, STAR. LOCK 4 needs a clear lens.',
  barrel: 'A rain barrel under the window, full of moonlit water. A watering can would fill here.',
  'planter-sun': 'SUN fern in a brass planter. Dry soil, curled fronds. It wants water first, says the star map.',
  'planter-moon': 'MOON fern in a silver planter. A pale orchid bud sleeps in its centre.',
  'planter-star': 'STAR fern in a copper planter. Tiny white buds like stars.',
  carpet: 'A round carpet woven with a sun, a crescent moon and a star in a ring: the same order as the star chart.',
  desk: 'A desk with a locked drawer. A 4-digit keypad guards it. LOCK 1.',
  cabinet: 'A glass cabinet with a brass keyhole. Inside: a watering can and a rolled star map. LOCK 2.',
  door: 'The exit door has three symbol dials and an empty crank socket. LOCK 5.',
};

export const CODEX_ENTRIES = [
  {
    id: 'code',
    title: 'Clue 1 - Stopped Hour',
    lockedText: 'Something still tells the time it stopped.',
    solvedText: 'Clock 04:17 + painting 4-1-7 = code 0417.',
  },
  {
    id: 'cabinet',
    title: 'Clue 2 - Brass Key',
    lockedText: 'The drawer holds more than paper.',
    solvedText: 'Brass Key: cabinet gave Can + Star Map.',
  },
  {
    id: 'ferns',
    title: 'Clue 3 - Moon Ferns',
    lockedText: 'Dry ferns wait for sky-order water.',
    solvedText: 'Watered SUN-MOON-STAR: orchid gave Lens.',
  },
  {
    id: 'telescope',
    title: 'Clue 4 - Crystal Lens',
    lockedText: 'A cloudy telescope hides its secret.',
    solvedText: 'Lens in telescope: star count freed Crank.',
  },
  {
    id: 'dials',
    title: 'Clue 5 - Sky Order',
    lockedText: 'Map, carpet and ring agree on an order.',
    solvedText: 'SUN-MOON-STAR + 3 crank turns: escaped.',
  },
];

export const HINTS = [
  { level: 1, text: 'Look at what stopped, and what hangs beside it. Count what the painting shows.' },
  { level: 2, text: 'Clock shows 04:17 and the painting counts 4-1-7. Enter 0417 on the desk keypad.' },
  { level: 1, text: 'Something you carry fits the glass cabinet keyhole.' },
  { level: 2, text: 'Select the Brass Key in your inventory, then click the glass cabinet.' },
  { level: 1, text: 'The star map names an order. The ferns are thirsty and the barrel is full.' },
  { level: 2, text: 'Fill the can at the rain barrel, then water SUN fern, MOON fern, STAR fern.' },
  { level: 1, text: 'What bloomed is clear as glass. Something cloudy needs it.' },
  { level: 2, text: 'Select the Crystal Lens, click the telescope, then press COUNT STARS.' },
  { level: 1, text: 'The star map names an order, and the door wants a handle turned.' },
  { level: 2, text: 'Install the crank, set dials SUN - MOON - STAR, turn the crank 3 times, open the door.' },
];

export function hintForStage(stageIndex, level) {
  const base = stageIndex * 2 + (level >= 2 ? 1 : 0);
  return HINTS[Math.min(base, HINTS.length - 1)];
}
