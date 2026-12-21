// Canvas renderer for The Clockwork Conservatory.
// Draws one greenhouse-observatory room in a single frame: wall clock,
// painting, desk keypad, glass cabinet, exit dials, inventory and codex.

import { CODEX_PANEL, COLORS, FONTS, HOTSPOTS, HUD, INVENTORY_BAR, MESSAGE_BAR, ROOM, VIEW, formatClock } from './config.js';
import { DIAL_SYMBOLS, ITEMS } from './clues.js';
import { codexRows, codexSummary } from './codex.js';
import { computeScore, hintAvailable, locksOpen, mulberry32 } from './world.js';

export const UI_RECTS = {
  hintButton: { x: 1050, y: 12, w: 214, h: 46 },
  keypadPanel: { x: 28, y: 296, w: 284, h: 340 },
  dialPanel: { x: 28, y: 296, w: 300, h: 330 },
  inventorySlots: [],
  keypadButtons: [],
  dialButtons: [],
  crankButton: { x: 52, y: 510, w: 252, h: 48 },
  doorButton: { x: 52, y: 566, w: 252, h: 48 },
};

function buildUiRects() {
  UI_RECTS.inventorySlots = [];
  for (let i = 0; i < 5; i += 1) {
    UI_RECTS.inventorySlots.push({ x: INVENTORY_BAR.x + 178 + i * 162, y: INVENTORY_BAR.y + 12, w: 150, h: 64 });
  }
  UI_RECTS.keypadButtons = [];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  labels.forEach((label, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    UI_RECTS.keypadButtons.push({ label, x: UI_RECTS.keypadPanel.x + 22 + col * 84, y: UI_RECTS.keypadPanel.y + 136 + row * 48, w: 72, h: 42 });
  });
  UI_RECTS.dialButtons = [];
  for (let i = 0; i < 3; i += 1) {
    UI_RECTS.dialButtons.push({ dial: i, dir: -1, x: UI_RECTS.dialPanel.x + 24 + i * 92, y: UI_RECTS.dialPanel.y + 164, w: 40, h: 40 });
    UI_RECTS.dialButtons.push({ dial: i, dir: 1, x: UI_RECTS.dialPanel.x + 68 + i * 92, y: UI_RECTS.dialPanel.y + 164, w: 40, h: 40 });
  }
}
buildUiRects();

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function wrap(ctx, value, x, y, maxWidth, lineHeight, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const words = value.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      yy += lineHeight;
      line = word;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy + lineHeight;
}

function lockChip(ctx, x, y, label, open) {
  ctx.fillStyle = open ? COLORS.good : COLORS.bad;
  rr(ctx, x, y, 150, 34, 8);
  ctx.fill();
  text(ctx, label + (open ? ' OPEN' : ' LOCKED'), x + 75, y + 18, '700 18px system-ui, sans-serif', '#0d140f', 'center');
}

function drawClock(ctx, state) {
  const s = HOTSPOTS[0];
  const cx = s.x + s.w / 2;
  const cy = s.y + 68;
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.arc(cx, cy, 58, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = COLORS.paper;
  ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.fill();
  const hourAngle = ((4 + 17 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minAngle = (17 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourAngle) * 26, cy + Math.sin(hourAngle) * 26); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minAngle) * 40, cy + Math.sin(minAngle) * 40); ctx.stroke();
  text(ctx, '04:17', cx, s.y + 140, '700 34px system-ui, sans-serif', COLORS.accent, 'center');
}

