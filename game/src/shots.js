// The screenshot scenes behind ?shot=start|play|lamp|end. Each one sets the
// world to a fixed, honest state — a real position a player can reach — and
// returns the screen to draw over it. The same name always gives the same
// frame, so the screenshots are reproducible.

import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

/**
 * Set `world` to the named scene (start, play, lamp or end; any other name
 * is start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'play') {
    // Mid-game in the cottage: two objects in the pack, three hotspots
    // pulsing, Elias mid-sentence — the cover shot.
    state.screen = 'play';
    state.scene = 'cottage';
    state.inventory = ['key', 'matches'];
    state.hasKey = true;
    state.startedAt = Date.now() - 47000;
    state.dialogue = 'The drawer gave up its brass key. Now — where is the oil?';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'lamp') {
    // The lamp room with the lens cleaned and the lamp waiting for oil.
    state.screen = 'play';
    state.scene = 'lamp';
    state.inventory = ['key', 'matches', 'cloth', 'oil'];
    state.hasKey = true;
    state.doorOpen = true;
    state.lensClean = true;
    state.startedAt = Date.now() - 132000;
    state.dialogue = 'The lens gleams. The lamp tank is dry — fill it with oil.';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    // The beacon lit: the win panel over the burning lamp room.
    state.screen = 'win';
    state.scene = 'lamp';
    state.inventory = ['key', 'matches', 'cloth', 'oil'];
    state.hasKey = true;
    state.doorOpen = true;
    state.lensClean = true;
    state.lampOiled = true;
    state.lit = true;
    state.won = true;
    state.clicks = 24;
    state.startedAt = Date.now() - 214000;
    state.finishedAt = Date.now();
    state.dialogue =
      'The beam cuts the storm! The ships will find the shore tonight. Thank you, keeper.';
    return { screen: SCREEN_WIN };
  }
  state.screen = 'title';
  state.scene = 'cliff';
  return { screen: SCREEN_TITLE };
}
