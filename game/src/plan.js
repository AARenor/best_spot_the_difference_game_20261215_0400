// The plate's own painter: it walks the plan in order and hands each item to the painter for its
// kind. It owns no art of its own, so a plate is a list of things rather than a drawing routine.
import { painterFor } from './figures.js';

export function byId(plan, id) {
  const item = plan.find((entry) => entry.id === id);
  if (!item) throw new Error('unknown plan id ' + id);
  return item;
}

export function paintPlan(ctx, plan) {
  ctx.save();
  try {
    for (const item of plan) {
      const paint = painterFor(item.kind);
      if (!paint) throw new Error('unknown plan kind ' + item.kind);
      paint(ctx, item);
    }
  } finally {
    ctx.restore();
  }
}