function drawPainting(ctx) {
  const s = HOTSPOTS[1];
  ctx.fillStyle = COLORS.brassDark; ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.fillStyle = '#16283d'; ctx.fillRect(s.x + 10, s.y + 10, s.w - 20, s.h - 42);
  // moon
  ctx.fillStyle = '#f7e7a8';
  ctx.beginPath(); ctx.arc(s.x + 170, s.y + 48, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16283d';
  ctx.beginPath(); ctx.arc(s.x + 179, s.y + 42, 14, 0, Math.PI * 2); ctx.fill();
  // seven stars
  ctx.fillStyle = '#ffffff';
  const stars = [[30, 30], [60, 52], [95, 26], [120, 60], [140, 34], [195, 78], [80, 82]];
  for (const [dx, dy] of stars) { ctx.beginPath(); ctx.arc(s.x + dx, s.y + dy, 4, 0, Math.PI * 2); ctx.fill(); }
  // four orchids
  for (let i = 0; i < 4; i += 1) {
    const ox = s.x + 38 + i * 46;
    ctx.strokeStyle = '#57d977'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ox, s.y + 118); ctx.lineTo(ox, s.y + 92); ctx.stroke();
    ctx.fillStyle = '#e77bc0';
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(ox + Math.cos(a) * 9, s.y + 84 + Math.sin(a) * 9, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.arc(ox, s.y + 84, 5, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, '4 ORCHIDS - 1 MOON - 7 STARS', s.x + s.w / 2, s.y + s.h - 16, '700 15px system-ui, sans-serif', COLORS.paper, 'center');
}

function drawWindow(ctx, state) {
  const s = HOTSPOTS[2];
  ctx.fillStyle = '#0e1c30';
  ctx.beginPath();
  ctx.moveTo(s.x, s.y + s.h);
  ctx.lineTo(s.x, s.y + 96);
  ctx.arc(s.x + s.w / 2, s.y + 96, 92, Math.PI, 0);
  ctx.lineTo(s.x + s.w, s.y + s.h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 6; ctx.stroke();
  const rand = mulberry32(state.seed + 41);
  ctx.fillStyle = '#dfeeff';
  for (let i = 0; i < 26; i += 1) {
    ctx.beginPath(); ctx.arc(s.x + 16 + rand() * (s.w - 32), s.y + 30 + rand() * (s.h - 70), 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#f7e7a8';
  ctx.beginPath(); ctx.arc(s.x + 150, s.y + 90, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0e1c30';
  ctx.beginPath(); ctx.arc(s.x + 163, s.y + 82, 19, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(s.x + s.w / 2, s.y + 8); ctx.lineTo(s.x + s.w / 2, s.y + s.h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s.x, s.y + 150); ctx.lineTo(s.x + s.w, s.y + 150); ctx.stroke();
}

function drawBooks(ctx) {
  const s = HOTSPOTS[3];
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(s.x, s.y, s.w, s.h);
  const hues = ['#7a3b2e', '#2e5a7a', '#3f7a3a', '#7a6a2e', '#5a3a7a', '#8a4a6a'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const y = s.y + 16 + shelf * 76;
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = hues[(shelf * 6 + i) % hues.length];
      ctx.fillRect(s.x + 12 + i * 20, y, 15, 56);
    }
    ctx.fillStyle = '#241a10'; ctx.fillRect(s.x + 6, y + 58, s.w - 12, 8);
  }
  text(ctx, 'BOTANY', s.x + s.w / 2, s.y + s.h - 12, '700 17px system-ui, sans-serif', COLORS.paper, 'center');
}

function drawDesk(ctx, state) {
  const s = HOTSPOTS[4];
  ctx.fillStyle = '#4a3421'; ctx.fillRect(s.x, s.y + 60, s.w, 34);
  ctx.fillStyle = '#3a2817'; ctx.fillRect(s.x + 14, s.y + 94, s.w - 28, 110);
  ctx.fillStyle = state.locks.drawer ? '#6b4c2a' : '#2c1e10';
  ctx.fillRect(s.x + 30, s.y + 108, 150, 80);
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 3; ctx.strokeRect(s.x + 30, s.y + 108, 150, 80);
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath(); ctx.arc(s.x + 105, s.y + 148, 8, 0, Math.PI * 2); ctx.fill();
  if (state.locks.drawer) {
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.arc(s.x + 70, s.y + 148, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(s.x + 78, s.y + 144, 34, 7);
    text(ctx, 'DRAWER OPEN', s.x + 105, s.y + 178, '700 16px system-ui, sans-serif', COLORS.good, 'center');
  }
  // keypad block on the desk
  ctx.fillStyle = '#141c24'; rr(ctx, s.x + 196, s.y + 96, 78, 104, 8); ctx.fill();
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = state.locks.drawer ? COLORS.good : COLORS.accent;
  ctx.fillRect(s.x + 206, s.y + 106, 58, 26);
  text(ctx, state.locks.drawer ? 'OPEN' : (state.keypadBuffer || '----').padEnd(4, '-'), s.x + 235, s.y + 120, '700 20px monospace', '#10160f', 'center');
  ctx.fillStyle = '#8fa3b8';
  for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) ctx.fillRect(s.x + 208 + c * 20, s.y + 142 + r * 18, 14, 12);
  lockChip(ctx, s.x + 60, s.y + 8, 'LOCK 1', state.locks.drawer);
  text(ctx, 'DESK KEYPAD', s.x + s.w / 2, s.y + 52, FONTS.label, COLORS.text, 'center');
}

function drawCabinet(ctx, state) {
  const s = HOTSPOTS[5];
  ctx.fillStyle = '#24382c'; ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.fillStyle = 'rgba(191,227,234,0.30)'; ctx.fillRect(s.x + 12, s.y + 34, s.w - 24, s.h - 90);
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 4; ctx.strokeRect(s.x + 12, s.y + 34, s.w - 24, s.h - 90);
  if (!state.locks.cabinet) {
    // crank silhouette inside
    ctx.strokeStyle = '#d8e6ee'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s.x + 55, s.y + 110); ctx.lineTo(s.x + 95, s.y + 110); ctx.lineTo(s.x + 95, s.y + 140); ctx.stroke();
    ctx.fillStyle = COLORS.paper; ctx.fillRect(s.x + 40, s.y + 180, 92, 60);
    text(ctx, 'STAR', s.x + 86, s.y + 202, '700 20px system-ui, sans-serif', COLORS.paperInk, 'center');
    text(ctx, 'MAP', s.x + 86, s.y + 226, '700 20px system-ui, sans-serif', COLORS.paperInk, 'center');
  } else {
    text(ctx, 'EMPTY', s.x + s.w / 2, s.y + 140, '700 24px system-ui, sans-serif', COLORS.dim, 'center');
  }
  ctx.fillStyle = COLORS.brass;
  ctx.beginPath(); ctx.arc(s.x + s.w - 26, s.y + 160, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a10'; ctx.fillRect(s.x + s.w - 29, s.y + 158, 6, 12);
  lockChip(ctx, s.x + 12, s.y - 2, 'LOCK 2', state.locks.cabinet);
  text(ctx, 'GLASS CABINET', s.x + s.w / 2, s.y + 56, '700 19px system-ui, sans-serif', COLORS.text, 'center');
}

function drawDoor(ctx, state) {
  const s = HOTSPOTS[6];
  ctx.fillStyle = state.locks.door ? '#7fd8ff' : '#3a2c1c';
  ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 5; ctx.strokeRect(s.x, s.y, s.w, s.h);
  if (state.locks.door) {
    text(ctx, 'EXIT', s.x + s.w / 2, s.y + 60, '700 30px system-ui, sans-serif', '#0d2a3a', 'center');
    text(ctx, 'OPEN', s.x + s.w / 2, s.y + 96, '700 24px system-ui, sans-serif', '#0d2a3a', 'center');
  }
  // three dials
  for (let i = 0; i < 3; i += 1) {
    const cx = s.x + 26 + i * 34;
    const cy = s.y + 130;
    ctx.fillStyle = '#141c24';
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, DIAL_SYMBOLS[state.dials[i]][0], cx, cy + 1, '700 17px system-ui, sans-serif', COLORS.accent, 'center');
  }
  text(ctx, state.dials.map((d) => DIAL_SYMBOLS[d][0]).join(' - '), s.x + s.w / 2, s.y + 162, '700 17px system-ui, sans-serif', COLORS.text, 'center');
  // crank socket
  ctx.strokeStyle = state.crankInstalled ? COLORS.good : '#8fa3b8'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + 192, 13, 0, Math.PI * 2); ctx.stroke();
  if (state.crankInstalled) {
    ctx.strokeStyle = '#e8eef2'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s.x + s.w / 2, s.y + 192); ctx.lineTo(s.x + s.w / 2 + 24, s.y + 192); ctx.lineTo(s.x + s.w / 2 + 24, s.y + 208); ctx.stroke();
  }
  lockChip(ctx, s.x - 16, s.y - 40, 'LOCK 3', state.locks.door);
  text(ctx, 'EXIT DOOR', s.x + s.w / 2, s.y + 26, '700 19px system-ui, sans-serif', COLORS.text, 'center');
}

function drawTelescope(ctx) {
  const s = HOTSPOTS[7];
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(s.x + 30, s.y + 90); ctx.lineTo(s.x + 130, s.y + 30); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(s.x + 70, s.y + 80); ctx.lineTo(s.x + 50, s.y + 170); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s.x + 70, s.y + 80); ctx.lineTo(s.x + 100, s.y + 170); ctx.stroke();
  ctx.fillStyle = COLORS.brassDark;
  ctx.beginPath(); ctx.arc(s.x + 138, s.y + 26, 13, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'TELESCOPE', s.x + s.w / 2, s.y + s.h - 8, '700 17px system-ui, sans-serif', COLORS.dim, 'center');
}

function drawFern(ctx) {
  const s = HOTSPOTS[8];
  ctx.fillStyle = '#6b4c2a';
  ctx.beginPath(); ctx.moveTo(s.x + 25, s.y + 55); ctx.lineTo(s.x + 85, s.y + 55); ctx.lineTo(s.x + 76, s.y + 96); ctx.lineTo(s.x + 34, s.y + 96); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3fae5a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i += 1) {
    const a = -Math.PI / 2 + (i - 3) * 0.32;
    ctx.beginPath(); ctx.moveTo(s.x + 55, s.y + 56);
    ctx.quadraticCurveTo(s.x + 55 + Math.cos(a) * 26, s.y + 56 + Math.sin(a) * 26, s.x + 55 + Math.cos(a) * 48, s.y + 56 + Math.sin(a) * 44);
    ctx.stroke();
  }
}

function drawCarpet(ctx) {
  const s = HOTSPOTS[9];
  ctx.fillStyle = '#5e2f3a';
  ctx.beginPath(); ctx.ellipse(s.x + s.w / 2, s.y + 30, s.w / 2, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'SUN   MOON   STAR', s.x + s.w / 2, s.y + 31, '700 18px system-ui, sans-serif', COLORS.paper, 'center');
}

function drawRoom(ctx, state, hoverId) {
  const grad = ctx.createLinearGradient(0, ROOM.y, 0, ROOM.y + ROOM.height);
  grad.addColorStop(0, COLORS.wallTop);
  grad.addColorStop(0.72, COLORS.wallBottom);
  grad.addColorStop(0.72, COLORS.floor);
  grad.addColorStop(1, COLORS.floorDark);
  ctx.fillStyle = grad;
  ctx.fillRect(ROOM.x, ROOM.y, ROOM.width, ROOM.height);
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 3;
  ctx.strokeRect(ROOM.x, ROOM.y, ROOM.width, ROOM.height);
  drawWindow(ctx, state);
  drawClock(ctx, state);
  drawPainting(ctx);
  drawBooks(ctx);
  drawDesk(ctx, state);
  drawCabinet(ctx, state);
  drawDoor(ctx, state);
  drawTelescope(ctx);
  drawFern(ctx);
  drawCarpet(ctx);
  if (hoverId) {
    for (const spot of HOTSPOTS) {
      if (spot.id !== hoverId) continue;
      ctx.strokeStyle = COLORS.accent; ctx.lineWidth = 4;
      rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10); ctx.stroke();
      ctx.fillStyle = '#10160f';
      const w = ctx.measureText(spot.label).width + 90;
      rr(ctx, spot.x, spot.y - 34, Math.max(150, w), 30, 8); ctx.fill();
      text(ctx, spot.label, spot.x + 10, spot.y - 18, '700 18px system-ui, sans-serif', COLORS.accent, 'left');
    }
  }
}

