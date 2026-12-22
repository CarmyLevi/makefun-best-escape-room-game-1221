// Pure escape-room rules for The Clockwork Conservatory v2. No DOM access:
// the browser shell and the Node test both drive this same state machine.
// Five chained locks: drawer keypad, glass cabinet, moon-fern watering
// order, telescope crystal lens, exit dials + crank.
// Score is asserted in tests: base 500 + 300 per lock + time bonus
// (600 - escape seconds) + 250 no-hint bonus - 25 per wrong try.

import { CRANK_TURNS_NEEDED, DIAL_SYMBOLS, DIAL_TARGET, DRAWER_CODE, EXAMINE_TEXT, WATER_ORDER, hintForStage } from './clues.js';

export const STALL_SECONDS = 40;
export const STALL_WRONG_STREAK = 3;

export const SCORE_BASE = 500;
export const SCORE_PER_LOCK = 300;
export const SCORE_TIME_BONUS_MAX = 600;
export const SCORE_NO_HINT_BONUS = 250;
export const SCORE_WRONG_PENALTY = 25;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed) {
  return {
    seed: seed >>> 0,
    elapsed: 0,
    lastProgressAt: 0,
    locks: { drawer: false, cabinet: false, ferns: false, telescope: false, door: false },
    inventory: [],
    selectedItem: null,
    keypadBuffer: '',
    dials: [2, 0, 1],
    canFilled: false,
    watered: [],
    lensInstalled: false,
    crankInstalled: false,
    crankTurns: 0,
    wrongAttempts: 0,
    wrongStreak: 0,
    hintsUsed: 0,
    hintLevel: 0,
    hintText: '',
    examined: {},
    codexSolved: { code: false, cabinet: false, ferns: false, telescope: false, dials: false },
    focus: null,
    message: 'Locked in the Clockwork Conservatory. Five locks guard the exit.',
    escaped: false,
    escapeTime: 0,
  };
}

export function locksOpen(state) {
  return Object.values(state.locks).filter(Boolean).length;
}

export function stageIndex(state) {
  if (!state.locks.drawer) return 0;
  if (!state.locks.cabinet) return 1;
  if (!state.locks.ferns) return 2;
  if (!state.locks.telescope) return 3;
  return 4;
}

function progress(state, message) {
  state.lastProgressAt = state.elapsed;
  state.wrongStreak = 0;
  state.hintText = '';
  state.hintLevel = 0;
  state.message = message;
}

function fail(state, message) {
  state.wrongAttempts += 1;
  state.wrongStreak += 1;
  state.message = message;
}

export function tick(state, dtSeconds) {
  if (!state.escaped) state.elapsed += Math.max(0, dtSeconds);
  return state;
}

export function examine(state, hotspotId) {
  const text = EXAMINE_TEXT[hotspotId];
  if (!text) return state;
  state.examined[hotspotId] = true;
  if (hotspotId === 'desk') state.focus = 'desk';
  else if (hotspotId === 'door') state.focus = 'door';
  else if (hotspotId === 'telescope') state.focus = 'telescope';
  state.message = text;
  if (!state.locks.drawer && state.examined.clock && state.examined.painting) {
    state.message += ' Two clues agree: the desk keypad takes 4 digits.';
  }
  if (state.locks.cabinet && !state.locks.ferns && hotspotId === 'books') {
    state.message += ' The Star Map names the sky order: SUN, MOON, STAR.';
  }
  if (state.locks.telescope && !state.locks.door && (hotspotId === 'telescope' || hotspotId === 'carpet')) {
    state.message += ' The Star Map says the same. The door dials are next.';
  }
  return state;
}

export function pressKey(state, digit) {
  if (state.locks.drawer) {
    state.message = 'The drawer is already open. LOCK 1 is solved.';
    return state;
  }
  if (!/^[0-9]$/.test(digit)) return state;
  if (state.keypadBuffer.length < 4) state.keypadBuffer += digit;
  state.focus = 'desk';
  state.message = 'Keypad: ' + state.keypadBuffer.padEnd(4, '-');
  return state;
}

export function backspaceKey(state) {
  state.keypadBuffer = state.keypadBuffer.slice(0, -1);
  state.message = 'Keypad: ' + state.keypadBuffer.padEnd(4, '-');
  return state;
}

export function submitCode(state) {
  if (state.locks.drawer) return state;
  if (state.keypadBuffer === DRAWER_CODE) {
    state.locks.drawer = true;
    state.codexSolved.code = true;
    state.inventory.push('brass-key', 'note');
    state.selectedItem = 'brass-key';
    progress(state, 'Click! Drawer open. You take the Brass Key and a gardener note. LOCK 1 OPEN.');
  } else {
    fail(state, 'The keypad buzzes red. Wrong code. Look again at the clock and the painting.');
  }
  state.keypadBuffer = '';
  return state;
}

