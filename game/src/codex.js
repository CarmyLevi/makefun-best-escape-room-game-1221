// Codex panel logic (v2, five clues): which entries are solved or locked.
// The renderer draws these rows so the clue depth is visible at a glance:
// solved count always equals locks open, checked by the Node test.

import { CODEX_ENTRIES } from './clues.js';
import { locksOpen, nextStepText } from './world.js';

export function codexRows(state) {
  return CODEX_ENTRIES.map((entry) => {
    const solved = Boolean(state.codexSolved[entry.id]);
    return {
      id: entry.id,
      title: entry.title,
      status: solved ? 'SOLVED' : 'LOCKED',
      text: solved ? entry.solvedText : entry.lockedText,
    };
  });
}

export function codexSummary(state) {
  const rows = codexRows(state);
  const solvedCount = rows.filter((row) => row.status === 'SOLVED').length;
  return {
    solvedCount,
    total: CODEX_ENTRIES.length,
    percent: Math.round((solvedCount / CODEX_ENTRIES.length) * 100),
    locks: locksOpen(state),
    totalLocks: 5,
    nextStep: nextStepText(state),
  };
}