function drawHud(ctx, state) {
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, 0, VIEW.width, HUD.height);
  text(ctx, 'CLOCKWORK CONSERVATORY', 16, 36, '700 30px Georgia, serif', COLORS.paper, 'left');
  const score = computeScore(state);
  text(ctx, 'LOCKS', 640, 19, FONTS.label, COLORS.dim, 'center');
  text(ctx, locksOpen(state) + ' / 3', 640, 49, FONTS.value, COLORS.accent, 'center');
  text(ctx, 'TIME', 790, 19, FONTS.label, COLORS.dim, 'center');
  text(ctx, formatClock(state.escaped ? state.escapeTime : state.elapsed), 790, 49, FONTS.value, COLORS.text, 'center');
  text(ctx, 'SCORE', 940, 19, FONTS.label, COLORS.dim, 'center');
  text(ctx, String(score.total), 940, 49, FONTS.value, COLORS.good, 'center');
  const ready = hintAvailable(state);
  const hb = UI_RECTS.hintButton;
  ctx.fillStyle = ready ? COLORS.accent : '#24382c';
  rr(ctx, hb.x, hb.y, hb.w, hb.h, 10); ctx.fill();
  ctx.strokeStyle = ready ? '#fff2cf' : COLORS.panelEdge; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, ready ? 'HINT READY - PRESS H' : 'HINT (STALL TO UNLOCK)', hb.x + hb.w / 2, hb.y + 24, '700 17px system-ui, sans-serif', ready ? '#241a05' : COLORS.dim, 'center');
}