export function selectItem(state, itemId) {
  if (!state.inventory.includes(itemId)) return state;
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  state.message = state.selectedItem ? 'Selected: ' + itemId + '. Now click where to use it.' : 'Nothing selected.';
  return state;
}

export function fillCan(state) {
  if (!state.inventory.includes('watering-can')) {
    state.message = 'You need the Watering Can first. It is locked in the glass cabinet.';
    return state;
  }
  if (state.canFilled) {
    state.message = 'The watering can is already full of moonlit water.';
    return state;
  }
  state.canFilled = true;
  state.selectedItem = 'watering-can';
  progress(state, 'You fill the watering can at the rain barrel. Now water the ferns in sky order.');
  return state;
}

export function waterPlanter(state, which) {
  if (state.locks.ferns) {
    state.message = 'The moon orchid already bloomed. LOCK 3 is solved.';
    return state;
  }
  if (!state.inventory.includes('watering-can')) {
    state.message = 'The ferns are dry, but you have nothing to water them with yet.';
    return state;
  }
  if (!state.canFilled) {
    state.message = 'The watering can is empty. Fill it at the rain barrel under the window.';
    return state;
  }
  const expected = WATER_ORDER[state.watered.length];
  if (which !== expected) {
    state.watered = [];
    fail(state, 'The ferns shiver and close. Wrong order: the beds reset. The sky names SUN first.');
    return state;
  }
  state.watered.push(which);
  if (state.watered.length === WATER_ORDER.length) {
    state.locks.ferns = true;
    state.codexSolved.ferns = true;
    state.inventory.push('crystal-lens');
    state.selectedItem = 'crystal-lens';
    progress(state, 'SUN, MOON, STAR watered. The moon orchid blooms and drops a Crystal Lens. LOCK 3 OPEN.');
  } else {
    progress(state, 'The ' + which.toUpperCase() + ' fern unfurls, glowing. Watered ' + state.watered.length + ' of 3.');
  }
  return state;
}

export function installLens(state) {
  if (!state.inventory.includes('crystal-lens')) {
    state.message = 'The telescope lens is cracked. You need a clear crystal lens first.';
    return state;
  }
  if (state.lensInstalled) {
    state.message = 'The Crystal Lens is already fitted. Press COUNT STARS.';
    state.focus = 'telescope';
    return state;
  }
  state.lensInstalled = true;
  state.selectedItem = null;
  state.focus = 'telescope';
  progress(state, 'Crystal Lens clicks into the telescope. The stars snap into focus. Count them.');
  return state;
}

export function countStars(state) {
  if (state.locks.telescope) {
    state.message = 'Already counted: 3 bright stars. LOCK 4 is solved.';
    return state;
  }
  if (!state.lensInstalled) {
    state.message = 'Cloudy glass. Fit the Crystal Lens before you can count anything.';
    return state;
  }
  state.locks.telescope = true;
  state.codexSolved.telescope = true;
  state.inventory.push('crank');
  state.selectedItem = 'crank';
  progress(state, 'Three bright stars: SUN, MOON, STAR. A base compartment springs open: Crank Handle. LOCK 4 OPEN.');
  return state;
}

export function useItemOn(state, itemId, targetId) {
  if (itemId === 'brass-key' && targetId === 'cabinet') {
    if (state.locks.cabinet) {
      state.message = 'The glass cabinet is already open. LOCK 2 is solved.';
      return state;
    }
    state.locks.cabinet = true;
    state.codexSolved.cabinet = true;
    state.inventory.push('watering-can', 'star-map');
    state.selectedItem = 'watering-can';
    progress(state, 'The Brass Key turns. Cabinet open: Watering Can and Star Map taken. LOCK 2 OPEN.');
    return state;
  }
  if (itemId === 'watering-can' && targetId === 'barrel') return fillCan(state);
  if (itemId === 'watering-can' && targetId.startsWith('planter-')) {
    return waterPlanter(state, targetId.slice('planter-'.length));
  }
  if (itemId === 'crystal-lens' && targetId === 'telescope') return installLens(state);
  if (itemId === 'crank' && targetId === 'door') return installCrank(state);
  if (itemId === 'star-map') {
    state.message = 'Star Map: SUN, then MOON, then STAR. Water the ferns so, set the dials so, turn the crank three times.';
    return state;
  }
  if (itemId === 'note') {
    state.message = 'Gardener note: "Water the moon ferns in the order the sky names."';
    return state;
  }
  state.message = 'That does not fit there. Try another target.';
  return state;
}

