// Drawing only: the world's state and the current screen in, pixels out.
// The 1280x720 playfield is scaled to fit the window and centred. Every
// picture is drawn from shapes on the canvas — no image files, no network.
// The keeper, Elias, stands in every scene in his yellow oilskin coat.

import { BAR_Y, BUTTONS, FIELD, FONT, INVENTORY, ITEMS, PALETTE, SCENES, SCENE_H } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const SLOT_LABELS = { key: 'Key', matches: 'Matches', cloth: 'Cloth', oil: 'Oil' };

function roundedRect(context, x, y, w, h, r) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

function ellipse(context, x, y, rx, ry) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fill();
}

function wrapLines(context, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (context.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines.slice(0, 2);
}

/**
 * `fixed` makes a 1280x720 renderer for an offscreen canvas: the screenshot
 * exporter paints the staged scene at exactly the playfield size, whatever
 * the window is. Otherwise the canvas fills the window and letterboxes.
 */
export function createRenderer(canvas, fixed = false) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    if (fixed) {
      canvas.width = FIELD.width;
      canvas.height = FIELD.height;
      view.scale = 1;
      view.x = 0;
      view.y = 0;
      return;
    }
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align = 'left', bold = false) {
    const key = `${size}${bold ? 'b' : ''}`;
    if (!fonts.has(key)) fonts.set(key, `${bold ? '700 ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function glowCircle(x, y, radius, color, alpha) {
    const gradient = context.createRadialGradient(x, y, 4, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    context.globalAlpha = alpha;
    context.fillStyle = gradient;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    context.globalAlpha = 1;
  }

  // ---- the keeper -------------------------------------------------------
  // A small standing figure: yellow coat, sou'wester hat, lantern in hand.
  // `bob` is the animation phase; the lantern glow flickers with it.
  function drawKeeper(x, groundY, bob, lit) {
    const lift = Math.sin(bob) * 2;
    const top = groundY - 132 + lift;
    context.fillStyle = 'rgba(0,0,0,0.35)';
    ellipse(context, x, groundY + 4, 34, 8);
    // Legs and boots.
    context.fillStyle = PALETTE.keeperPants;
    context.fillRect(x - 16, groundY - 44, 13, 44);
    context.fillRect(x + 3, groundY - 44, 13, 44);
    context.fillStyle = '#14161c';
    context.fillRect(x - 18, groundY - 8, 17, 8);
    context.fillRect(x + 3, groundY - 8, 17, 8);
    // Coat: a flared yellow shape with a belt and buttons.
    context.fillStyle = PALETTE.keeperCoat;
    context.beginPath();
    context.moveTo(x - 18, top + 26);
    context.lineTo(x + 18, top + 26);
    context.lineTo(x + 26, groundY - 40);
    context.lineTo(x - 26, groundY - 40);
    context.closePath();
    context.fill();
    context.fillStyle = '#c9971f';
    context.fillRect(x - 26, groundY - 66, 52, 6);
    context.fillStyle = '#5a4a12';
    context.fillRect(x - 2, top + 34, 4, 4);
    context.fillRect(x - 2, top + 48, 4, 4);
    // Arm out to the lantern.
    context.strokeStyle = PALETTE.keeperCoat;
    context.lineWidth = 10;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(x + 14, top + 36);
    context.lineTo(x + 40, top + 58);
    context.stroke();
    // Head and sou'wester hat.
    context.fillStyle = PALETTE.keeperSkin;
    ellipse(context, x, top + 12, 15, 15);
    context.fillStyle = '#d8a06a';
    context.fillRect(x - 13, top + 20, 26, 6);
    context.fillStyle = PALETTE.keeperHat;
    context.beginPath();
    context.moveTo(x - 24, top + 6);
    context.quadraticCurveTo(x, top - 22, x + 24, top + 6);
    context.closePath();
    context.fill();
    context.fillRect(x - 26, top + 2, 52, 6);
    // Lantern: warm glass, dark frame, and its glow.
    const flicker = 0.75 + Math.sin(bob * 3.1) * 0.12 + Math.sin(bob * 7.7) * 0.08;
    glowCircle(x + 46, top + 66, 46, PALETTE.lampGlow, lit ? 0.9 * flicker : 0.55 * flicker);
    context.fillStyle = '#20242e';
    context.fillRect(x + 38, top + 52, 16, 28);
    context.fillStyle = lit ? PALETTE.lampHot : PALETTE.lampGlow;
    context.fillRect(x + 41, top + 57, 10, 18);
    context.fillStyle = '#20242e';
    context.fillRect(x + 36, top + 50, 20, 4);
  }

  // ---- scenes -----------------------------------------------------------
  function drawRain(time) {
    context.strokeStyle = 'rgba(174,194,224,0.45)';
    context.lineWidth = 1.5;
    context.beginPath();
    for (let i = 0; i < 70; i += 1) {
      const rx = (i * 173 + time * 0.55) % 1300 - 10;
      const ry = (i * 97 + time * 1.4) % 580;
      context.moveTo(rx, ry);
      context.lineTo(rx - 6, ry + 16);
    }
    context.stroke();
  }

  function drawCliff(state, time) {
    // Sky, lightning, sea, cliffs, lighthouse, cottage and shed.
    const sky = context.createLinearGradient(0, 0, 0, SCENE_H);
    sky.addColorStop(0, PALETTE.nightSky);
    sky.addColorStop(1, PALETTE.nightSkyLow);
    context.fillStyle = sky;
    context.fillRect(0, 0, FIELD.width, SCENE_H);
    if (Math.floor(time / 2600) % 5 === 0) {
      context.fillStyle = 'rgba(220,228,255,0.14)';
      context.fillRect(0, 0, FIELD.width, SCENE_H);
    }
    context.fillStyle = PALETTE.sea;
    context.fillRect(0, 380, FIELD.width, 180);
    context.strokeStyle = PALETTE.seaLight;
    context.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      const wy = 400 + i * 26;
      context.beginPath();
      for (let x = 0; x <= FIELD.width; x += 40) {
        const y = wy + Math.sin(x * 0.02 + time / 700 + i) * 4;
        if (x === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }
    // Cliff ground.
    context.fillStyle = PALETTE.cliff;
    context.beginPath();
    context.moveTo(0, 470);
    context.lineTo(FIELD.width, 450);
    context.lineTo(FIELD.width, SCENE_H);
    context.lineTo(0, SCENE_H);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.cliffEdge;
    context.fillRect(0, 462, FIELD.width, 8);
    // Lighthouse tower.
    context.fillStyle = PALETTE.tower;
    context.beginPath();
    context.moveTo(566, 480);
    context.lineTo(578, 150);
    context.lineTo(676, 150);
    context.lineTo(688, 480);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.towerShade;
    context.fillRect(640, 150, 48, 330);
    context.fillStyle = '#3a3f4a';
    context.fillRect(556, 132, 142, 22);
    context.fillStyle = PALETTE.towerRoof;
    context.beginPath();
    context.moveTo(548, 132);
    context.lineTo(627, 84);
    context.lineTo(706, 132);
    context.closePath();
    context.fill();
    // The lamp glass: dark until the beacon is lit.
    if (state.lit) {
      glowCircle(627, 108, 150, PALETTE.lampGlow, 0.9);
      context.fillStyle = PALETTE.lampHot;
    } else {
      context.fillStyle = '#2a2f3a';
    }
    context.fillRect(596, 92, 62, 42);
    context.fillStyle = '#20242e';
    context.fillRect(592, 88, 70, 5);
    context.fillRect(592, 132, 70, 5);
    // Door of the tower (a hotspot).
    context.fillStyle = state.doorOpen ? '#1d2b1d' : '#4a2f1d';
    context.fillRect(596, 380, 62, 100);
    context.fillStyle = '#e8c25a';
    context.fillRect(648, 428, 6, 6);
    // Cottage, left.
    context.fillStyle = PALETTE.cottageWood;
    context.fillRect(60, 330, 210, 150);
    context.fillStyle = '#7a3a2a';
    context.beginPath();
    context.moveTo(48, 330);
    context.lineTo(165, 268);
    context.lineTo(282, 330);
    context.closePath();
    context.fill();
    context.fillStyle = '#ffd76a';
    context.fillRect(96, 368, 34, 34);
    context.fillStyle = '#4a2f1d';
    context.fillRect(196, 380, 44, 100);
    context.fillStyle = '#3a3f4a';
    context.fillRect(226, 268, 22, 44);
    // Tool shed, right.
    context.fillStyle = '#5a4028';
    context.fillRect(892, 330, 218, 150);
    context.fillStyle = '#3f2c1a';
    context.beginPath();
    context.moveTo(884, 330);
    context.lineTo(1001, 282);
    context.lineTo(1118, 330);
    context.closePath();
    context.fill();
    context.fillStyle = '#2c1e10';
    context.fillRect(962, 372, 78, 108);
    drawRain(time);
    drawKeeper(756, 480, time / 450, state.lit);
  }

  function drawCottage(state, time) {
    context.fillStyle = PALETTE.cottageWall;
    context.fillRect(0, 0, FIELD.width, SCENE_H);
    context.fillStyle = PALETTE.cottageFloor;
    context.fillRect(0, 480, FIELD.width, 80);
    // Rug, beams, picture.
    context.fillStyle = '#6b2f2a';
    context.fillRect(480, 500, 320, 44);
    context.fillStyle = '#3a2417';
    context.fillRect(0, 0, FIELD.width, 18);
    context.fillRect(0, 120, FIELD.width, 10);
    context.fillStyle = '#2c3552';
    context.fillRect(560, 60, 160, 100);
    context.fillStyle = '#ffd76a';
    ellipse(context, 640, 110, 26, 26);
    // Fireplace with a living fire.
    context.fillStyle = '#5a5a60';
    context.fillRect(860, 240, 200, 240);
    context.fillStyle = '#1d1410';
    context.fillRect(896, 330, 128, 150);
    const flame = 46 + Math.sin(time / 130) * 8;
    context.fillStyle = PALETTE.fire;
    context.beginPath();
    context.moveTo(930, 470);
    context.quadraticCurveTo(920, 420, 960, 400 - flame * 0.2);
    context.quadraticCurveTo(1000, 420, 990, 470);
    context.closePath();
    context.fill();
    glowCircle(960, 420, 110, PALETTE.fire, 0.35 + Math.sin(time / 200) * 0.08);
    // Dresser with the drawer.
    context.fillStyle = PALETTE.cottageWood;
    context.fillRect(168, 296, 196, 184);
    context.fillStyle = '#7d5a38';
    context.fillRect(184, 312, 164, 60);
    context.fillRect(184, 388, 164, 60);
    context.fillStyle = '#e8c25a';
    ellipse(context, 266, 342, 7, 7);
    ellipse(context, 266, 418, 7, 7);
    // Table with the matches.
    context.fillStyle = '#4c3a26';
    context.fillRect(548, 400, 236, 14);
    context.fillRect(566, 414, 14, 66);
    context.fillRect(752, 414, 14, 66);
    context.fillStyle = '#d96a4a';
    context.fillRect(640, 372, 44, 28);
    context.fillStyle = '#f2ead8';
    context.fillRect(646, 376, 32, 4);
    // Basement hatch in the floor.
    context.fillStyle = '#2c1e10';
    context.fillRect(946, 398, 158, 82);
    context.strokeStyle = '#6b4a2f';
    context.lineWidth = 4;
    context.strokeRect(946, 398, 158, 82);
    context.fillStyle = '#e8c25a';
    ellipse(context, 1025, 440, 6, 6);
    // Front door.
    context.fillStyle = '#4a2f1d';
    context.fillRect(1128, 196, 104, 284);
    context.fillStyle = '#e8c25a';
    ellipse(context, 1216, 340, 6, 6);
    drawKeeper(830, 480, time / 450, state.lit);
  }

  function drawBasement(state, time) {
    context.fillStyle = PALETTE.basementWall;
    context.fillRect(0, 0, FIELD.width, SCENE_H);
    context.fillStyle = '#17110c';
    context.fillRect(0, 480, FIELD.width, 80);
    // Shelves with jars, rope and the cloth.
    context.fillStyle = PALETTE.basementShelf;
    context.fillRect(196, 172, 268, 14);
    context.fillRect(196, 268, 268, 14);
    context.fillStyle = '#7a6a4a';
    context.fillRect(220, 120, 34, 52);
    context.fillRect(270, 112, 30, 60);
    context.fillStyle = '#4a6a8a';
    context.fillRect(330, 118, 36, 54);
    context.fillStyle = '#8a7a5a';
    ellipse(context, 410, 150, 26, 22);
    context.fillStyle = '#7fb8d8';
    context.fillRect(216, 216, 70, 52);
    context.fillStyle = '#5a98b8';
    context.fillRect(216, 216, 70, 10);
    context.fillStyle = '#6b4a2f';
    context.fillRect(300, 220, 90, 48);
    // Old crate.
    context.fillStyle = '#6b4a2f';
    context.fillRect(612, 372, 190, 108);
    context.strokeStyle = '#3f2c1a';
    context.lineWidth = 4;
    context.strokeRect(612, 372, 190, 108);
    context.beginPath();
    context.moveTo(612, 372);
    context.lineTo(802, 480);
    context.moveTo(802, 372);
    context.lineTo(612, 480);
    context.stroke();
    // Stairs up, right, with a shaft of light.
    context.fillStyle = 'rgba(255,215,106,0.12)';
    context.beginPath();
    context.moveTo(984, 480);
    context.lineTo(1160, 480);
    context.lineTo(1160, 216);
    context.lineTo(984, 300);
    context.closePath();
    context.fill();
    context.fillStyle = '#3a2c1e';
    for (let i = 0; i < 6; i += 1) {
      context.fillRect(1000 + i * 8, 430 - i * 40, 150 - i * 8, 16);
    }
    // Hanging lamp, swaying.
    const sway = Math.sin(time / 900) * 6;
    context.strokeStyle = '#8a7a5a';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(640, 0);
    context.lineTo(640 + sway, 90);
    context.stroke();
    glowCircle(640 + sway, 108, 60, PALETTE.lampGlow, 0.5);
    context.fillStyle = PALETTE.lampGlow;
    ellipse(context, 640 + sway, 108, 12, 16);
    drawKeeper(760, 480, time / 450, state.lit);
  }

  function drawLampRoom(state, time) {
    context.fillStyle = '#1c2438';
    context.fillRect(0, 0, FIELD.width, SCENE_H);
    context.fillStyle = '#141a2a';
    context.fillRect(0, 480, FIELD.width, 80);
    // Round windows and the storm beyond.
    for (const wx of [180, 1096]) {
      context.fillStyle = '#0a0e1a';
      ellipse(context, wx, 214, 92, 98);
      context.strokeStyle = '#4a5d8a';
      context.lineWidth = 8;
      context.beginPath();
      context.arc(wx, 214, 92, 0, Math.PI * 2);
      context.stroke();
      context.strokeStyle = 'rgba(174,194,224,0.5)';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(wx - 60, 160);
      context.lineTo(wx - 40, 260);
      context.moveTo(wx + 20, 150);
      context.lineTo(wx + 44, 270);
      context.stroke();
    }
    // The great Fresnel lens on its brass stand.
    context.fillStyle = '#8a7a3a';
    context.fillRect(600, 332, 80, 148);
    context.fillRect(540, 460, 200, 20);
    if (state.lensClean) {
      context.fillStyle = 'rgba(190,220,255,0.85)';
    } else {
      context.fillStyle = 'rgba(120,110,80,0.9)';
    }
    context.beginPath();
    context.moveTo(640, 84);
    context.lineTo(772, 140);
    context.lineTo(772, 300);
    context.lineTo(640, 356);
    context.lineTo(508, 300);
    context.lineTo(508, 140);
    context.closePath();
    context.fill();
    context.strokeStyle = '#5a4a12';
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(640, 84);
    context.lineTo(640, 356);
    context.moveTo(508, 140);
    context.lineTo(772, 140);
    context.moveTo(508, 300);
    context.lineTo(772, 300);
    context.stroke();
    if (!state.lensClean) {
      context.fillStyle = 'rgba(90,80,55,0.55)';
      context.fillRect(540, 150, 200, 30);
      context.fillRect(560, 240, 160, 26);
    }
    // The lamp at the lens foot, and its flame when lit.
    context.fillStyle = '#3a3f4a';
    context.fillRect(556, 372, 168, 108);
    context.fillStyle = state.lampOiled ? '#2a4a2a' : '#4a2f1d';
    context.fillRect(580, 392, 120, 68);
    if (state.lit) {
      glowCircle(640, 200, 260, PALETTE.lampGlow, 0.95);
      glowCircle(640, 400, 130, PALETTE.lampHot, 0.8);
      context.fillStyle = PALETTE.lampHot;
      context.beginPath();
      context.moveTo(640, 360);
      context.quadraticCurveTo(610, 410, 640, 430);
      context.quadraticCurveTo(670, 410, 640, 360);
      context.closePath();
      context.fill();
    }
    // Stairs down, left.
    context.fillStyle = '#2c2418';
    for (let i = 0; i < 5; i += 1) {
      context.fillRect(88 + i * 10, 440 - i * 36, 148 - i * 10, 14);
    }
    drawKeeper(330, 480, time / 450, state.lit);
  }

  // ---- hotspots, bar, panels --------------------------------------------
  function drawItemIcon(item, x, y, size) {
    const s = size / 64;
    context.save();
    context.translate(x, y);
    context.scale(s, s);
    if (item === 'key') {
      context.strokeStyle = '#e8c25a';
      context.lineWidth = 6;
      context.beginPath();
      context.arc(22, 22, 12, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(32, 30);
      context.lineTo(52, 50);
      context.moveTo(46, 44);
      context.lineTo(52, 38);
      context.moveTo(40, 50);
      context.lineTo(46, 44);
      context.stroke();
    } else if (item === 'matches') {
      context.fillStyle = '#d96a4a';
      context.fillRect(8, 16, 40, 32);
      context.fillStyle = '#f2ead8';
      context.fillRect(8, 16, 40, 8);
      context.strokeStyle = '#e8b98a';
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(20, 52);
      context.lineTo(20, 60);
      context.moveTo(32, 52);
      context.lineTo(32, 60);
      context.stroke();
      context.fillStyle = '#ff8c2e';
      ellipse(context, 20, 50, 3, 3);
      ellipse(context, 32, 50, 3, 3);
    } else if (item === 'cloth') {
      context.fillStyle = '#7fb8d8';
      context.fillRect(10, 14, 44, 36);
      context.fillStyle = '#5a98b8';
      context.fillRect(10, 14, 44, 10);
      context.fillRect(10, 40, 44, 10);
      context.strokeStyle = '#d8ecf8';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(10, 32);
      context.lineTo(54, 32);
      context.stroke();
    } else if (item === 'oil') {
      context.fillStyle = '#5a8a4a';
      context.fillRect(16, 20, 32, 36);
      context.fillStyle = '#3a6a34';
      context.fillRect(16, 20, 32, 8);
      context.strokeStyle = '#5a8a4a';
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(44, 28);
      context.quadraticCurveTo(58, 24, 56, 12);
      context.stroke();
      context.fillStyle = '#e8c25a';
      ellipse(context, 32, 46, 8, 8);
    }
    context.restore();
  }

  function drawHotspots(state, time) {
    const spots = SCENES[state.scene].spots;
    const pulse = 0.55 + Math.sin(time / 280) * 0.3;
    for (const spot of spots) {
      let done = false;
      if (spot.kind === 'take' && spot.item) done = state.inventory.includes(spot.item);
      if (spot.id === 'towerdoor' && state.doorOpen) done = true;
      if (spot.id === 'lens' && state.lensClean) done = true;
      if (spot.id === 'lampbase' && state.lampOiled) done = true;
      context.save();
      context.globalAlpha = done ? 0.9 : pulse;
      context.strokeStyle = done ? PALETTE.hotspotDone : PALETTE.hotspot;
      context.lineWidth = 3;
      context.setLineDash([10, 7]);
      roundedRect(context, spot.x, spot.y, spot.w, spot.h, 12);
      context.stroke();
      context.setLineDash([]);
      context.globalAlpha = 1;
      // Label chip above the hotspot.
      context.font = `700 17px ${FONT}`;
      const labelWidth = context.measureText(spot.label).width + 20;
      const lx = Math.min(Math.max(spot.x + spot.w / 2 - labelWidth / 2, 8), FIELD.width - labelWidth - 8);
      const ly = Math.max(spot.y - 30, 8);
      context.fillStyle = 'rgba(10,14,26,0.85)';
      roundedRect(context, lx, ly, labelWidth, 26, 13);
      context.fill();
      context.fillStyle = done ? PALETTE.hotspotDone : PALETTE.hotspot;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(done ? `✓ ${spot.label}` : spot.label, lx + labelWidth / 2, ly + 14);
      context.restore();
    }
  }

  function drawBar(state, objectiveText) {
    context.fillStyle = PALETTE.panel;
    context.fillRect(0, BAR_Y, FIELD.width, FIELD.height - BAR_Y);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, BAR_Y, FIELD.width, 3);
    // Scene name + objective.
    text(SCENES[state.scene].name, 24, BAR_Y + 34, 24, PALETTE.text, 'left', true);
    text(`Goal: ${objectiveText}`, 24, BAR_Y + 62, 18, PALETTE.muted);
    // Dialogue line, wrapped to two lines on the right of the scene name.
    context.font = `20px ${FONT}`;
    const lines = wrapLines(context, `Elias: “${state.dialogue}”`, 640);
    lines.forEach((line, i) => {
      text(line, 420, BAR_Y + 34 + i * 26, 20, PALETTE.dialogue);
    });
    // Inventory strip.
    text('Pack', INVENTORY.x, INVENTORY.y - 10, 16, PALETTE.muted, 'left', true);
    for (let i = 0; i < INVENTORY.count; i += 1) {
      const x = INVENTORY.x + i * (INVENTORY.slot + INVENTORY.gap);
      const y = INVENTORY.y;
      const item = state.inventory[i] ?? null;
      context.fillStyle = PALETTE.slot;
      roundedRect(context, x, y, INVENTORY.slot, INVENTORY.slot, 10);
      context.fill();
      context.strokeStyle = state.selected === item && item !== null ? PALETTE.selected : PALETTE.slotEdge;
      context.lineWidth = state.selected === item && item !== null ? 3 : 2;
      roundedRect(context, x, y, INVENTORY.slot, INVENTORY.slot, 10);
      context.stroke();
      if (item !== null) {
        drawItemIcon(item, x + 8, y + 8, 48);
        text(SLOT_LABELS[item], x + INVENTORY.slot / 2, y + INVENTORY.slot + 16, 13, PALETTE.muted, 'center');
      }
    }
    // Hint button.
    const button = BUTTONS.hint;
    context.fillStyle = PALETTE.button;
    roundedRect(context, button.x, button.y, button.w, button.h, 12);
    context.fill();
    context.strokeStyle = PALETTE.buttonEdge;
    context.lineWidth = 2;
    roundedRect(context, button.x, button.y, button.w, button.h, 12);
    context.stroke();
    text('💡 Hint  (H)', button.x + button.w / 2, button.y + 36, 20, PALETTE.hint, 'center', true);
    text(`${state.clicks} clicks`, button.x + button.w / 2, button.y + button.h + 20, 14, PALETTE.muted, 'center');
  }

  function drawPanel(title, lines, prompt, accent) {
    const width = 760;
    const height = 150 + lines.length * 34;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2 - 20;
    context.fillStyle = 'rgba(8,10,20,0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundedRect(context, x, y, width, height, 18);
    context.fill();
    context.strokeStyle = accent;
    context.lineWidth = 3;
    roundedRect(context, x, y, width, height, 18);
    context.stroke();
    text(title, FIELD.width / 2, y + 74, 52, accent, 'center', true);
    lines.forEach((line, i) => {
      text(line, FIELD.width / 2, y + 122 + i * 34, 22, PALETTE.text, 'center');
    });
    text(prompt, FIELD.width / 2, y + height - 34, 22, PALETTE.hint, 'center', true);
  }

  /**
   * Paint one frame: the scene, its hotspots, then the bar or a panel.
   * `info` carries the objective line and the win screen's time text, which
   * the world owns and the renderer only displays.
   */
  function draw(state, screen, time, info) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (state.scene === 'cliff') drawCliff(state, time);
    else if (state.scene === 'cottage') drawCottage(state, time);
    else if (state.scene === 'basement') drawBasement(state, time);
    else drawLampRoom(state, time);
    if (screen === SCREEN_PLAY) {
      drawHotspots(state, time);
      drawBar(state, info.objective);
    } else if (screen === SCREEN_TITLE) {
      drawPanel(
        'The Last Lighthouse',
        ['A storm has killed the beacon. You are Elias, the keeper.', 'Find the key, clean the lens, oil the lamp — and light it', 'before the ships come in.'],
        'Click or press Space to begin',
        PALETTE.lampGlow,
      );
    } else if (screen === SCREEN_WIN) {
      drawPanel(
        'The Beacon Burns!',
        ['The beam cuts through the storm and the ships turn for shore.', `Finished in ${info.secondsText} with ${state.clicks} clicks.`],
        'Click or press Space to play again',
        PALETTE.win,
      );
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
