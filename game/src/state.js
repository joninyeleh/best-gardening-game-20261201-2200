// Garden state: plots, seasons, money, seeds and harvest.
// Pure state + rules; rendering lives in render.js, input in input.js.

import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, PLOT_COLS, PLOT_ROWS,
  SEASONS, STARTING_COINS, WILT_AFTER_DRY_DAYS,
} from './config.js';

export function createGarden() {
  const plots = [];
  for (let i = 0; i < PLOT_COLS * PLOT_ROWS; i++) {
    plots.push({ crop: null, growth: 0, watered: false, dryDays: 0, wilted: false });
  }
  return {
    plots,
    coins: STARTING_COINS,
    day: 1,
    seasonIndex: 0,
    dayInSeason: 1,
    seeds: { tomato: 3, carrot: 3, pumpkin: 1, sunflower: 2 },
    harvest: { tomato: 0, carrot: 0, pumpkin: 0, sunflower: 0 },
    selectedCrop: 'tomato',
    selectedTool: 'plant', // 'plant' | 'water'
    message: 'Welcome to Sunpatch Garden! Plant a seed, water it, harvest when it glows.',
    messageUntil: 0,
    harvestedTotal: 0,
    earnedTotal: 0,
    daysPlayed: 0,
  };
}

export function currentSeason(state) {
  return SEASONS[state.seasonIndex];
}

export function seasonDayLabel(state) {
  const season = currentSeason(state);
  return `${season.name} · Day ${state.dayInSeason} of ${DAYS_PER_SEASON}`;
}

/** Growth speed multiplier for a crop in the current season. */
export function seasonMultiplier(state, cropId) {
  const crop = CROPS[cropId];
  const season = currentSeason(state);
  if (season.id === 'winter' && cropId !== 'carrot') return 0;
  if (crop.bestSeasons.includes(season.id)) return 1;
  return 0.5;
}

export function growthStage(plot) {
  if (!plot.crop) return 'empty';
  if (plot.wilted) return 'wilted';
  const crop = CROPS[plot.crop];
  const fraction = plot.growth / crop.daysToGrow;
  if (fraction <= 0) return 'seed';
  if (fraction < 0.4) return 'sprout';
  if (fraction < 1) return 'growing';
  return 'ready';
}

export function isReady(plot) {
  return plot.crop !== null && !plot.wilted && growthStage(plot) === 'ready';
}

export function setMessage(state, text, nowMs) {
  state.message = text;
  state.messageUntil = nowMs + 3600;
}

export function plantSeed(state, plotIndex, nowMs) {
  const plot = state.plots[plotIndex];
  if (plot.crop) { setMessage(state, 'That bed is already planted.', nowMs); return false; }
  const cropId = state.selectedCrop;
  if (state.seeds[cropId] <= 0) {
    setMessage(state, `No ${CROPS[cropId].name} seeds left — buy more with B.`, nowMs);
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.watered = false;
  plot.dryDays = 0;
  plot.wilted = false;
  setMessage(state, `Planted ${CROPS[cropId].name}. Water it so it can grow!`, nowMs);
  return true;
}

export function waterPlot(state, plotIndex, nowMs) {
  const plot = state.plots[plotIndex];
  if (!plot.crop) { setMessage(state, 'Nothing planted here to water.', nowMs); return false; }
  if (plot.wilted) { setMessage(state, 'Too late — this crop has wilted. Clear it with X.', nowMs); return false; }
  if (plot.watered) { setMessage(state, 'Already watered today.', nowMs); return false; }
  plot.watered = true;
  plot.dryDays = 0;
  setMessage(state, `Watered the ${CROPS[plot.crop].name}.`, nowMs);
  return true;
}

export function harvestPlot(state, plotIndex, nowMs) {
  const plot = state.plots[plotIndex];
  if (!isReady(plot)) { setMessage(state, 'Not ripe yet — wait for it to glow.', nowMs); return false; }
  const cropId = plot.crop;
  state.harvest[cropId] += 1;
  state.harvestedTotal += 1;
  state.plots[plotIndex] = { crop: null, growth: 0, watered: false, dryDays: 0, wilted: false };
  setMessage(state, `Harvested a ${CROPS[cropId].name}! Sell it with S for ${CROPS[cropId].sellPrice} coins.`, nowMs);
  return true;
}

export function clearPlot(state, plotIndex, nowMs) {
  const plot = state.plots[plotIndex];
  if (!plot.crop) return false;
  const wasWilted = plot.wilted;
  state.plots[plotIndex] = { crop: null, growth: 0, watered: false, dryDays: 0, wilted: false };
  setMessage(state, wasWilted ? 'Cleared the wilted crop. The bed is ready again.' : 'Cleared the bed.', nowMs);
  return true;
}

export function buySeeds(state, cropId, nowMs) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) {
    setMessage(state, `Not enough coins for ${crop.name} seeds (${crop.seedPrice}).`, nowMs);
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  setMessage(state, `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`, nowMs);
  return true;
}

export function sellHarvest(state, nowMs) {
  let earned = 0;
  let count = 0;
  for (const cropId of CROP_ORDER) {
    earned += state.harvest[cropId] * CROPS[cropId].sellPrice;
    count += state.harvest[cropId];
    state.harvest[cropId] = 0;
  }
  if (count === 0) { setMessage(state, 'Nothing harvested to sell yet.', nowMs); return 0; }
  state.coins += earned;
  state.earnedTotal += earned;
  setMessage(state, `Sold ${count} crops for ${earned} coins!`, nowMs);
  return earned;
}

/** Advance one day: watered crops grow, dry crops edge toward wilting, seasons turn. */
export function endDay(state, nowMs) {
  state.daysPlayed += 1;
  for (const plot of state.plots) {
    if (!plot.crop || plot.wilted) continue;
    if (plot.watered) {
      plot.growth += seasonMultiplier(state, plot.crop);
      plot.watered = false;
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= WILT_AFTER_DRY_DAYS) plot.wilted = true;
    }
  }
  state.day += 1;
  state.dayInSeason += 1;
  if (state.dayInSeason > DAYS_PER_SEASON) {
    state.dayInSeason = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    const season = currentSeason(state);
    setMessage(state, `${season.name} has arrived! ${season.id === 'winter' ? 'Only carrots grow now.' : `Best crops: ${CROP_ORDER.filter((id) => CROPS[id].bestSeasons.includes(season.id)).map((id) => CROPS[id].name).join(', ')}.`}`, nowMs);
  } else {
    setMessage(state, `Day ${state.day} — ${seasonDayLabel(state)}. Water anything thirsty!`, nowMs);
  }
}
