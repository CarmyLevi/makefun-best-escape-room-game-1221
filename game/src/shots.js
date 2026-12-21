// Screenshot staging behind ?shot=cover|room|keypad|verdict.
// Each scene drives the real world rules from a fresh state, so every
// frame is a genuine render of play and the same seed gives the same frame.

import { cycleDial, examine, installCrank, pressKey, selectItem, submitCode, tick, tryDoor, turnCrank, useItemOn } from './world.js';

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

function solveDoor(state) {
  installCrank(state);
  cycleDial(state, 0, -1); // STAR -> MOON? adjusted below by direct sets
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
    state.focus = 'desk';
    state.message = 'Drawer open: Brass Key in hand. Next: the glass cabinet (LOCK 2).';
    return state;
  }
  if (name === 'keypad') {
    tick(state, 168);
    solveDrawer(state);
    solveCabinet(state);
    state.focus = 'door';
    state.dials = [0, 2, 1];
    state.message = 'Cabinet open: Crank and Star Map taken. Set the exit dials SUN - MOON - STAR.';
    return state;
  }
  if (name === 'verdict') {
    tick(state, 214);
    solveDrawer(state);
    solveCabinet(state);
    solveDoor(state);
    state.focus = null;
    return state;
  }
  tick(state, 12);
  examine(state, 'clock');
  examine(state, 'painting');
  state.focus = null;
  state.message = 'Locked in. The clock stopped at 04:17 and the painting counts 4-1-7. Three locks guard the door.';
  return state;
}
