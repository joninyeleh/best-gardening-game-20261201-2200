// Crop, season and economy tuning for Sunpatch Garden.
// Every crop pays off on a different schedule, and every season rewards
// a different crop, so planting is a real choice, not a routine.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// 12 beds: 4 columns x 3 rows.
export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_WIDTH = 218;
export const PLOT_HEIGHT = 118;
export const GARDEN_ORIGIN_X = 96;
export const GARDEN_ORIGIN_Y = 168;
export const PLOT_GAP_X = 28;
export const PLOT_GAP_Y = 26;

export const DAYS_PER_SEASON = 5;
export const STARTING_COINS = 40;

export const SEASONS = [
  { id: 'spring', name: 'Spring', sky: '#aee3f5', grass: '#7ec850', accent: '#ff8fb3', leaf: '#4da34d' },
  { id: 'summer', name: 'Summer', sky: '#8fd4ff', grass: '#69b844', accent: '#ffd23e', leaf: '#2f8f2f' },
  { id: 'autumn', name: 'Autumn', sky: '#f7c98b', grass: '#b98a3e', accent: '#ff7b2f', leaf: '#c96a1e' },
  { id: 'winter', name: 'Winter', sky: '#dfe9f2', grass: '#cfd8c2', accent: '#7fb3e8', leaf: '#7a8a6a' },
];

// daysToGrow: days of watering needed from seed to ripe.
// bestSeasons: grows at full speed there, half speed elsewhere, not at all in winter (except carrot).
export const CROPS = {
  tomato: {
    id: 'tomato', name: 'Tomato', seedPrice: 3, sellPrice: 9,
    daysToGrow: 2, bestSeasons: ['summer'], colour: '#e23b2e', leafColour: '#2f8f2f',
    blurb: 'Fast and thirsty — loves summer sun.',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', seedPrice: 2, sellPrice: 6,
    daysToGrow: 3, bestSeasons: ['spring', 'autumn'], colour: '#ff7b2f', leafColour: '#3a9e4b',
    blurb: 'Patient and hardy — even grows in winter.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', seedPrice: 6, sellPrice: 20,
    daysToGrow: 4, bestSeasons: ['autumn'], colour: '#ff8c1a', leafColour: '#2f7d32',
    blurb: 'Slow, big, and worth the wait in autumn.',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', seedPrice: 4, sellPrice: 12,
    daysToGrow: 3, bestSeasons: ['summer'], colour: '#ffd23e', leafColour: '#3a7d2c',
    blurb: 'Tall and cheerful — a summer showpiece.',
  },
};

export const CROP_ORDER = ['tomato', 'carrot', 'pumpkin', 'sunflower'];

// A plot left dry for this many days in a row wilts its crop.
export const WILT_AFTER_DRY_DAYS = 2;