function drawCodex(ctx, state) {
  const p = CODEX_PANEL;
  ctx.fillStyle = COLORS.panel;
  rr(ctx, p.x, p.y, p.width, p.height, 12); ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 3; ctx.stroke();
  const summary = codexSummary(state);
  text(ctx, 'CODEX - CLUES ' + summary.solvedCount + '/' + summary.total, p.x + 18, p.y + 30, FONTS.label, COLORS.accent, 'left');
  let y = p.y + 62;
  for (const row of codexRows(state)) {
    ctx.fillStyle = row.status === 'SOLVED' ? '#1d3a28' : '#1a242e';
    rr(ctx, p.x + 14, y, p.width - 28, 110, 10); ctx.fill();
    ctx.strokeStyle = row.status === 'SOLVED' ? COLORS.good : '#4a5a6a'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, row.title, p.x + 26, y + 22, '700 18px system-ui, sans-serif', COLORS.text, 'left');
    ctx.fillStyle = row.status === 'SOLVED' ? COLORS.good : COLORS.bad;
    rr(ctx, p.x + p.width - 104, y + 38, 78, 24, 6); ctx.fill();
    text(ctx, row.status, p.x + p.width - 65, y + 51, '700 15px system-ui, sans-serif', '#0d140f', 'center');
    wrap(ctx, row.text, p.x + 26, y + 40, p.width - 140, 22, '18px system-ui, sans-serif', COLORS.dim);
    y += 122;
  }
  ctx.fillStyle = '#2a2113';
  rr(ctx, p.x + 14, y + 2, p.width - 28, 96, 10); ctx.fill();
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, state.hintText ? 'HINT' : 'NEXT STEP', p.x + 26, y + 26, '700 17px system-ui, sans-serif', COLORS.brass, 'left');
  wrap(ctx, state.hintText || summary.nextStep, p.x + 26, y + 46, p.width - 52, 22, '18px system-ui, sans-serif', COLORS.paper);
}

