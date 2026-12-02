// All canvas drawing for Sunpatch Garden: sky, beds, plants at every
// growth stage, the gardener with her watering can, the season calendar
// and the seed / harvest inventory.

import {
  CANVAS_WIDTH, CANVAS_HEIGHT, CROPS, CROP_ORDER, DAYS_PER_SEASON,
  GARDEN_ORIGIN_X, GARDEN_ORIGIN_Y, PLOT_COLS, PLOT_GAP_X, PLOT_GAP_Y,
  PLOT_HEIGHT, PLOT_ROWS, PLOT_WIDTH, SEASONS,
} from './config.js';
import { currentSeason, growthStage, isReady, seasonDayLabel } from './state.js';

export function plotRect(index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  return {
    x: GARDEN_ORIGIN_X + col * (PLOT_WIDTH + PLOT_GAP_X),
    y: GARDEN_ORIGIN_Y + row * (PLOT_HEIGHT + PLOT_GAP_Y),
    w: PLOT_WIDTH,
    h: PLOT_HEIGHT,
  };
}

export function plotAtPoint(x, y) {
  for (let i = 0; i < PLOT_COLS * PLOT_ROWS; i++) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, plot, rect, timeMs) {
  const cx = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 18;
  const stage = growthStage(plot);
  const crop = plot.crop ? CROPS[plot.crop] : null;

  if (stage === 'empty') {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.font = 'italic 15px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', cx, baseY - 14);
    return;
  }

  if (stage === 'seed') {
    ctx.fillStyle = '#5b3a1e';
    for (const [dx, dy] of [[-14, -4], [0, 2], [14, -4]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (stage === 'wilted') {
    ctx.strokeStyle = '#8a6b3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx - 16, baseY - 22, cx - 26, baseY - 12);
    ctx.stroke();
    ctx.fillStyle = '#a8874f';
    drawLeaf(ctx, cx - 24, baseY - 14, 11, -0.9, '#a8874f');
    drawLeaf(ctx, cx - 6, baseY - 26, 9, 0.7, '#b59a5e');
    ctx.fillStyle = '#7a5a2a';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WILTED — press X to clear', cx, rect.y + 16);
    return;
  }

  // Living plant: stem height and leaf count grow with the stage.
  const height = stage === 'sprout' ? 26 : stage === 'growing' ? 46 : 58;
  const sway = Math.sin(timeMs / 600 + cx) * 2;
  ctx.strokeStyle = crop.leafColour;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - height / 2, cx + sway, baseY - height);
  ctx.stroke();

  if (stage === 'sprout') {
    drawLeaf(ctx, cx - 8, baseY - 16, 10, -0.6, crop.leafColour);
    drawLeaf(ctx, cx + 8, baseY - 16, 10, 0.6, crop.leafColour);
  } else {
    drawLeaf(ctx, cx - 12, baseY - height * 0.45, 13, -0.7, crop.leafColour);
    drawLeaf(ctx, cx + 12, baseY - height * 0.6, 13, 0.7, crop.leafColour);
    drawLeaf(ctx, cx - 9, baseY - height * 0.8, 11, -0.5, crop.leafColour);
  }

  if (stage === 'growing') {
    ctx.fillStyle = crop.colour;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(cx + sway + 8, baseY - height + 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  if (stage === 'ready') {
    // Glow ring so ripe crops read at a glance.
    const pulse = 0.55 + 0.25 * Math.sin(timeMs / 300);
    ctx.strokeStyle = `rgba(255, 210, 62, ${pulse})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - height / 2, 52, 40, 0, 0, Math.PI * 2);
    ctx.stroke();
    drawRipeCrop(ctx, plot.crop, cx + sway, baseY - height, timeMs);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RIPE! Click to harvest', cx, rect.y + 16);
  }
}

function drawRipeCrop(ctx, cropId, x, y, timeMs) {
  const sparkle = (dx, dy) => {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 2, 0, Math.PI * 2);
    ctx.fill();
  };
  if (cropId === 'tomato') {
    ctx.fillStyle = '#e23b2e';
    for (const [dx, dy, r] of [[-12, 2, 10], [10, -2, 11], [0, 10, 9]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ff8a7a';
    ctx.beginPath(); ctx.arc(x - 15, y - 1, 3, 0, Math.PI * 2); ctx.fill();
  } else if (cropId === 'carrot') {
    ctx.fillStyle = '#ff7b2f';
    ctx.beginPath(); ctx.moveTo(x - 9, y - 2); ctx.lineTo(x + 9, y - 2); ctx.lineTo(x, y + 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a9e4b';
    drawLeaf(ctx, x - 5, y - 6, 9, -0.8, '#3a9e4b');
    drawLeaf(ctx, x + 5, y - 6, 9, 0.8, '#3a9e4b');
  } else if (cropId === 'pumpkin') {
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath(); ctx.ellipse(x, y + 8, 20, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d96a00';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 22); ctx.stroke();
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath(); ctx.arc(x, y - 8, 3, 0, Math.PI * 2); ctx.fill();
  } else if (cropId === 'sunflower') {
    ctx.fillStyle = '#ffd23e';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + timeMs / 4000;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 8, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4a1a';
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
  }
  sparkle(-22, -18);
  sparkle(24, -14);
}

function drawBed(ctx, state, index, timeMs, hoverPlot) {
  const plot = state.plots[index];
  const rect = plotRect(index);
  const hovered = hoverPlot === index;

  // Wooden bed frame.
  ctx.fillStyle = '#8a5a2b';
  roundRect(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, 10);
  ctx.fill();
  // Soil: darker and glossier when watered.
  ctx.fillStyle = plot.watered ? '#4a2f18' : '#6b4423';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 8, rect.y + (rect.h / 4) * i);
    ctx.lineTo(rect.x + rect.w - 8, rect.y + (rect.h / 4) * i);
    ctx.stroke();
  }
  if (plot.watered) {
    ctx.fillStyle = 'rgba(120,180,255,0.35)';
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('💧 watered', rect.x + 8, rect.y + rect.h - 6);
  }
  if (hovered) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, 10);
    ctx.stroke();
  }
  drawPlant(ctx, plot, rect, timeMs);
}

function drawGardener(ctx, gardener, wateringUntil, timeMs) {
  const { x, y } = gardener;
  const watering = timeMs < wateringUntil;
  const bob = Math.sin(timeMs / 280) * (gardener.moving ? 2 : 0.5);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 46, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs + overalls.
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(x - 12, y + 12, 10, 32);
  ctx.fillRect(x + 2, y + 12, 10, 32);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x - 13, y + 42, 12, 6);
  ctx.fillRect(x + 1, y + 42, 12, 6);
  // Body.
  ctx.fillStyle = '#4a7dd6';
  roundRect(ctx, x - 15, y - 12 + bob, 30, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(x - 15, y - 12 + bob, 30, 8);
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(x, y - 22 + bob, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c33a';
  ctx.beginPath(); ctx.ellipse(x, y - 30 + bob, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 32 + bob, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c96a1e';
  ctx.fillRect(x - 10, y - 32 + bob, 20, 3);
  // Eyes.
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(x - 5, y - 22 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5, y - 22 + bob, 1.8, 0, Math.PI * 2); ctx.fill();

  // Arm + watering can, always in hand.
  const canX = x - 30;
  const canY = y - 2 + bob;
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 12, y - 4 + bob); ctx.lineTo(canX + 12, canY + 4); ctx.stroke();
  ctx.fillStyle = '#5a8c3a';
  roundRect(ctx, canX, canY, 26, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#4a7a2e';
  ctx.fillRect(canX + 4, canY - 6, 10, 7);
  ctx.strokeStyle = '#5a8c3a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(canX, canY + 12); ctx.lineTo(canX - 14, canY + 2); ctx.stroke();
  ctx.fillStyle = '#7fb3e8';
  ctx.beginPath(); ctx.arc(canX - 15, canY + 2, 4, 0, Math.PI * 2); ctx.fill();

  // Water droplets while watering.
  if (watering) {
    ctx.fillStyle = 'rgba(127,179,232,0.9)';
    for (let i = 0; i < 7; i++) {
      const fall = ((timeMs / 22 + i * 13) % 46);
      ctx.beginPath();
      ctx.arc(canX - 16 - i * 2, canY + 8 + fall, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCalendar(ctx, state) {
  const x0 = 700;
  const y0 = 18;
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2c4a22';
  ctx.fillText('SEASON CALENDAR', x0, y0 + 12);
  const boxW = 118;
  const boxH = 44;
  SEASONS.forEach((season, i) => {
    const x = x0 + i * (boxW + 8);
    const y = y0 + 20;
    const active = i === state.seasonIndex;
    ctx.fillStyle = active ? season.accent : 'rgba(255,255,255,0.55)';
    roundRect(ctx, x, y, boxW, boxH, 8);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, x, y, boxW, boxH, 8);
      ctx.stroke();
    }
    ctx.fillStyle = active ? '#2c4a22' : '#3a3a3a';
    ctx.font = 'bold 14px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(season.name, x + boxW / 2, y + 19);
    // Day dots inside the season.
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const done = active ? d < state.dayInSeason : i < state.seasonIndex;
      ctx.fillStyle = done ? '#2c4a22' : 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.arc(x + 22 + d * 18, y + 34, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.textAlign = 'left';
}

function drawHud(ctx, state) {
  // Top bar.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, 16, 10, CANVAS_WIDTH - 32, 76, 12);
  ctx.fill();
  ctx.fillStyle = '#2c4a22';
  ctx.font = 'bold 26px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 Sunpatch Garden', 30, 40);
  ctx.font = '15px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#4a6b3a';
  ctx.fillText(seasonDayLabel(state) + `  ·  Day ${state.day}`, 30, 64);
  drawCalendar(ctx, state);
}

function drawInventory(ctx, state) {
  const y0 = 596;
  ctx.fillStyle = 'rgba(20,40,16,0.72)';
  roundRect(ctx, 16, y0, CANVAS_WIDTH - 32, 108, 12);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEEDS  (1–4 select · B buy · click a bed to plant)', 30, y0 + 22);
  ctx.fillText('HARVEST  (S sell all)', 700, y0 + 22);

  CROP_ORDER.forEach((cropId, i) => {
    const crop = CROPS[cropId];
    const x = 30 + i * 165;
    const y = y0 + 34;
    const selected = state.selectedCrop === cropId;
    ctx.fillStyle = selected ? 'rgba(255,210,62,0.95)' : 'rgba(255,255,255,0.18)';
    roundRect(ctx, x, y, 152, 48, 8);
    ctx.fill();
    ctx.fillStyle = crop.colour;
    ctx.beginPath(); ctx.arc(x + 20, y + 24, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = selected ? '#2c4a22' : '#ffffff';
    ctx.font = 'bold 14px Trebuchet MS, sans-serif';
    ctx.fillText(`${i + 1} ${crop.name}`, x + 38, y + 20);
    ctx.font = '13px Trebuchet MS, sans-serif';
    ctx.fillText(`×${state.seeds[cropId]} seeds · ${crop.seedPrice}c`, x + 38, y + 38);
  });

  CROP_ORDER.forEach((cropId, i) => {
    const crop = CROPS[cropId];
    const x = 700 + i * 140;
    const y = y0 + 34;
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    roundRect(ctx, x, y, 128, 48, 8);
    ctx.fill();
    ctx.fillStyle = crop.colour;
    ctx.beginPath(); ctx.arc(x + 20, y + 24, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Trebuchet MS, sans-serif';
    ctx.fillText(crop.name, x + 38, y + 20);
    ctx.font = '13px Trebuchet MS, sans-serif';
    ctx.fillText(`×${state.harvest[cropId]} · ${crop.sellPrice}c each`, x + 38, y + 38);
  });

  ctx.fillStyle = '#ffe9a8';
  ctx.font = '13px Trebuchet MS, sans-serif';
  ctx.fillText(`Tool: ${state.selectedTool === 'water' ? '💧 watering can (W)' : '🌱 planting'}  ·  N end day  ·  harvested ${state.harvestedTotal} · earned ${state.earnedTotal}c`, 30, y0 + 100);
}

export function drawGame(ctx, state, view) {
  const { timeMs, gardener, wateringUntil, hoverPlot } = view;
  const season = currentSeason(state);

  // Sky + grass, tinted by season.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 96, CANVAS_WIDTH, CANVAS_HEIGHT - 96);
  // Soft sun.
  ctx.fillStyle = 'rgba(255,236,140,0.9)';
  ctx.beginPath(); ctx.arc(1180, 130, 34, 0, Math.PI * 2); ctx.fill();
  // Garden path on the right where the gardener walks.
  ctx.fillStyle = 'rgba(210,180,120,0.85)';
  roundRect(ctx, 1078, 150, 150, 430, 16);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.ellipse(1153, 190 + i * 80, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
  }

  for (let i = 0; i < state.plots.length; i++) drawBed(ctx, state, i, timeMs, hoverPlot);
  drawGardener(ctx, gardener, wateringUntil, timeMs);
  drawHud(ctx, state);
  drawInventory(ctx, state);

  // Coins pill (top-left, under the title line is crowded — put it top-right of the title block).
  ctx.fillStyle = '#fff3c4';
  roundRect(ctx, 470, 22, 150, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#8a6d00';
  ctx.font = 'bold 19px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`🪙 ${state.coins}`, 545, 46);

  // Message toast.
  if (timeMs < state.messageUntil && state.message) {
    ctx.font = '15px Trebuchet MS, sans-serif';
    const w = Math.min(900, ctx.measureText(state.message).width + 32);
    ctx.fillStyle = 'rgba(20,40,16,0.85)';
    roundRect(ctx, (CANVAS_WIDTH - w) / 2, 96, w, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, CANVAS_WIDTH / 2, 117);
  }

  // (The "Press N" hint lives in the inventory bar below and the page help
  // text, so no floating pill is drawn over the beds.)
  ctx.textAlign = 'left';
}
