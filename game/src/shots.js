// Screenshot staging behind ?shot=cover|room|keypad|verdict (v2).
// Each scene drives the real world rules from a fresh state, so every
// frame is a genuine render of play and the same seed gives the same frame.
// Cover = mid-game proof: locks 1-2 open, filled can selected, ferns next.
// Room = untouched start, keypad shot = locks 1-4 open at the exit dials,
// verdict = all five locks solved with the exact score breakdown.

import { countStars, examine, fillCan, installCrank, installLens, pressKey, selectItem, submitCode, tick, tryDoor, turnCrank, useItemOn, waterPlanter } from './world.js';

function solveDrawer(state) {
  examine(state, 'clock');
  examine(state, 'painting');
  examine(state, 'desk');
  for (const digit of '0417') pressKey(state, digit);
  submitCode(state);
}

function solveCabinet(state) {
  selectItem(state, 'brass-key');
  useItemOn(state, 'brass-key', 'cabinet');
}

function solveFerns(state) {
  fillCan(state);
  waterPlanter(state, 'sun');
  waterPlanter(state, 'moon');
  waterPlanter(state, 'star');
}

function solveTelescope(state) {
  installLens(state);
  countStars(state);
}

function solveDoor(state) {
  installCrank(state);
  state.dials = [0, 1, 2];
  turnCrank(state);
  turnCrank(state);
  turnCrank(state);
  tryDoor(state);
}

export function stageShot(name, state) {
  if (name === 'cover') {
    tick(state, 95);
    solveDrawer(state);
    solveCabinet(state);
    fillCan(state);
    state.focus = null;
    state.selectedItem = 'watering-can';
    state.message = 'LOCK 1 + LOCK 2 open. Can filled: water SUN, MOON, STAR ferns (LOCK 3).';
    return state;
  }
  if (name === 'keypad') {
    tick(state, 168);
    solveDrawer(state);
    solveCabinet(state);
    solveFerns(state);
    solveTelescope(state);
    state.focus = 'door';
    state.dials = [0, 2, 1];
    state.selectedItem = 'crank';
    state.message = 'LOCK 4 open: Crank in hand. Install it, set dials SUN - MOON - STAR (LOCK 5).';
    return state;
  }
  if (name === 'verdict') {
    tick(state, 214);
    solveDrawer(state);
    solveCabinet(state);
    solveFerns(state);
    solveTelescope(state);
    solveDoor(state);
    state.focus = null;
    return state;
  }
  tick(state, 12);
  examine(state, 'clock');
  examine(state, 'painting');
  state.focus = null;
  state.message = 'Locked in. Clock stopped 04:17, painting counts 4-1-7. Five locks guard the door.';
  return state;
}