function drawInventory(ctx, state) {
  const b = INVENTORY_BAR;
  ctx.fillStyle = COLORS.panel;
  rr(ctx, b.x, b.y, b.width, b.height, 12); ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'INVENTORY', b.x + 16, b.y + 30, '700 21px system-ui, sans-serif', COLORS.accent, 'left');
  text(ctx, 'click item, then target', b.x + 16, b.y + 58, '15px system-ui, sans-serif', COLORS.dim, 'left');
  UI_RECTS.inventorySlots.forEach((slot, i) => {
    const itemId = state.inventory[i];
    ctx.fillStyle = itemId && state.selectedItem === itemId ? '#4a3a14' : '#1a242e';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
    ctx.strokeStyle = itemId && state.selectedItem === itemId ? COLORS.accent : '#4a5a6a';
    ctx.lineWidth = itemId && state.selectedItem === itemId ? 4 : 2; ctx.stroke();
    if (!itemId) {
      text(ctx, 'EMPTY', slot.x + slot.w / 2, slot.y + 33, '700 17px system-ui, sans-serif', '#5a6a78', 'center');
      return;
    }
    const item = ITEMS[itemId];
    text(ctx, item.short, slot.x + slot.w / 2, slot.y + 24, '700 24px system-ui, sans-serif', COLORS.accent, 'center');
    text(ctx, item.name, slot.x + slot.w / 2, slot.y + 48, '700 16px system-ui, sans-serif', COLORS.text, 'center');
  });
  const sel = state.selectedItem ? ITEMS[state.selectedItem].name : 'none';
  text(ctx, 'SELECTED: ' + sel, b.x + b.width - 20, b.y + 32, '700 19px system-ui, sans-serif', COLORS.text, 'right');
  text(ctx, 'WRONG TRIES: ' + state.wrongAttempts, b.x + b.width - 20, b.y + 60, FONTS.tiny, COLORS.dim, 'right');
}

