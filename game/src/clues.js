// Clue chain data for The Clockwork Conservatory.
// Three locks chain logically: painting + clock give the keypad code, the
// drawer gives the brass key, the cabinet gives the crank and the star map,
// and the star map plus the clock hands give the exit dial order.

export const DRAWER_CODE = '0417';

export const DIAL_SYMBOLS = ['SUN', 'MOON', 'STAR'];
export const DIAL_TARGET = [0, 1, 2]; // SUN, MOON, STAR
export const CRANK_TURNS_NEEDED = 3;

export const ITEMS = {
  'brass-key': { name: 'Brass Key', short: 'KEY', blurb: 'Heavy brass key from the desk drawer.' },
  crank: { name: 'Crank Handle', short: 'CRANK', blurb: 'Iron crank from the glass cabinet.' },
  'star-map': { name: 'Star Map', short: 'MAP', blurb: 'Chart: SUN, then MOON, then STAR. Turn the crank three times.' },
  note: { name: 'Gardener Note', short: 'NOTE', blurb: 'The drawer code hides where time stopped.' },
};

export const EXAMINE_TEXT = {
  clock: 'The wall clock stopped at 04:17. Its hands point at 4, then 1, then 7.',
  painting: 'Painting: four orchids, one moon, seven stars. Title plate: "4 - 1 - 7".',
  window: 'A locked arched window. Night sky, one bright moon. No way out here.',
  books: 'Botany books. A pressed orchid marks a page about clockwork gardens.',
  telescope: 'The telescope aims at a brass star chart ring: SUN, MOON, STAR engraved in order. The exit dials must agree.',
  fern: 'A lush fern in a brass pot. Something glints in the soil: a spare screw, not needed for the locks.',
  carpet: 'A round carpet woven with a sun, a crescent moon and a star in a ring: the same order as the star chart.',
  desk: 'A desk with a locked drawer. A 4-digit keypad guards it. LOCK 1.',
  cabinet: 'A glass cabinet with a brass keyhole. Inside: a crank and a rolled star map. LOCK 2.',
  door: 'The exit door has three symbol dials and an empty crank socket. LOCK 3.',
};

export const CODEX_ENTRIES = [
  {
    id: 'code',
    title: 'Clue 1 - The Stopped Hour',
    lockedText: 'Something in this room still tells the time it stopped.',
    solvedText: 'Clock 04:17 + painting 4-1-7 gave drawer code 0417.',
  },
  {
    id: 'cabinet',
    title: 'Clue 2 - The Brass Key',
    lockedText: 'The drawer holds more than paper.',
    solvedText: 'Brass Key opened the glass cabinet: Crank + Star Map inside.',
  },
  {
    id: 'dials',
    title: 'Clue 3 - Sun, Moon, Star',
    lockedText: 'The star map and the clock hands agree on an order.',
    solvedText: 'SUN-MOON-STAR + 3 crank turns: door open.',
  },
];

export const HINTS = [
  {
    level: 1,
    text: 'Look at what stopped, and what hangs beside it. Count what the painting shows.',
  },
  {
    level: 2,
    text: 'Clock shows 04:17 and the painting counts 4-1-7. Enter 0417 on the desk keypad.',
  },
  {
    level: 1,
    text: 'Something you carry fits the glass cabinet keyhole.',
  },
  {
    level: 2,
    text: 'Select the Brass Key in your inventory, then click the glass cabinet.',
  },
  {
    level: 1,
    text: 'The star map names an order, and the door wants a handle turned.',
  },
  {
    level: 2,
    text: 'Install the crank, set dials to SUN - MOON - STAR, turn the crank 3 times, then open the door.',
  },
];

export function hintForStage(stageIndex, level) {
  const base = stageIndex * 2 + (level >= 2 ? 1 : 0);
  return HINTS[Math.min(base, HINTS.length - 1)];
}
