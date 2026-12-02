// Sunpatch Garden entry point: game loop, shot presets for screenshots,
// and a small test hook (window.__sunpatch) for headless play-testing.

import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { createGarden, endDay, setMessage } from './state.js';
import { drawGame } from './render.js';
import { createInputHandlers, updateGardener } from './input.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');

export const state = createGarden();
const view = {
  timeMs: 0,
  gardener: { x: 1153, y: 340, moving: false },
  wateringUntil: 0,
  hoverPlot: -1,
  keys: new Set(),
};

const { actOnPlot } = createInputHandlers(canvas, state, view);

// Test hook: headless Chrome can drive the game and read its state.
window.__sunpatch = { state, view, actOnPlot, endDay: () => endDay(state, performance.now()) };

// ---- Screenshot presets (?shot=cover|water|harvest|season) -----------------
// Deterministic garden states so each screenshot shows the game at its
// best: beds at several growth stages, the watering can in hand, the seed
// and harvest inventory, and the season calendar on screen.

function setPlot(index, crop, growth, watered) {
  const plot = state.plots[index];
  plot.crop = crop;
  plot.growth = growth;
  plot.watered = watered;
  plot.dryDays = 0;
  plot.wilted = false;
}

function applyShotPreset(shot) {
  if (shot === 'cover') {
    setPlot(0, 'tomato', 2, true);
    setPlot(1, 'carrot', 2, true);
    setPlot(2, 'pumpkin', 3, false);
    setPlot(3, 'sunflower', 1, true);
    setPlot(4, 'tomato', 0.5, false);
    setPlot(5, 'carrot', 3, true);
    setPlot(6, 'pumpkin', 0, false);
    setPlot(7, 'sunflower', 2, true);
    setPlot(8, 'tomato', 1.5, true);
    setPlot(9, 'carrot', 0, false);
    setPlot(10, 'pumpkin', 4, false);
    setPlot(11, 'sunflower', 3, true);
    state.coins = 58;
    state.seeds = { tomato: 4, carrot: 2, pumpkin: 2, sunflower: 3 };
    state.harvest = { tomato: 2, carrot: 1, pumpkin: 0, sunflower: 1 };
    state.harvestedTotal = 6;
    state.earnedTotal = 24;
    state.day = 4;
    state.dayInSeason = 4;
    view.wateringUntil = Number.MAX_SAFE_INTEGER;
    view.gardener = { x: 1153, y: 300, moving: false };
    setMessage(state, 'Spring is in full bloom — water the thirsty beds, then harvest the ripe ones!', 0);
    state.messageUntil = Number.MAX_SAFE_INTEGER;
  } else if (shot === 'water') {
    setPlot(0, 'tomato', 1, true);
    setPlot(1, 'carrot', 1, true);
    setPlot(2, 'pumpkin', 2, true);
    setPlot(3, 'sunflower', 2, true);
    setPlot(4, 'tomato', 0.5, true);
    setPlot(5, 'carrot', 2, false);
    setPlot(8, 'pumpkin', 1, true);
    setPlot(9, 'sunflower', 0, false);
    state.coins = 46;
    state.seeds = { tomato: 2, carrot: 3, pumpkin: 1, sunflower: 2 };
    state.seasonIndex = 1; // summer
    state.day = 6;
    state.dayInSeason = 1;
    view.wateringUntil = Number.MAX_SAFE_INTEGER;
    view.gardener = { x: 1153, y: 260, moving: false };
    setMessage(state, 'Watered the Pumpkin. Water carries growth into tomorrow!', 0);
    state.messageUntil = Number.MAX_SAFE_INTEGER;
  } else if (shot === 'harvest') {
    setPlot(0, 'tomato', 2, false);
    setPlot(1, 'tomato', 2, false);
    setPlot(2, 'pumpkin', 4, false);
    setPlot(3, 'sunflower', 3, false);
    setPlot(4, 'carrot', 3, false);
    setPlot(5, 'carrot', 2, true);
    setPlot(6, 'pumpkin', 3, true);
    setPlot(7, 'sunflower', 1, false);
    setPlot(8, 'tomato', 1.5, true);
    setPlot(10, 'carrot', 0, false);
    state.coins = 87;
    state.seeds = { tomato: 5, carrot: 4, pumpkin: 1, sunflower: 2 };
    state.harvest = { tomato: 3, carrot: 2, pumpkin: 1, sunflower: 0 };
    state.harvestedTotal = 11;
    state.earnedTotal = 61;
    state.day = 8;
    state.dayInSeason = 3;
    state.seasonIndex = 1; // summer
    view.gardener = { x: 1153, y: 380, moving: false };
    setMessage(state, 'Harvest time! Click a glowing crop, then press S to sell.', 0);
    state.messageUntil = Number.MAX_SAFE_INTEGER;
  } else if (shot === 'season') {
    setPlot(0, 'pumpkin', 4, false);
    setPlot(1, 'pumpkin', 3, true);
    setPlot(2, 'carrot', 3, false);
    setPlot(3, 'carrot', 2, true);
    setPlot(4, 'pumpkin', 2, false);
    setPlot(5, 'sunflower', 3, false);
    setPlot(6, 'tomato', 1, true);
    setPlot(8, 'carrot', 1, false);
    setPlot(9, 'pumpkin', 0, false);
    state.coins = 73;
    state.seeds = { tomato: 1, carrot: 5, pumpkin: 3, sunflower: 1 };
    state.harvest = { tomato: 1, carrot: 2, pumpkin: 2, sunflower: 2 };
    state.harvestedTotal = 14;
    state.earnedTotal = 88;
    state.day = 13;
    state.dayInSeason = 3;
    state.seasonIndex = 2; // autumn — pumpkins thrive, tomatoes slow
    view.gardener = { x: 1153, y: 320, moving: false };
    setMessage(state, 'Autumn has arrived! Pumpkins love autumn — plant them now.', 0);
    state.messageUntil = Number.MAX_SAFE_INTEGER;
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShotPreset(shot);

// ---- Main loop ------------------------------------------------------------
let lastMs = performance.now();
function frame(nowMs) {
  const deltaMs = Math.min(100, nowMs - lastMs);
  lastMs = nowMs;
  view.timeMs = nowMs;
  updateGardener(view.gardener, view.keys, deltaMs);
  drawGame(ctx, state, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