function drawKeypadPanel(ctx, state) {
  const p = UI_RECTS.keypadPanel;
  ctx.fillStyle = 'rgba(10,16,12,0.94)';
  rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, 'DESK KEYPAD - LOCK 1', p.x + p.w / 2, p.y + 30, FONTS.label, COLORS.accent, 'center');
  ctx.fillStyle = state.locks.drawer ? COLORS.good : '#dfe8c8';
  rr(ctx, p.x + 34, p.y + 54, p.w - 68, 54, 8); ctx.fill();
  text(ctx, state.locks.drawer ? '0417 OPEN' : (state.keypadBuffer || '').padEnd(4, '-'), p.x + p.w / 2, p.y + 82, '700 32px monospace', '#10160f', 'center');
  text(ctx, state.locks.drawer ? 'Drawer open: Brass Key taken.' : 'Type 0-9, Enter = OK, Backspace = C', p.x + p.w / 2, p.y + 124, FONTS.tiny, COLORS.dim, 'center');
  for (const btn of UI_RECTS.keypadButtons) {
    ctx.fillStyle = btn.label === 'OK' ? COLORS.good : btn.label === 'C' ? '#5a3a34' : '#24384a';
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 8); ctx.fill();
    text(ctx, btn.label, btn.x + btn.w / 2, btn.y + 22, '700 22px system-ui, sans-serif', COLORS.text, 'center');
  }
}

