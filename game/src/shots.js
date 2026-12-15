// The three staged frames behind ?shot=start|play|end. Each one is the real rules played forward:
// the run is put on a scene, a fixed set of differences is sealed in a fixed order, a hint is
// spent where the scene asks for one, and the clock is set to the moment shown. Nothing here draws
// a picture itself, so a staged frame is a frame the game really reaches, and the same seed gives
// the same one every time.
import { RULES } from './config.js';
import { createRun } from './rules.js';

/** Each stage: the scene to show, which differences are sealed, the clock, and the lens' spot. */
const STAGES = {
  start: {
    sceneIndex: 0,
    order: [1, 4, 5],
    clock: 78,
    lens: null,
    hint: false,
    miss: null,
  },
  play: {
    sceneIndex: 1,
    order: [1, 6, 2, 4, 7],
    clock: 63,
    lens: { x: 232, y: 250 },
    hint: true,
    miss: null,
  },
  end: {
    sceneIndex: 2,
    order: [0, 2, 4, 5, 6, 7, 8, 9],
    clock: 13,
    lens: null,
    hint: false,
    miss: { panel: 1, x: 236, y: 466 },
  },
};

/**
 * Put `run` into the staged frame named `name` (any other name is the start) and return the view
 * the board should draw: the screen, the lens and the best score shown.
 */
export function stageShot(name, run, best) {
  const stage = STAGES[name] ?? STAGES.start;
  run.restart();
  run.startScene(stage.sceneIndex);
  const state = run.state;
  // let the "scene dealt" banner fall away before the frame is taken
  state.banner = 0;
  const scene = run.scene();
  for (const index of stage.order) {
    const diff = scene.differences[index];
    if (!diff) continue;
    run.tap(diff.x, diff.y, 0);
    state.flash = 0;
    state.banner = 0;
  }
  if (stage.hint) run.hint();
  state.clock = stage.clock;
  state.foundAt = 0;
  state.clears = stage.sceneIndex;
  state.comboTimer = stage.hint ? RULES.comboSeconds : 0;
  if (stage.miss !== null) {
    run.tap(stage.miss.x, stage.miss.y, stage.miss.panel);
    state.flash = 0.4;
    state.clock = stage.clock;
  }
  return { screen: 'play', lens: stage.lens, best: Math.max(best, state.score) };
}
