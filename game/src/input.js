// Mouse and keyboard input for The Clockwork Conservatory.
// Clicks hit-test hotspots, panels and inventory slots, then call the
// pure world rules so every interaction gets instant visual feedback.

import { HOTSPOTS, VIEW } from './config.js';
import { UI_RECTS } from './render.js';
import { backspaceKey, cycleDial, examine, installCrank, pressKey, requestHint, selectItem, submitCode, tryDoor, turnCrank, useItemOn } from './world.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function toLogical(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

export function hoverAt(x, y) {
  for (const spot of HOTSPOTS) if (inside(x, y, spot)) return spot.id;
  return null;
}

export function handleClick(state, x, y) {
  if (inside(x, y, UI_RECTS.hintButton)) {
    requestHint(state);
    return state;
  }
  if (state.focus === 'desk') {
    for (const btn of UI_RECTS.keypadButtons) {
      if (!inside(x, y, btn)) continue;
      if (btn.label === 'OK') submitCode(state);
      else if (btn.label === 'C') backspaceKey(state);
      else pressKey(state, btn.label);
      return state;
    }
  }
  if (state.focus === 'door') {
    for (const btn of UI_RECTS.dialButtons) {
      if (inside(x, y, btn)) { cycleDial(state, btn.dial, btn.dir); return state; }
    }
    if (inside(x, y, UI_RECTS.crankButton)) {
      if (state.crankInstalled) turnCrank(state);
      else installCrank(state);
      return state;
    }
    if (inside(x, y, UI_RECTS.doorButton)) { tryDoor(state); return state; }
  }
  for (let i = 0; i < UI_RECTS.inventorySlots.length; i += 1) {
    if (inside(x, y, UI_RECTS.inventorySlots[i]) && state.inventory[i]) {
      selectItem(state, state.inventory[i]);
      return state;
    }
  }
  for (const spot of HOTSPOTS) {
    if (!inside(x, y, spot)) continue;
    if (state.selectedItem) {
      useItemOn(state, state.selectedItem, spot.id);
      if (spot.id === 'cabinet' || spot.id === 'door') state.focus = spot.id === 'door' ? 'door' : state.focus;
      return state;
    }
    examine(state, spot.id);
    return state;
  }
  state.focus = null;
  return state;
}

export function handleKey(state, key) {
  if (key === 'Escape') { state.focus = null; return state; }
  if (key === 'h' || key === 'H') { requestHint(state); return state; }
  if (state.focus === 'desk') {
    if (/^[0-9]$/.test(key)) pressKey(state, key);
    else if (key === 'Enter') submitCode(state);
    else if (key === 'Backspace') backspaceKey(state);
    return state;
  }
  if (state.focus === 'door') {
    if (key === 'ArrowLeft') cycleDial(state, 0, -1);
    else if (key === 'ArrowRight') cycleDial(state, 0, 1);
    else if (key === 'ArrowDown') cycleDial(state, 1, 1);
    else if (key === 'ArrowUp') cycleDial(state, 2, 1);
    else if (key === 'Enter') tryDoor(state);
    else if (key === ' ') turnCrank(state);
    return state;
  }
  if (key === '1') state.focus = 'desk';
  if (key === '2') state.focus = 'door';
  if (key === 'Tab') state.focus = state.focus === 'desk' ? 'door' : 'desk';
  return state;
}
