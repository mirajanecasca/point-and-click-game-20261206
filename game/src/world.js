// The Lantern Keeper of Pulau Senja — game state and rules.
// The world is three scenes (cliff, cottage, lamp room) plus a dawn finale. Nara
// walks where the player clicks, hotspots are examined, collected or used, and
// the puzzle chain is: rope and key on the cliff and in the cottage, oil and
// flint for the lamp, then light it before dawn. Every action is a plain
// method so the screenshot stager can drive the same rules the player uses.
import { DIALOGUE, HERO_GROUND, ITEMS, SCENES, WALK_SPEED } from './config.js';
import { sfx } from './audio.js';

const TYPE_SPEED = 42; // dialogue characters per second

export function createWorld(seed = 1) {
  const world = {
    seed,
    screen: 'title', // title | play | help | won
    scene: 'cliff',
    time: 0,
    playTime: 0,
    clicks: 0,
    hero: { x: 0.42, facing: 1, walking: false, targetX: null, bob: 0 },
    inventory: [],
    selected: null,
    hover: null,
    focusIndex: -1,
    flags: {},
    dialogue: { speaker: '', text: '', shown: 0, done: true },
    objective: SCENES.cliff.objective,
    pendingAction: null,
    winAt: null,
    instant: false,
    status: 'Click anywhere to begin',
  };

  // ---- dialogue -----------------------------------------------------------
  world.say = function say(speaker, text, instant = false) {
    world.dialogue = { speaker, text, shown: instant ? text.length : 0, done: instant };
    world.status = `${speaker}: ${text}`;
  };

  world.sayLine = function sayLine(key, instant = false) {
    world.say('Nara', DIALOGUE[key] ?? key, instant);
  };

  // ---- inventory ----------------------------------------------------------
  world.has = function has(item) {
    return world.inventory.includes(item);
  };

  world.collect = function collect(item, lineKey) {
    if (world.has(item)) return false;
    world.inventory.push(item);
    world.flags[`got_${item}`] = true;
    sfx.pickup();
    if (lineKey) world.sayLine(lineKey, world.instant);
    return true;
  };

  world.consume = function consume(item) {
    const i = world.inventory.indexOf(item);
    if (i >= 0) world.inventory.splice(i, 1);
    if (world.selected === item) world.selected = null;
  };

  world.select = function select(item) {
    world.selected = world.selected === item ? null : item;
    sfx.click();
  };

  // ---- movement -----------------------------------------------------------
  world.walkTo = function walkTo(x, then = null) {
    const clamped = Math.min(0.96, Math.max(0.04, x));
    world.hero.targetX = clamped;
    world.hero.walking = true;
    world.pendingAction = then;
    if (world.instant) {
      world.hero.x = clamped;
      world.hero.walking = false;
      world.hero.targetX = null;
      const action = world.pendingAction;
      world.pendingAction = null;
      if (action) action();
    }
  };

  world.step = function step(dt) {
    world.time += dt;
    if (world.screen === 'play') world.playTime += dt;
    const d = world.dialogue;
    if (!d.done) {
      d.shown = Math.min(d.text.length, d.shown + TYPE_SPEED * dt);
      if (d.shown >= d.text.length) d.done = true;
    }
    const hero = world.hero;
    if (hero.walking && hero.targetX !== null) {
      const dx = hero.targetX - hero.x;
      const stepSize = WALK_SPEED * dt;
      hero.facing = dx >= 0 ? 1 : -1;
      hero.bob += dt * 9;
      if (Math.abs(dx) <= stepSize) {
        hero.x = hero.targetX;
        hero.walking = false;
        hero.targetX = null;
        const action = world.pendingAction;
        world.pendingAction = null;
        if (action) action();
      } else {
        hero.x += Math.sign(dx) * stepSize;
        if (Math.floor(world.time * 3) !== Math.floor((world.time - dt) * 3)) sfx.step();
      }
    }
    // After the lamp is lit, dawn arrives and the game is won.
    if (world.flags.lampLit && world.screen === 'play' && world.winAt === null) {
      world.winAt = world.time + 2.2;
    }
    if (world.winAt !== null && world.time >= world.winAt && world.screen === 'play') {
      world.screen = 'won';
      world.scene = 'dawn';
      world.winAt = null;
      sfx.win();
    }
  };

  // ---- scenes -------------------------------------------------------------
  world.changeScene = function changeScene(name) {
    world.scene = name;
    world.objective = SCENES[name].objective;
    world.hero.x = name === 'cliff' ? 0.5 : name === 'cottage' ? 0.82 : 0.3;
    world.hero.facing = name === 'lamp' ? 1 : -1;
    world.hero.walking = false;
    world.hero.targetX = null;
    world.pendingAction = null;
    world.selected = null;
    world.focusIndex = -1;
    world.hover = null;
    sfx.door();
  };

  // ---- hotspot actions ----------------------------------------------------
  // Each hotspot: { id, label, x, y, r, approach, verb, act }. `act` runs once
  // Nara has walked to `approach`. Clicking a hotspot with an item selected
  // tries to use the item on it first.
  world.hotspots = function hotspots() {
    const f = world.flags;
    if (world.scene === 'cliff') {
      return [
        {
          id: 'lighthouseDoor', label: 'Lighthouse Door', x: 0.8, y: 0.6, r: 0.055, approach: 0.74,
          verb: 'Open',
          act() {
            if (!f.doorUnlocked) {
              if (world.has('key')) {
                f.doorUnlocked = true;
                sfx.unlock();
                world.say('Nara', 'It turns! The lighthouse door stands open.', world.instant);
              } else {
                sfx.deny();
                world.say('Nara', 'Locked tight. The brass key is in the cottage drawer — I hope.', world.instant);
              }
              return;
            }
            world.sayLine('doorUnlocked', world.instant);
            world.changeScene('lamp');
          },
        },
        {
          id: 'cottageDoor', label: 'Cottage Door', x: 0.14, y: 0.58, r: 0.05, approach: 0.2,
          verb: 'Enter',
          act() {
            if (!f.cottageVisited) {
              f.cottageVisited = true;
              world.sayLine('cottageLocked', world.instant);
            }
            world.changeScene('cottage');
          },
        },
        {
          id: 'rowboat', label: 'Old Rowboat', x: 0.44, y: 0.86, r: 0.06, approach: 0.44,
          verb: 'Search',
          act() {
            if (!f.got_rope) world.collect('rope', 'rope');
            else world.sayLine('rowboatAgain', world.instant);
          },
        },
        {
          id: 'stoneLantern', label: 'Stone Lantern', x: 0.62, y: 0.74, r: 0.045, approach: 0.62,
          verb: 'Look',
          act() {
            world.sayLine('stoneLantern', world.instant);
          },
        },
        {
          id: 'gull', label: 'A Gull', x: 0.3, y: 0.16, r: 0.04, approach: 0.3,
          verb: 'Look',
          act() {
            world.sayLine('gull', world.instant);
          },
        },
      ];
    }
    if (world.scene === 'cottage') {
      return [
        {
          id: 'drawer', label: 'Old Drawer', x: 0.2, y: 0.52, r: 0.055, approach: 0.24,
          verb: 'Open',
          act() {
            if (!f.got_key) world.collect('key', 'drawer');
            else world.sayLine('drawerEmpty', world.instant);
          },
        },
        {
          id: 'oilShelf', label: 'Oil Shelf', x: 0.72, y: 0.36, r: 0.05, approach: 0.68,
          verb: 'Take',
          act() {
            if (!f.got_oil) world.collect('oil', 'oil');
            else world.say('Nara', 'The shelf holds jars of preserves now — and a very smug cat, below.', world.instant);
          },
        },
        {
          id: 'fireplace', label: 'Fireplace', x: 0.5, y: 0.58, r: 0.06, approach: 0.5,
          verb: 'Search',
          act() {
            if (!f.got_flint) world.collect('flint', 'fireplace');
            else world.say('Nara', 'The fire crackles low. Mochi owns this spot, not me.', world.instant);
          },
        },
        {
          id: 'cat', label: 'Mochi the Cat', x: 0.64, y: 0.84, r: 0.045, approach: 0.6,
          verb: 'Pet',
          act() {
            world.sayLine('cat', world.instant);
            sfx.pickup();
          },
        },
        {
          id: 'window', label: 'Window', x: 0.9, y: 0.3, r: 0.045, approach: 0.84,
          verb: 'Look',
          act() {
            world.sayLine('window', world.instant);
          },
        },
        {
          id: 'cottageExit', label: 'Door — Outside', x: 0.06, y: 0.6, r: 0.05, approach: 0.1,
          verb: 'Leave',
          act() {
            world.changeScene('cliff');
          },
        },
      ];
    }
    // lamp room (and dawn, which reuses the room)
    return [
      {
        id: 'greatLamp', label: 'The Great Lamp', x: 0.5, y: 0.4, r: 0.075, approach: 0.5,
        verb: f.lampLit ? 'Admire' : 'Tend',
        act() {
          if (f.lampLit) {
            world.sayLine('lampLit', world.instant);
            return;
          }
          if (!f.lampOiled) {
            if (world.has('oil')) {
              f.lampOiled = true;
              world.consume('oil');
              sfx.pour();
              world.sayLine('lampOiled', world.instant);
            } else {
              sfx.deny();
              world.sayLine('lampDry', world.instant);
            }
            return;
          }
          if (world.has('flint')) {
            f.lampLit = true;
            sfx.strike();
            world.sayLine('lampLit', world.instant);
          } else {
            sfx.deny();
            world.sayLine('needFlint', world.instant);
          }
        },
      },
      {
        id: 'crank', label: 'Lens Crank', x: 0.78, y: 0.6, r: 0.05, approach: 0.74,
        verb: 'Turn',
        act() {
          world.sayLine('crank', world.instant);
          sfx.click();
        },
      },
      {
        id: 'wickLedge', label: 'Wick Ledge', x: 0.18, y: 0.54, r: 0.05, approach: 0.22,
        verb: 'Take',
        act() {
          if (!f.got_wick) world.collect('wick', 'wick');
          else world.say('Nara', 'Spare wicks, a rag, and a tin of tea. A keeper’s ledge.', world.instant);
        },
      },
      {
        id: 'stairs', label: 'Stairs Down', x: 0.92, y: 0.82, r: 0.05, approach: 0.88,
        verb: 'Go down',
        act() {
          world.sayLine('stairs', world.instant);
          world.changeScene('cliff');
        },
      },
    ];
  };

  // ---- using an inventory item on a hotspot -------------------------------
  world.useItemOn = function useItemOn(item, hs) {
    const f = world.flags;
    if (!hs) return false;
    if (item === 'key' && hs.id === 'lighthouseDoor' && !f.doorUnlocked) {
      f.doorUnlocked = true;
      sfx.unlock();
      world.say('Nara', 'The brass key turns — the lighthouse door stands open.', world.instant);
      world.selected = null;
      return true;
    }
    if (item === 'oil' && hs.id === 'greatLamp' && !f.lampOiled) {
      f.lampOiled = true;
      world.consume('oil');
      sfx.pour();
      world.sayLine('lampOiled', world.instant);
      world.selected = null;
      return true;
    }
    if (item === 'flint' && hs.id === 'greatLamp' && f.lampOiled && !f.lampLit) {
      f.lampLit = true;
      sfx.strike();
      world.sayLine('lampLit', world.instant);
      world.selected = null;
      return true;
    }
    if (item === 'flint' && hs.id === 'greatLamp' && !f.lampOiled) {
      sfx.deny();
      world.sayLine('needOil', world.instant);
      world.selected = null;
      return true;
    }
    if (item === 'wick' && hs.id === 'greatLamp') {
      world.sayLine('wick', world.instant);
      world.selected = null;
      return true;
    }
    sfx.deny();
    world.say('Nara', `${ITEMS[item].name} — ${DIALOGUE.noUse}`, world.instant);
    world.selected = null;
    return true;
  };

  // ---- clicking -----------------------------------------------------------
  world.clickHotspot = function clickHotspot(hs) {
    world.clicks += 1;
    if (world.selected) {
      const item = world.selected;
      world.walkTo(hs.approach, () => world.useItemOn(item, hs));
      return;
    }
    world.walkTo(hs.approach, () => hs.act());
  };

  world.clickGround = function clickGround(x) {
    world.clicks += 1;
    world.selected = null;
    world.walkTo(x);
  };

  world.start = function start() {
    world.screen = 'play';
    world.sayLine('intro');
  };

  // Reset every field in place (never swap the object: the methods close over
  // this world, so a fresh object would leave rendering reading stale state).
  world.restart = function restart() {
    world.screen = 'play';
    world.scene = 'cliff';
    world.time = 0;
    world.playTime = 0;
    world.clicks = 0;
    world.hero = { x: 0.42, facing: 1, walking: false, targetX: null, bob: 0 };
    world.inventory = [];
    world.selected = null;
    world.hover = null;
    world.focusIndex = -1;
    world.flags = {};
    world.dialogue = { speaker: '', text: '', shown: 0, done: true };
    world.objective = SCENES.cliff.objective;
    world.pendingAction = null;
    world.winAt = null;
    world.status = 'Click anywhere to begin';
    world.sayLine('intro');
  };

  world.groundY = function groundY() {
    return HERO_GROUND[world.scene] ?? 0.86;
  };

  return world;
}