export function installCrank(state) {
  if (!state.inventory.includes('crank')) {
    state.message = 'You need the Crank Handle first. It hides behind the telescope lens.';
    return state;
  }
  if (state.crankInstalled) {
    state.message = 'The crank is already installed in the door socket.';
    return state;
  }
  state.crankInstalled = true;
  state.selectedItem = null;
  progress(state, 'Crank installed in the door socket. Now set the dials and turn it.');
  return state;
}

export function cycleDial(state, dialIndex, direction) {
  if (state.locks.door) return state;
  const step = direction >= 0 ? 1 : DIAL_SYMBOLS.length - 1;
  state.dials[dialIndex] = (state.dials[dialIndex] + step) % DIAL_SYMBOLS.length;
  state.focus = 'door';
  state.message = 'Dials: ' + state.dials.map((d) => DIAL_SYMBOLS[d]).join(' - ');
  return state;
}

export function turnCrank(state) {
  if (!state.crankInstalled) {
    state.message = 'The socket is empty. Install the Crank Handle first.';
    return state;
  }
  if (state.locks.door) return state;
  state.crankTurns += 1;
  state.message = 'The crank turns with a deep tick. Turns: ' + state.crankTurns + ' of ' + CRANK_TURNS_NEEDED + '.';
  return state;
}

export function dialsCorrect(state) {
  return state.dials.every((value, index) => value === DIAL_TARGET[index]);
}

export function tryDoor(state) {
  if (state.locks.door) return state;
  if (!state.crankInstalled) {
    fail(state, 'The door will not move: the crank socket is empty.');
    return state;
  }
  if (!dialsCorrect(state)) {
    fail(state, 'Gears grind and reset. The dial order is wrong. Check the Star Map.');
    return state;
  }
  if (state.crankTurns < CRANK_TURNS_NEEDED) {
    state.message = 'The dials are right, but the mechanism needs ' + (CRANK_TURNS_NEEDED - state.crankTurns) + ' more crank turn(s).';
    return state;
  }
  state.locks.door = true;
  state.codexSolved.dials = true;
  state.escaped = true;
  state.escapeTime = state.elapsed;
  progress(state, 'Sun, Moon, Star align. The door swings open. You escaped the Clockwork Conservatory!');
  return state;
}

export function hintAvailable(state) {
  if (state.escaped) return false;
  return state.elapsed - state.lastProgressAt >= STALL_SECONDS || state.wrongStreak >= STALL_WRONG_STREAK;
}

export function requestHint(state) {
  if (!hintAvailable(state)) {
    state.message = 'Hint unlocks when you stall: 40 seconds without progress, or 3 wrong tries in a row.';
    return state;
  }
  state.hintLevel = Math.min(2, state.hintLevel + 1);
  state.hintsUsed += 1;
  state.hintText = hintForStage(stageIndex(state), state.hintLevel).text;
  state.message = 'Hint level ' + state.hintLevel + ': ' + state.hintText;
  return state;
}

export function computeScore(state) {
  const lockBonus = locksOpen(state) * SCORE_PER_LOCK;
  const timeBonus = Math.max(0, SCORE_TIME_BONUS_MAX - Math.floor(state.escapeTime || state.elapsed));
  const noHintBonus = state.hintsUsed === 0 ? SCORE_NO_HINT_BONUS : 0;
  const penalty = state.wrongAttempts * SCORE_WRONG_PENALTY;
  return {
    base: SCORE_BASE,
    lockBonus,
    locks: locksOpen(state),
    timeBonus,
    noHintBonus,
    penalty,
    total: SCORE_BASE + lockBonus + timeBonus + noHintBonus - penalty,
  };
}

export function nextStepText(state) {
  if (state.escaped) return 'Escaped. Play again to beat your time.';
  if (!state.locks.drawer) return 'Next: find the 4-digit drawer code.';
  if (!state.locks.cabinet) return 'Next: use the Brass Key on the glass cabinet.';
  if (!state.canFilled && !state.locks.ferns) return 'Next: fill the can at the rain barrel.';
  if (!state.locks.ferns) return 'Next: water SUN, then MOON, then STAR fern.';
  if (!state.lensInstalled) return 'Next: fit the Crystal Lens in the telescope.';
  if (!state.locks.telescope) return 'Next: count the stars through the telescope.';
  if (!state.crankInstalled) return 'Next: install the crank in the door socket.';
  if (!dialsCorrect(state)) return 'Next: set dials SUN - MOON - STAR.';
  if (state.crankTurns < CRANK_TURNS_NEEDED) return 'Next: turn the crank ' + (CRANK_TURNS_NEEDED - state.crankTurns) + ' more time(s).';
  return 'Next: open the exit door.';
}