function drawDialPanel(ctx, state) {
  const p = UI_RECTS.dialPanel;
  ctx.fillStyle = 'rgba(10,16,12,0.94)';
  rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, 'EXIT DIALS - LOCK 3', p.x + p.w / 2, p.y + 28, FONTS.label, COLORS.accent, 'center');
  text(ctx, 'Star Map order: SUN - MOON - STAR', p.x + p.w / 2, p.y + 56, FONTS.tiny, COLORS.dim, 'center');
  for (let i = 0; i < 3; i += 1) {
    const cx = p.x + 64 + i * 92;
    ctx.fillStyle = '#141c24';
    ctx.beginPath(); ctx.arc(cx, p.y + 112, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 4; ctx.stroke();
    text(ctx, DIAL_SYMBOLS[state.dials[i]], cx, p.y + 114, '700 20px system-ui, sans-serif', COLORS.accent, 'center');
    text(ctx, 'DIAL ' + (i + 1), cx, p.y + 156, '700 15px system-ui, sans-serif', COLORS.dim, 'center');
  }
  for (const btn of UI_RECTS.dialButtons) {
    ctx.fillStyle = '#24384a';
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 8); ctx.fill();
    text(ctx, btn.dir < 0 ? '<' : '>', btn.x + btn.w / 2, btn.y + 23, '700 24px system-ui, sans-serif', COLORS.text, 'center');
  }
  const cb = UI_RECTS.crankButton;
  ctx.fillStyle = state.crankInstalled ? '#24384a' : '#4a3a14';
  rr(ctx, cb.x + 0, cb.y, cb.w, cb.h, 10); ctx.fill();
  text(ctx, state.crankInstalled ? 'TURN CRANK (' + state.crankTurns + '/3)' : 'INSTALL CRANK FIRST', cb.x + cb.w / 2, cb.y + 29, '700 21px system-ui, sans-serif', COLORS.text, 'center');
  const db = UI_RECTS.doorButton;
  ctx.fillStyle = COLORS.good;
  rr(ctx, db.x, db.y, db.w, db.h, 10); ctx.fill();
  text(ctx, 'OPEN EXIT DOOR', db.x + db.w / 2, db.y + 29, '700 23px system-ui, sans-serif', '#0d2412', 'center');
}

function drawVerdict(ctx, state) {
  const score = computeScore(state);
  ctx.fillStyle = 'rgba(8,20,12,0.88)';
  ctx.fillRect(ROOM.x, ROOM.y, ROOM.width, ROOM.height);
  const x = ROOM.x + 150;
  const y = ROOM.y + 64;
  ctx.fillStyle = '#f4e8c8';
  rr(ctx, x, y, 610, 412, 16); ctx.fill();
  ctx.strokeStyle = COLORS.brass; ctx.lineWidth = 5; ctx.stroke();
  text(ctx, 'ESCAPED!', x + 305, y + 56, '700 56px Georgia, serif', '#1d5a2e', 'center');
  text(ctx, 'You solved all 3 locks of the Clockwork Conservatory.', x + 305, y + 100, FONTS.small, COLORS.paperInk, 'center');
  const rows = [
    ['Escape time', formatClock(state.escapeTime)],
    ['Base score', String(score.base)],
    ['Time bonus', '+' + score.timeBonus],
    ['No-hint bonus', '+' + score.noHintBonus],
    ['Wrong tries x' + state.wrongAttempts, '-' + score.penalty],
    ['TOTAL SCORE', String(score.total)],
  ];
  let yy = y + 140;
  rows.forEach((row, i) => {
    const last = i === rows.length - 1;
    text(ctx, row[0], x + 60, yy, last ? '700 26px system-ui, sans-serif' : FONTS.body, COLORS.paperInk, 'left');
    text(ctx, row[1], x + 550, yy, last ? '700 34px system-ui, sans-serif' : '700 24px system-ui, sans-serif', last ? '#1d5a2e' : COLORS.paperInk, 'right');
    yy += last ? 44 : 36;
  });
  text(ctx, 'Check: ' + score.base + ' + ' + score.timeBonus + ' + ' + score.noHintBonus + ' - ' + score.penalty + ' = ' + score.total, x + 305, yy + 6, '700 19px monospace', '#5a4a22', 'center');
}

export function render(ctx, state, view) {
  ctx.fillStyle = '#0b120e';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawRoom(ctx, state, view.hoverId);
  drawHud(ctx, state);
  drawCodex(ctx, state);
  ctx.fillStyle = COLORS.panel;
  rr(ctx, MESSAGE_BAR.x, MESSAGE_BAR.y, MESSAGE_BAR.width, MESSAGE_BAR.height, 10); ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  wrap(ctx, state.message, MESSAGE_BAR.x + 16, MESSAGE_BAR.y + 8, MESSAGE_BAR.width - 32, 22, '700 19px system-ui, sans-serif', COLORS.text);
  drawInventory(ctx, state);
  if (state.focus === 'desk') drawKeypadPanel(ctx, state);
  if (state.focus === 'door') drawDialPanel(ctx, state);
  if (state.escaped) drawVerdict(ctx, state);
}
