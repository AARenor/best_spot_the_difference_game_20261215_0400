// What the game is showing: the title card over the room, a plate in play, or the win card over the
// last plate. The renderer keeps these apart from the rules so a staged frame and a played frame go
// through the same drawing code.
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function screenOf(run) {
  if (run.won) return SCREEN_OVER;
  if (run.lost) return SCREEN_OVER;
  if (!run.startedAt) return SCREEN_TITLE;
  return SCREEN_PLAY;
}
