// Codex panel logic: which clue entries are solved, locked or in progress.
// The renderer draws these rows so the clue depth is visible at a glance.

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
  const solvedCount = codexRows(state).filter((row) => row.status === 'SOLVED').length;
  return {
    solvedCount,
    total: CODEX_ENTRIES.length,
    percent: Math.round((solvedCount / CODEX_ENTRIES.length) * 100),
    locks: locksOpen(state),
    nextStep: nextStepText(state),
  };
}
