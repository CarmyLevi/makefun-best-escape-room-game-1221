// The Clockwork Conservatory v2: shared layout constants for the escape room.
// The logical canvas is 1280x800; every renderer coordinate uses this space.
// Five locks: desk keypad, glass cabinet, moon-fern watering order,
// telescope crystal lens, and the exit symbol dials with the crank.
// Cover audit targets: 768x480 fully readable, 384x240 essentials readable.

export const VIEW = { width: 1280, height: 800 };

export const HUD = { height: 70 };
export const ROOM = { x: 16, y: 84, width: 908, height: 540 };
export const CODEX_PANEL = { x: 938, y: 84, width: 326, height: 540 };
export const MESSAGE_BAR = { x: 16, y: 636, width: 908, height: 52 };
export const INVENTORY_BAR = { x: 16, y: 696, width: 1248, height: 88 };

export const COLORS = {
  ink: '#17202b',
  wallTop: '#35604c',
  wallBottom: '#1d3329',
  floor: '#6b4c2f',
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
  panelEdge: '#4a7a5c',
  text: '#f2f5ee',
  dim: '#b7cdb9',
  moonlight: 'rgba(190,225,255,0.16)',
  leaf: '#3fae5a',
  leafDark: '#256b3a',
  water: '#57b6e8',
  crystal: '#9be7ff',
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
// the renderer draws each object inside its rectangle. Planters and the
// rain barrel come before the carpet so their clicks win any overlap.
export const HOTSPOTS = [
  { id: 'planter-sun', label: 'SUN Fern', x: 30, y: 525, w: 90, h: 95 },
  { id: 'planter-moon', label: 'MOON Fern', x: 130, y: 525, w: 90, h: 95 },
  { id: 'planter-star', label: 'STAR Fern', x: 230, y: 525, w: 90, h: 95 },
  { id: 'barrel', label: 'Rain Barrel', x: 245, y: 405, w: 65, h: 105 },
  { id: 'clock', label: 'Wall Clock', x: 330, y: 108, w: 150, h: 150 },
  { id: 'painting', label: 'Painting', x: 510, y: 108, w: 230, h: 160 },
  { id: 'window', label: 'Arched Window', x: 60, y: 104, w: 220, h: 270 },
  { id: 'books', label: 'Bookshelf', x: 770, y: 120, w: 140, h: 240 },
  { id: 'desk', label: 'Desk + Keypad', x: 325, y: 380, w: 270, h: 220 },
  { id: 'cabinet', label: 'Glass Cabinet', x: 615, y: 300, w: 175, h: 300 },
  { id: 'door', label: 'Exit Door Dials', x: 800, y: 380, w: 120, h: 220 },
  { id: 'telescope', label: 'Telescope', x: 70, y: 385, w: 165, h: 135 },
  { id: 'carpet', label: 'Carpet', x: 350, y: 588, w: 380, h: 32 },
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
