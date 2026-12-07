// Every tuning number, colour and piece of level data in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.
// Layout: the painted scene fills y 0..560, the dialogue + inventory bar
// fills y 560..720.

export const FIELD = { width: 1280, height: 720 };
export const SCENE_H = 560;
export const BAR_Y = 560;

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const PALETTE = {
  backdrop: '#0a0e1a',
  nightSky: '#141b33',
  nightSkyLow: '#232c52',
  sea: '#16233d',
  seaLight: '#2b4a73',
  cliff: '#2c2f3a',
  cliffEdge: '#3d4152',
  tower: '#d8d2c2',
  towerShade: '#a89f88',
  towerRoof: '#8e2f2f',
  lampGlow: '#ffd76a',
  lampHot: '#fff3c4',
  cottageWall: '#4a3626',
  cottageFloor: '#33241a',
  cottageWood: '#6b4a2f',
  fire: '#ff8c2e',
  basementWall: '#241d18',
  basementShelf: '#4c3a26',
  keeperCoat: '#e8b62a',
  keeperHat: '#8a6d1f',
  keeperSkin: '#e8b98a',
  keeperPants: '#2e3440',
  hotspot: '#ffd76a',
  hotspotDone: '#7ddb8a',
  panel: '#101527',
  panelEdge: '#2c3552',
  text: '#f2ead8',
  muted: '#9aa3b8',
  dialogue: '#ffe9a8',
  hint: '#8fd0ff',
  slot: '#1a2138',
  slotEdge: '#3a4668',
  selected: '#ffd76a',
  button: '#22304f',
  buttonEdge: '#4a5d8a',
  win: '#ffd76a',
};

/** The four things the keeper can carry. Drawn as small canvas icons. */
export const ITEMS = {
  key: { name: 'Brass Key', short: 'Key', color: '#e8c25a' },
  matches: { name: 'Matches', short: 'Matches', color: '#d96a4a' },
  cloth: { name: 'Lens Cloth', short: 'Cloth', color: '#7fb8d8' },
  oil: { name: 'Oil Can', short: 'Oil', color: '#5a8a4a' },
};

/** Where each item is found: scene, hotspot id, and the line Elias says. */
export const ITEM_SPOTS = {
  key: { scene: 'cottage', hotspot: 'drawer' },
  matches: { scene: 'cottage', hotspot: 'table' },
  cloth: { scene: 'basement', hotspot: 'shelf' },
  oil: { scene: 'cliff', hotspot: 'shed' },
};

/**
 * Hotspots, in scene coordinates (1280x560). kind: 'take' gives an item,
 * 'go' walks to another scene, 'use' is a puzzle target, 'look' is flavour.
 * `needs` names the item a 'use' hotspot wants; `hint` is what Elias says
 * when the player clicks it without that item.
 */
export const SCENES = {
  cliff: {
    name: 'Cliff Path',
    spots: [
      { id: 'shed', x: 892, y: 322, w: 218, h: 158, label: 'Tool shed', kind: 'take', item: 'oil' },
      { id: 'towerdoor', x: 556, y: 168, w: 128, h: 300, label: 'Lighthouse door', kind: 'use', needs: 'key', hint: 'Locked fast. The brass key must be in the cottage drawer.' },
      { id: 'cottagedoor', x: 96, y: 318, w: 150, h: 162, label: 'Cottage door', kind: 'go', to: 'cottage' },
    ],
  },
  cottage: {
    name: "Keeper's Cottage",
    spots: [
      { id: 'drawer', x: 168, y: 296, w: 196, h: 116, label: 'Drawer', kind: 'take', item: 'key' },
      { id: 'table', x: 548, y: 330, w: 236, h: 92, label: 'Table', kind: 'take', item: 'matches' },
      { id: 'hatch', x: 946, y: 398, w: 158, h: 92, label: 'Basement hatch', kind: 'go', to: 'basement' },
      { id: 'frontdoor', x: 1128, y: 196, w: 104, h: 284, label: 'Front door', kind: 'go', to: 'cliff' },
    ],
  },
  basement: {
    name: 'Basement Storage',
    spots: [
      { id: 'shelf', x: 196, y: 172, w: 268, h: 168, label: 'Shelf', kind: 'take', item: 'cloth' },
      { id: 'crate', x: 612, y: 372, w: 190, h: 108, label: 'Old crate', kind: 'look', line: 'Old charts and a broken compass. Nothing the light needs.' },
      { id: 'stairs', x: 984, y: 216, w: 176, h: 264, label: 'Stairs up', kind: 'go', to: 'cottage' },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    spots: [
      { id: 'lens', x: 508, y: 96, w: 264, h: 236, label: 'Fresnel lens', kind: 'use', needs: 'cloth', hint: 'Salt and soot crust the lens. It needs a good wipe with the cloth.' },
      { id: 'lampbase', x: 556, y: 372, w: 168, h: 108, label: 'Lamp', kind: 'use', needs: 'oil', hint: 'The lamp tank is dry. Fill it with oil first.' },
      { id: 'stairsdown', x: 88, y: 296, w: 148, h: 204, label: 'Stairs down', kind: 'go', to: 'cottage' },
      { id: 'stormwindow', x: 1004, y: 116, w: 184, h: 196, label: 'Storm window', kind: 'look', line: 'Rain hammers the glass. Somewhere out there, ships are looking for my light.' },
    ],
  },
};

/** The puzzle steps, in order, for the objective line and the Hint button. */
export const QUEST_STEPS = [
  { flag: 'hasKey', text: 'Find the brass key in the cottage' },
  { flag: 'doorOpen', text: 'Unlock the lighthouse door' },
  { flag: 'lensClean', text: 'Clean the great lens' },
  { flag: 'lampOiled', text: 'Fill the lamp with oil' },
  { flag: 'lit', text: 'Light the beacon' },
];

/** Inventory slot geometry in the bottom bar. */
export const INVENTORY = { x: 24, y: 640, slot: 64, gap: 12, count: 4 };

/** Bottom-bar buttons, in field coordinates. */
export const BUTTONS = {
  hint: { x: 1096, y: 640, w: 160, h: 56, label: 'Hint' },
};
