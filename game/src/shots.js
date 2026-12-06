// Screenshot scenes behind ?shot=cliff|cottage|lamp|dawn. Each one plays the
// real rules forward from a fresh world — the same collect/use calls a player
// makes — with walking instant, so the frame is what real play looks like and
// the same seed always gives the same frame. Every staged frame shows a painted
// scene with Nara, three labelled hotspots, a dialogue line and exactly two
// objects in the satchel.
import { DIALOGUE } from './config.js';

function byId(world, id) {
  return world.hotspots().find((hs) => hs.id === id);
}

function use(world, id) {
  const hs = byId(world, id);
  if (hs) hs.act();
}

// The cottage leg every later shot shares: key from the drawer, oil from the
// shelf, flint from the fireplace.
function cottageLeg(world) {
  world.changeScene('cottage');
  use(world, 'drawer');
  use(world, 'oilShelf');
  use(world, 'fireplace');
}

// The climb every lamp-room shot shares: unlock the door with the brass key.
function climbLeg(world) {
  world.changeScene('cliff');
  use(world, 'lighthouseDoor');
  world.changeScene('lamp');
}

export function stageShot(name, world) {
  world.instant = true;
  world.screen = 'play';
  world.time = 6.5; // fixed clock, so fireflies, waves and pulses never move
  world.playTime = 0;
  if (name === 'cottage') {
    world.changeScene('cottage');
    use(world, 'drawer');
    use(world, 'oilShelf');
    world.hero.x = 0.33;
    world.hero.facing = 1;
    world.say('Nara', 'Oil for the lamp. And the flint by the fire — Mochi, guard the house.', true);
    return;
  }
  if (name === 'lamp') {
    cottageLeg(world);
    climbLeg(world);
    use(world, 'greatLamp'); // pours the oil; the can is spent, so the satchel holds key + flint
    world.hero.x = 0.42;
    world.hero.facing = 1;
    world.say('Nara', 'Oil in the lamp. Now — strike the flint, and let there be light.', true);
    return;
  }
  if (name === 'dawn') {
    cottageLeg(world);
    climbLeg(world);
    use(world, 'greatLamp'); // pours the oil
    use(world, 'greatLamp'); // strikes the flint
    world.scene = 'dawn';
    world.hero.x = 0.34;
    world.hero.facing = 1;
    world.say('Nara', 'The light is back. Welcome home, fleet of Senja.', true);
    return;
  }
  // cliff (the cover)
  world.collect('rope', null);
  world.collect('key', null);
  world.hero.x = 0.46;
  world.hero.facing = 1;
  world.say('Nara', 'Rope, key — now the lighthouse door. The lamp is dark, and dawn is coming.', true);
}

export const SHOT_NAMES = ['cliff', 'cottage', 'lamp', 'dawn'];
export { DIALOGUE };
