// Keyboard + mouse controls for Sunpatch Garden.
// Click a bed to plant / water / harvest depending on the tool and the
// bed's state; keys pick seeds, switch tools, end the day and sell.

import { CROP_ORDER, CROPS } from './config.js';
import {
  buySeeds, clearPlot, endDay, harvestPlot, isReady, plantSeed,
  sellHarvest, setMessage, waterPlot,
} from './state.js';
import { plotAtPoint } from './render.js';
import { soundCoin, soundHarvest, soundPlant, soundSeason, soundWater, toggleMute } from './audio.js';

export function createInputHandlers(canvas, state, view) {
  const nowMs = () => performance.now();

  function actOnPlot(plotIndex) {
    const plot = state.plots[plotIndex];
    if (isReady(plot)) {
      if (harvestPlot(state, plotIndex, nowMs())) soundHarvest();
      return;
    }
    if (state.selectedTool === 'water') {
      if (waterPlot(state, plotIndex, nowMs())) {
        view.wateringUntil = nowMs() + 900;
        soundWater();
      }
      return;
    }
    if (!plot.crop) {
      if (plantSeed(state, plotIndex, nowMs())) soundPlant();
    } else if (plot.watered) {
      setMessage(state, 'Already watered today — press N to end the day.', nowMs());
    } else if (waterPlot(state, plotIndex, nowMs())) {
      view.wateringUntil = nowMs() + 900;
      soundWater();
    }
  }

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const plotIndex = plotAtPoint(x, y);
    if (plotIndex >= 0) actOnPlot(plotIndex);
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    view.hoverPlot = plotAtPoint(x, y);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    view.keys.add(key);
    const digit = Number.parseInt(key, 10);
    if (digit >= 1 && digit <= CROP_ORDER.length) {
      state.selectedCrop = CROP_ORDER[digit - 1];
      state.selectedTool = 'plant';
      setMessage(state, `Selected ${CROPS[state.selectedCrop].name} seeds. Click a bed to plant.`, nowMs());
      return;
    }
    if (key === 'w') {
      state.selectedTool = state.selectedTool === 'water' ? 'plant' : 'water';
      setMessage(state, state.selectedTool === 'water' ? 'Watering can ready — click a bed to water.' : 'Planting tool ready.', nowMs());
    } else if (key === 'n') {
      const before = state.seasonIndex;
      endDay(state, nowMs());
      if (state.seasonIndex !== before) soundSeason();
    } else if (key === 's') {
      if (sellHarvest(state, nowMs()) > 0) soundCoin();
    } else if (key === 'b') {
      buySeeds(state, state.selectedCrop, nowMs());
    } else if (key === 'x') {
      const plotIndex = view.hoverPlot;
      if (plotIndex >= 0) clearPlot(state, plotIndex, nowMs());
    } else if (key === 'm') {
      const muted = toggleMute();
      setMessage(state, muted ? 'Sound off.' : 'Sound on.', nowMs());
    }
  });

  window.addEventListener('keyup', (event) => {
    view.keys.delete(event.key.toLowerCase());
  });

  // Expose the plot action so automated play-tests can drive the game.
  return { actOnPlot };
}

// Gardener movement: arrow keys walk the gardener along the garden path
// (WASD stays free for tools: W water, S sell, B buy).
export function updateGardener(gardener, keys, deltaMs) {
  const speed = 0.28 * deltaMs;
  let moved = false;
  if (keys.has('arrowup')) { gardener.y -= speed; moved = true; }
  if (keys.has('arrowdown')) { gardener.y += speed; moved = true; }
  if (keys.has('arrowleft')) { gardener.x -= speed; moved = true; }
  if (keys.has('arrowright')) { gardener.x += speed; moved = true; }
  gardener.x = Math.max(1095, Math.min(1210, gardener.x));
  gardener.y = Math.max(170, Math.min(560, gardener.y));
  gardener.moving = moved;
}
