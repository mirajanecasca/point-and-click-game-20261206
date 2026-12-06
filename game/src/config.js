// The Lantern Keeper of Pulau Senja — configuration and shared constants.
// An original point-and-click adventure: Nara, keeper of the Senja lighthouse,
// must relight the great lamp before the fishing fleet returns at dawn.
export const GAME_TITLE = 'The Lantern Keeper of Pulau Senja';
export const GAME_SUBTITLE = 'a point-and-click adventure';

export const STEP = 1 / 60;
export const WALK_SPEED = 0.22; // scene-width fractions per second
export const HERO_GROUND = { cliff: 0.88, cottage: 0.86, lamp: 0.84 };

export const SCENES = {
  cliff: {
    name: 'Cliff Path — dusk',
    sky: ['#2b3a67', '#7a5a8c', '#e08a5a'],
    sea: '#274b63',
    ground: '#3a2f45',
    objective: 'Find a way into the lighthouse',
  },
  cottage: {
    name: "Keeper's Cottage",
    sky: ['#4a2f35', '#7a4a38', '#c98a4a'],
    sea: '#2a2f3a',
    ground: '#4a3428',
    objective: 'Gather what the lamp needs',
  },
  lamp: {
    name: 'Lamp Room',
    sky: ['#1c2340', '#3a2f5e', '#8a5a7a'],
    sea: '#1c2a44',
    ground: '#2c2438',
    objective: 'Light the great lamp',
  },
  dawn: {
    name: 'Dawn over Senja',
    sky: ['#f7c873', '#f49a5a', '#e86a6a'],
    sea: '#e08a5a',
    ground: '#5a3a4a',
    objective: 'The light is back',
  },
};

export const ITEMS = {
  rope: { name: 'Coiled Rope', short: 'Rope', color: '#c9a86a' },
  key: { name: 'Brass Key', short: 'Key', color: '#e8c25a' },
  oil: { name: 'Lamp Oil', short: 'Oil', color: '#7a5a2a' },
  flint: { name: 'Flint Striker', short: 'Flint', color: '#8a8f96' },
  wick: { name: 'Spare Wick', short: 'Wick', color: '#e8ddc0' },
};

export const DIALOGUE = {
  intro: 'The lamp is dark — and the fleet comes home at dawn. I have to relight it.',
  rope: 'A good coil of rope. Never know when a keeper needs rope.',
  rowboatAgain: 'The old rowboat. It has carried me to the fleet and back a hundred times.',
  cottageLocked: 'The cottage door is stuck — the sea air swelled the wood. A good shove… there.',
  drawer: 'The brass key, right where I left it. The lighthouse door will open now.',
  drawerEmpty: 'Only dust and a drawing of the fleet, in a child’s hand. Mine, long ago.',
  oil: 'Lamp oil, full to the brim. The lamp drinks a lot on a dark night.',
  fireplace: 'The flint striker, warm from the mantel. One good spark is all it takes.',
  cat: 'Mochi blinks at me, slow and unbothered. “Guard the house,” I tell her.',
  window: 'Beyond the glass, the sea is turning the colour of bruised plums.',
  doorLocked: 'Locked. The brass key should fit — if I still had it… I do. It turns!',
  doorUnlocked: 'The lighthouse door stands open. Up the stairs, to the lamp room.',
  lampDry: 'The lamp is dry as bone. It needs oil before any spark will catch.',
  lampOiled: 'Oil in the lamp. Now — strike the flint, and let there be light.',
  lampLit: 'The light is back. Welcome home, fleet of Senja.',
  crank: 'The lens crank turns smooth. When the lamp burns, this throws its light to sea.',
  wick: 'A spare wick, trimmed and ready. The lamp’s own wick will do tonight.',
  gull: 'A gull watches me from the rail, unimpressed. “You could help,” I say. It does not.',
  stoneLantern: 'The stone lantern my grandmother set here. Its little flame still burns.',
  stairs: 'Down the winding stairs, back to the cliff path.',
  noUse: 'That does not work here.',
  needOil: 'A spark alone will not light a dry lamp. It needs oil first.',
  needFlint: 'The lamp is oiled, but I need a spark. The flint striker, then.',
  win: 'Dawn breaks over Senja, and the lamp’s beam sweeps the harbour. The fleet is home.',
};
