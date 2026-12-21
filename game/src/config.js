// The Clockwork Conservatory: shared layout constants for the escape room.
// The logical canvas is 1280x800; every renderer coordinate uses this space.

export const VIEW = { width: 1280, height: 800 };

export const HUD = { height: 70 };
export const ROOM = { x: 16, y: 84, width: 908, height: 540 };
export const CODEX_PANEL = { x: 938, y: 84, width: 326, height: 540 };
export const MESSAGE_BAR = { x: 16, y: 636, width: 908, height: 52 };
export const INVENTORY_BAR = { x: 16, y: 696, width: 1248, height: 88 };

export const COLORS = {
  ink: '#17202b',
  wallTop: '#2e4a3f',
  wallBottom: '#1d3329',
  floor: '#5a4230',
  floorDark: '#463322',
  brass: '#d9a441',
  brassDark: '#9a6f24',
  glass: '#bfe3ea',
  paper: '#f4e8c8',
  paperInk: '#3a2c14',
  accent: '#ffb454',
  good: '#57d977',
  bad: '#ff6b5e',
  panel: '#101b16',
  panelEdge: '#3f6b52',
  text: '#f2f5ee',
  dim: '#a9bfae',
};

export const FONTS = {
  title: '700 30px Georgia, serif',
  value: '700 44px system-ui, sans-serif',
  label: '700 23px system-ui, sans-serif',
  body: '21px system-ui, sans-serif',
  small: '19px system-ui, sans-serif',
  tiny: '16px system-ui, sans-serif',
};

// Hotspot rectangles in logical canvas coordinates. Input hit-tests these;
// the renderer draws each object inside its rectangle.
export const HOTSPOTS = [
  { id: 'clock', label: 'Wall Clock', x: 330, y: 108, w: 150, h: 150 },
  { id: 'painting', label: 'Painting', x: 510, y: 108, w: 230, h: 160 },
  { id: 'window', label: 'Arched Window', x: 60, y: 104, w: 220, h: 270 },
  { id: 'books', label: 'Bookshelf', x: 770, y: 120, w: 140, h: 240 },
  { id: 'desk', label: 'Desk + Keypad', x: 300, y: 380, w: 290, h: 220 },
  { id: 'cabinet', label: 'Glass Cabinet', x: 615, y: 300, w: 175, h: 300 },
  { id: 'door', label: 'Exit Door Dials', x: 800, y: 380, w: 120, h: 220 },
  { id: 'telescope', label: 'Telescope', x: 90, y: 400, w: 170, h: 180 },
  { id: 'fern', label: 'Fern', x: 40, y: 520, w: 110, h: 100 },
  { id: 'carpet', label: 'Carpet', x: 250, y: 560, w: 420, h: 55 },
];

export function hotspotById(id) {
  for (const spot of HOTSPOTS) if (spot.id === id) return spot;
  return null;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return mm + ':' + ss;
}
