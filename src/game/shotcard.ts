/**
 * Shot card: a portrait image of one shot — the board before it, every piece's path, and
 * where they ended up — with a headline, ready to save or share.
 */
import { BOARD, COIN_R, POCKETS, STRIKER_R } from '../core/constants';
import { MatchState, ShotInput, shotWorld } from '../core/rules';
import { PathRecorder } from './paths';
import { boardTexture, bodySprite, makeCanvas } from './textures';
import { boardTheme } from './themes';

export interface ShotCardText {
  headline: string;
  byline: string;
  footer: string;
}

const W = 1080;
const H = 1350;

/** Draw the card. `pre` is the state just before the shot (whose turn it was, coins, board mods). */
export function drawShotCard(pre: MatchState, input: ShotInput, text: ShotCardText, look: { board: string; striker: string }): HTMLCanvasElement {
  const world = shotWorld(pre, input, false);
  const rec = new PathRecorder();
  const start = world.bodies.map((b) => ({ id: b.id, kind: b.kind, x: b.x, y: b.y, a: b.a }));
  let guard = 0;
  while (!world.isResting() && guard++ < 7000) {
    world.step();
    rec.sample(world, 2);
  }

  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d')!;
  // backdrop: ebony with a warm glow
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#3a2c23');
  bg.addColorStop(1, '#241b16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 760, 80, W / 2, 760, 700);
  glow.addColorStop(0, 'rgba(198,168,120,0.18)');
  glow.addColorStop(1, 'rgba(198,168,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  // Dumbara weave stripe
  const weave = ['#6f4535', '#c6a878', '#30251e', '#e8d9bc', '#66705a', '#30251e', '#8e2f25', '#30251e'];
  const widths = [14, 2, 6, 1, 8, 2, 3, 2];
  for (let x = 0, i = 0; x < W; i++) {
    const w = widths[i % widths.length] * 2;
    ctx.fillStyle = weave[i % weave.length];
    ctx.fillRect(x, 0, w, 14);
    ctx.fillRect(x, H - 14, w, 14);
    x += w;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#c6a878';
  ctx.font = '700 30px "Abhaya Libre", Georgia, serif';
  ctx.fillText('C E Y R O M', W / 2, 84);
  ctx.fillStyle = '#f1e6cf';
  ctx.font = '800 84px "Abhaya Libre", "Arima", "Noto Serif Sinhala", Georgia, serif';
  ctx.fillText(text.headline, W / 2, 182, W - 120);
  ctx.fillStyle = '#b8a688';
  ctx.font = '500 34px Yaldevi, Catamaran, system-ui, sans-serif';
  ctx.fillText(text.byline, W / 2, 238, W - 120);

  // board
  const size = 900;
  const full = BOARD.half + BOARD.frame;
  const S = size / (2 * full);
  const ox = (W - size) / 2;
  const oy = 300;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 14;
  ctx.drawImage(boardTexture(boardTheme(look.board), S * 1.2), ox, oy, size, size);
  ctx.restore();
  const cx = ox + size / 2;
  const cy = oy + size / 2;
  const at = (x: number, y: number) => ({ x: cx + x * S, y: cy + y * S });
  const sprite = (kind: 'white' | 'black' | 'queen' | 'striker', x: number, y: number, a: number, alpha: number) => {
    const r = kind === 'striker' ? STRIKER_R : COIN_R;
    const spr = bodySprite(kind, S * 1.4, look.striker);
    const sz = (2 * r + 4) * S;
    const p = at(x, y);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(a);
    ctx.drawImage(spr, -sz / 2, -sz / 2, sz, sz);
    ctx.restore();
  };
  // where everything started, faint
  for (const b of start) sprite(b.kind, b.x, b.y, b.a, b.kind === 'striker' ? 0.5 : 0.28);
  // paths
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const p of rec.list()) {
    ctx.beginPath();
    p.pts.forEach((q, i) => {
      const s = at(q.x, q.y);
      if (i) ctx.lineTo(s.x, s.y);
      else ctx.moveTo(s.x, s.y);
    });
    ctx.strokeStyle = p.kind === 'striker' ? '#c6a878' : p.kind === 'queen' ? '#b23a2c' : p.kind === 'black' ? '#2a1f19' : '#fbf3e3';
    ctx.lineWidth = p.kind === 'striker' ? 5 : 4;
    ctx.globalAlpha = 0.9;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // where everything ended up
  for (const b of world.bodies) if (b.active) sprite(b.kind, b.x, b.y, b.a, 1);
  // pocketed pieces: a ring around the pocket they dropped into
  for (const pk of world.pocketLog) {
    const P = at(POCKETS[pk.pocket].x, POCKETS[pk.pocket].y);
    ctx.beginPath();
    ctx.arc(P.x, P.y, (BOARD.pocketR + 7) * S, 0, Math.PI * 2);
    ctx.strokeStyle = pk.kind === 'striker' ? '#b23a2c' : pk.kind === 'queen' ? '#d9b978' : '#c6a878';
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#b8a688';
  ctx.font = '500 30px Yaldevi, Catamaran, system-ui, sans-serif';
  ctx.fillText(text.footer, W / 2, H - 52, W - 120);
  return c;
}

/** Share the image where the device can, otherwise download it. */
export async function shareOrSave(canvas: HTMLCanvasElement, filename: string, title: string): Promise<'shared' | 'saved' | 'cancelled' | 'failed'> {
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) return 'failed';
  const file = new File([blob], filename, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] }) && navigator.share) {
    try {
      await navigator.share({ files: [file], title });
      return 'shared';
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return 'saved';
  } catch {
    return 'failed';
  }
}
