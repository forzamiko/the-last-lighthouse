// Boot and the one loop: clicks are read every frame, the world answers
// them, and the renderer paints what is there. The game moves between three
// screens: title, play and win.
//
// ?shot=start|play|lamp|end (with &seed=N ignored) stages that scene instead
// of running the loop, paints it twice and sets window.__shotReady for a
// screenshot.

import { BAR_Y, BUTTONS, FIELD, INVENTORY, SCENES } from './config.js';
import { createWorld, EVENT_DENY, EVENT_PICKUP, EVENT_SOLVE, EVENT_WIN } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const sound = createSound();

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function infoFor() {
  return {
    objective: world.objective(),
    secondsText: `${world.secondsPlayed()}s`,
  };
}

function paint(screen, time) {
  renderer.draw(world.state, screen, time, infoFor());
}

/** The download name of each staged shot, matching shots.json. */
const SHOT_FILES = { start: '2-start.jpg', play: '1-play.jpg', lamp: '3-lamp.jpg', end: '4-end.jpg' };

function runShot(name) {
  const staged = stageShot(name, world);
  // Paint the staged scene a second time onto a fixed 1280x720 canvas and
  // download it as a JPEG: a real render of the game's own code, exactly
  // the size the entry needs, whatever the window is.
  const shotCanvas = document.createElement('canvas');
  const shotRenderer = createRenderer(shotCanvas, true);
  let painted = 0;
  function paintFrame() {
    paint(staged.screen, 1200);
    shotRenderer.draw(world.state, staged.screen, 1200, infoFor());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paintFrame);
    else {
      const link = document.createElement('a');
      link.download = SHOT_FILES[name] ?? `${name}.jpg`;
      link.href = shotCanvas.toDataURL('image/jpeg', 0.85);
      link.click();
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paintFrame);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;

  // Screen readers (and anyone watching the page's text) hear the screen
  // changes and the keeper's lines.
  function announce(message) {
    status.textContent = message;
  }

  function playSoundFor(events) {
    if (events & EVENT_WIN) sound.win();
    else if (events & EVENT_SOLVE) sound.solve();
    else if (events & EVENT_PICKUP) sound.pickup();
    else if (events & EVENT_DENY) sound.deny();
    else sound.click();
  }

  function handleClick(point) {
    if (screen === SCREEN_TITLE) {
      world.start();
      screen = SCREEN_PLAY;
      sound.click();
      announce('Playing. The Last Lighthouse.');
      return;
    }
    if (screen === SCREEN_WIN) {
      world.playAgain();
      screen = SCREEN_PLAY;
      sound.click();
      announce('Playing again. The Last Lighthouse.');
      return;
    }
    // Bottom bar: the Hint button first, then the inventory slots.
    if (inside(point, BUTTONS.hint)) {
      world.hint();
      sound.click();
      announce(world.state.dialogue);
      return;
    }
    for (let i = 0; i < INVENTORY.count; i += 1) {
      const slot = { x: INVENTORY.x + i * (INVENTORY.slot + INVENTORY.gap), y: INVENTORY.y, w: INVENTORY.slot, h: INVENTORY.slot };
      if (inside(point, slot)) {
        world.clickSlot(i);
        sound.click();
        announce(world.state.dialogue);
        return;
      }
    }
    // Hotspots, but only inside the painted scene area.
    if (point.y > BAR_Y) return;
    for (const spot of SCENES[world.state.scene].spots) {
      if (inside(point, spot)) {
        const events = world.clickSpot(spot.id);
        playSoundFor(events);
        announce(world.state.dialogue);
        if (world.state.won) screen = SCREEN_WIN;
        return;
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const click = input.takeClick();
    if (click !== null) handleClick(click);
    if (input.takeHint()) {
      if (screen === SCREEN_PLAY) {
        world.hint();
        sound.click();
        announce(world.state.dialogue);
      }
    }
    if (input.takeConfirm()) {
      if (screen === SCREEN_TITLE) {
        world.start();
        screen = SCREEN_PLAY;
        sound.click();
        announce('Playing. The Last Lighthouse.');
      } else if (screen === SCREEN_WIN) {
        world.playAgain();
        screen = SCREEN_PLAY;
        sound.click();
        announce('Playing again. The Last Lighthouse.');
      }
    }
    paint(screen, now);
  }

  announce('The Last Lighthouse. Click or press Space to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
