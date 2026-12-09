/** Trace the path of every piece that moves during a shot. Shared by slow-motion replays and shot cards. */
import type { Kind, World } from '../core/physics';

export interface Path {
  kind: Kind;
  pts: { x: number; y: number }[];
}

export class PathRecorder {
  private paths = new Map<number, Path>();

  /** Call once per physics step. Samples every `every` steps, plus the first and last points. */
  sample(w: World, every = 3): void {
    for (const b of w.bodies) {
      const moving = b.vx !== 0 || b.vy !== 0;
      let p = this.paths.get(b.id);
      if (!p) {
        if (!moving) continue;
        p = { kind: b.kind, pts: [] };
        this.paths.set(b.id, p);
      }
      const last = p.pts[p.pts.length - 1];
      if (!b.active) {
        // pocketed: one last point where it dropped
        if (last && (last.x !== b.x || last.y !== b.y)) p.pts.push({ x: b.x, y: b.y });
        continue;
      }
      if (moving && (w.steps % every === 0 || !last)) p.pts.push({ x: b.x, y: b.y });
      else if (!moving && last && (last.x !== b.x || last.y !== b.y)) p.pts.push({ x: b.x, y: b.y });
    }
  }

  list(): Path[] {
    return [...this.paths.values()].filter((p) => p.pts.length > 1);
  }
}
