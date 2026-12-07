// Pointer and keyboard input. Pointer clicks are converted into playfield
// coordinates and queued, so the loop takes each click exactly once, even
// when it lands between two frames.

import { FIELD } from './config.js';

export function createInput(canvas) {
  let queued = null;
  let hintPressed = false;
  let confirmPressed = false;

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    queued = toField(event);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyH' && !event.repeat) hintPressed = true;
    else if ((event.code === 'Space' || event.code === 'Enter') && !event.repeat) confirmPressed = true;
    else return;
    event.preventDefault();
  });

  return {
    /** The next queued click in playfield coordinates, or null. */
    takeClick() {
      const click = queued;
      queued = null;
      return click;
    },
    takeHint() {
      const pressed = hintPressed;
      hintPressed = false;
      return pressed;
    },
    takeConfirm() {
      const pressed = confirmPressed;
      confirmPressed = false;
      return pressed;
    },
  };
}
