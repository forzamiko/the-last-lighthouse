// The game's rules and state, with no drawing and no browser in it: which
// scene Elias is in, what he carries, what is solved, and what happens when
// the player clicks a hotspot, an inventory slot or a button. Every click
// returns what changed, so the caller can play a sound and say the line.

import { ITEMS, ITEM_SPOTS, QUEST_STEPS, SCENES } from './config.js';

export const EVENT_PICKUP = 1;
export const EVENT_SOLVE = 2;
export const EVENT_WIN = 4;
export const EVENT_DENY = 8;
export const EVENT_MOVE = 16;

const OPENING_LINE =
  'The storm took the light. I must relight the beacon before the ships come in.';
const WIN_LINE =
  'The beam cuts the storm! The ships will find the shore tonight. Thank you, keeper.';

function spotFor(scene, id) {
  return SCENES[scene].spots.find((spot) => spot.id === id) ?? null;
}

function itemAt(scene, id) {
  for (const [name, spot] of Object.entries(ITEM_SPOTS)) {
    if (spot.scene === scene && spot.hotspot === id) return name;
  }
  return null;
}

export function createWorld() {
  const state = {
    screen: 'title',
    scene: 'cliff',
    inventory: [],
    selected: null,
    hasKey: false,
    doorOpen: false,
    lensClean: false,
    lampOiled: false,
    lit: false,
    won: false,
    dialogue: OPENING_LINE,
    clicks: 0,
    startedAt: 0,
    finishedAt: 0,
    hintUsed: 0,
  };

  function reset() {
    state.screen = 'title';
    state.scene = 'cliff';
    state.inventory = [];
    state.selected = null;
    state.hasKey = false;
    state.doorOpen = false;
    state.lensClean = false;
    state.lampOiled = false;
    state.lit = false;
    state.won = false;
    state.dialogue = OPENING_LINE;
    state.clicks = 0;
    state.startedAt = 0;
    state.finishedAt = 0;
    state.hintUsed = 0;
  }

  function start() {
    state.screen = 'play';
    state.startedAt = Date.now();
    state.dialogue = OPENING_LINE;
  }

  function playAgain() {
    reset();
    start();
  }

  /** The current objective, from the first unsolved quest step. */
  function objective() {
    for (const step of QUEST_STEPS) {
      if (!state[step.flag]) return step.text;
    }
    return 'The beacon burns bright.';
  }

  function has(item) {
    return state.inventory.includes(item);
  }

  function take(item) {
    state.inventory.push(item);
    if (item === 'key') state.hasKey = true;
    state.dialogue = `Picked up the ${ITEMS[item].name}.`;
    return EVENT_PICKUP;
  }

  /** Use `item` on the named hotspot. Returns events + a line to say. */
  function useOn(item, spot) {
    if (spot.id === 'towerdoor' && item === 'key') {
      state.doorOpen = true;
      state.scene = 'lamp';
      state.dialogue = 'The old lock gives way. Up the stairs, to the lamp room!';
      return EVENT_SOLVE | EVENT_MOVE;
    }
    if (spot.id === 'lens' && item === 'cloth') {
      state.lensClean = true;
      state.dialogue = 'The lens gleams again. Now the lamp needs oil.';
      return EVENT_SOLVE;
    }
    if (spot.id === 'lampbase' && item === 'oil') {
      state.lampOiled = true;
      state.dialogue = 'Tank full. One spark from the matches and she burns.';
      return EVENT_SOLVE;
    }
    if (spot.id === 'lampbase' && item === 'matches' && state.lampOiled) {
      state.lit = true;
      state.won = true;
      state.screen = 'win';
      state.finishedAt = Date.now();
      state.dialogue = WIN_LINE;
      return EVENT_SOLVE | EVENT_WIN;
    }
    return 0;
  }

  function wrongUse(item, spot) {
    if (spot.id === 'lampbase' && item === 'matches' && !state.lampOiled) {
      state.dialogue = 'No oil in the lamp yet — the match would burn for nothing.';
    } else if (spot.id === 'lens' && item !== 'cloth') {
      state.dialogue = 'That will only smear the salt. The lens needs the cloth.';
    } else if (spot.id === 'lampbase' && item !== 'oil' && item !== 'matches') {
      state.dialogue = 'The lamp needs oil, not that.';
    } else if (spot.id === 'towerdoor') {
      state.dialogue = 'The lighthouse door is locked. The brass key opens it.';
    } else {
      state.dialogue = `The ${ITEMS[item].name} is no use there.`;
    }
    return EVENT_DENY;
  }

  /**
   * The player clicked hotspot `id` in the current scene. `selected` is the
   * inventory item currently picked, or null. Returns event flags.
   */
  function clickSpot(id) {
    state.clicks += 1;
    const spot = spotFor(state.scene, id);
    if (spot === null) return 0;

    if (spot.kind === 'go') {
      state.scene = spot.to;
      state.selected = null;
      state.dialogue =
        spot.to === 'lamp'
          ? 'The lamp room. The great lens waits above the dark sea.'
          : spot.to === 'basement'
            ? 'Damp and dark. Something useful must be down here.'
            : spot.to === 'cottage'
              ? 'Warmth, at last. The keeper’s cottage.'
              : 'The cliff path. Rain, wind, and the tower above.';
      return EVENT_MOVE;
    }
    if (spot.kind === 'look') {
      state.dialogue = spot.line;
      return 0;
    }
    if (spot.kind === 'take') {
      const item = itemAt(state.scene, id);
      if (item === null || has(item)) {
        state.dialogue = 'Nothing more here.';
        return EVENT_DENY;
      }
      return take(item);
    }

    // Puzzle target: try the selected item, else any matching item carried.
    const wanted = spot.needs;
    if (state.selected !== null) {
      const tried = state.selected;
      state.selected = null;
      if (tried === wanted) return useOn(tried, spot);
      if (spot.id === 'lampbase' && tried === 'matches' && state.lampOiled) {
        return useOn(tried, spot);
      }
      return wrongUse(tried, spot);
    }
    // An oiled lamp answers to matches, not to more oil.
    if (spot.id === 'lampbase' && state.lampOiled && !state.lit && has('matches')) {
      return useOn('matches', spot);
    }
    if (has(wanted)) return useOn(wanted, spot);
    state.dialogue = spot.hint;
    return EVENT_DENY;
  }

  /** Click an inventory slot: select that item, or deselect it. */
  function clickSlot(index) {
    const item = state.inventory[index] ?? null;
    if (item === null) return 0;
    state.clicks += 1;
    state.selected = state.selected === item ? null : item;
    state.dialogue =
      state.selected === null
        ? `Put away the ${ITEMS[item].name}.`
        : `Holding the ${ITEMS[item].name}. Click something to use it on.`;
    return 0;
  }

  /** The Hint button: a nudge toward the next unsolved step. */
  function hint() {
    state.clicks += 1;
    state.hintUsed += 1;
    if (state.won) {
      state.dialogue = WIN_LINE;
      return 0;
    }
    if (!state.hasKey) state.dialogue = 'Hint: the cottage drawer holds something brass and small.';
    else if (!state.doorOpen) state.dialogue = 'Hint: the lighthouse door answers to the brass key.';
    else if (!state.lensClean) state.dialogue = 'Hint: the basement shelf holds a clean cloth for the lens.';
    else if (!state.lampOiled) state.dialogue = 'Hint: the tool shed on the cliff holds the oil can.';
    else state.dialogue = 'Hint: the lamp is full of oil — strike a match.';
    return 0;
  }

  /** Seconds played, for the win screen. */
  function secondsPlayed() {
    if (state.startedAt === 0) return 0;
    const end = state.finishedAt || Date.now();
    return Math.max(0, Math.round((end - state.startedAt) / 1000));
  }

  return { state, reset, start, playAgain, objective, has, clickSpot, clickSlot, hint, secondsPlayed };
}
