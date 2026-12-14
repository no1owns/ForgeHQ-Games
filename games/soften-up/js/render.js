// Generic ink-style drawing primitives and the per-frame draw loop. Prop
// shapes here (tree/bench/crate/stall) are reusable building blocks; WHERE
// they're placed, and the rest of a specific scene's layout, is level
// knowledge (see levels/gathering.js's scenery function).
import { ctx as g } from './canvas.js';
import { W, H, ink, paper, sage, clay } from './constants.js';

export function line(points, color = ink, width = 1.7) {
  g.beginPath();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}

export function oval(x, y, rx, ry, fill = paper, stroke = ink, width = 1.6) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.stroke();
  }
}

export function poly(points, fill = paper) {
  g.beginPath();
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = ink;
  g.lineWidth = 1.8;
  g.stroke();
}

export function tree(x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  poly([[-6, 0], [-9, -55], [0, -64], [7, -48], [6, 0]]);
  line([[-3, -4], [-5, -42], [-18, -58]]);
  line([[3, -17], [3, -43], [20, -62]]);
  g.beginPath();
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r = 1 + 0.12 * Math.sin(i * 2.7) + 0.07 * Math.cos(i * 4.1);
    const xx = Math.cos(a) * 43 * r;
    const yy = -70 + Math.sin(a) * 34 * r;
    i ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
  }
  g.closePath();
  g.fillStyle = paper;
  g.fill();
  g.strokeStyle = ink;
  g.lineWidth = 2;
  g.stroke();
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4, r = 8 + (i % 6) * 5;
    const xx = Math.cos(a) * r, yy = -70 + Math.sin(a) * r * 0.75;
    line([[xx - 3, yy], [xx, yy + 4], [xx + 4, yy]], ink, 1);
  }
  g.restore();
}

export function bench(x, y) {
  poly([[x - 48, y - 26], [x + 28, y - 43], [x + 43, y - 30], [x - 34, y - 12]]);
  poly([[x - 48, y - 45], [x + 28, y - 62], [x + 28, y - 43], [x - 48, y - 26]]);
  for (let i = 0; i < 3; i++) line([[x - 45, y - 41 + i * 5], [x + 26, y - 57 + i * 5]], ink, 1);
  line([[x - 34, y - 12], [x - 34, y + 6], [x - 39, y + 7]]);
  line([[x + 43, y - 30], [x + 43, y - 11], [x + 37, y - 10]]);
}

export function crate(x, y, solved) {
  const fill = solved ? sage : paper;
  poly([[x - 27, y - 18], [x + 4, y - 33], [x + 31, y - 18], [x, y - 3]], fill);
  poly([[x - 27, y - 18], [x, y - 3], [x, y + 28], [x - 27, y + 12]], fill);
  poly([[x, y - 3], [x + 31, y - 18], [x + 31, y + 12], [x, y + 28]], fill);
  line([[x - 23, y - 12], [x - 4, y + 20]]);
  line([[x + 4, y + 20], [x + 26, y - 12]]);
}

export function stall(x, y, second, solved) {
  const k = second ? 0.75 : 1;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  poly([[-58, -20], [40, -44], [63, -24], [-36, 1]]);
  poly([[-58, -20], [-36, 1], [-36, 39], [-58, 18]]);
  poly([[-36, 1], [63, -24], [63, 15], [-36, 39]], second && solved ? sage : paper);
  line([[-52, -20], [-52, -92]]);
  line([[57, -25], [57, -88]]);
  poly([[-65, -87], [35, -112], [70, -87], [-30, -61]], paper);
  for (let i = 0; i < 5; i++) line([[-61 + i * 20, -87 - i * 5], [-26 + i * 20, -64 - i * 5]], ink, 1.2);
  g.restore();
}

export function person(p, state) {
  const { x, y } = p;
  const b = Math.sin(state.clock * 9 + (p.phase || state.clock * 9)) * p.walk * 2;
  g.save();
  g.translate(x, y);
  oval(0, 11, 12, 4, '#302f2912', null);
  const active = p === state.player || state.invited.includes(p.id);
  if (active) oval(0, 10, 19, 9, null, sage, 2.8);
  if (p.role === 'lonely' && !state.done[0]) {
    line([[-10, -36], [-14, -42]], clay, 2);
    line([[0, -39], [0, -45]], clay, 2);
  }
  if (p.role === 'queue' && !state.done[2]) {
    line([[-6, -37], [0, -44], [5, -38], [10, -45]], clay, 2);
  }
  oval(0, -22 + b, 8, 9, paper);
  g.beginPath();
  g.moveTo(-3, -13 + b);
  g.bezierCurveTo(-15, -9, -14, 9, -5, 9);
  g.quadraticCurveTo(0, 11, 5, 9);
  g.bezierCurveTo(15, 9, 14, -9, 3, -13 + b);
  g.fillStyle = p === state.player ? sage : paper;
  g.fill();
  g.strokeStyle = ink;
  g.lineWidth = 2;
  g.stroke();
  const a = Math.sin(state.clock * 11 + (p.phase || state.clock * 11)) * p.walk * 6;
  line([[-7, 8], [-8 + a, 17], [-12 + a, 18]], ink, 2);
  line([[7, 8], [8 - a, 17], [12 - a, 18]], ink, 2);
  line([[-10, -4], [-15, -1 + a * 0.4]], ink, 2);
  line([[10, -4], [15, -1 - a * 0.4]], ink, 2);
  if (p === state.player) {
    g.fillStyle = ink;
    g.font = '10px system-ui';
    g.textAlign = 'center';
    g.fillText('YOU', 0, 32);
  }
  g.restore();
}

// `level.scenery(state)` draws everything in world space behind the
// characters (ground, path, props) using the primitives above.
export function draw(state, level) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = paper;
  g.fillRect(0, 0, W, H);
  g.setTransform(state.zoom, 0, 0, state.zoom, W / 2 - state.cam.x * state.zoom, H / 2 - state.cam.y * state.zoom);
  level.scenery(state);
  [...state.people, state.player].sort((a, b) => a.y - b.y).forEach((p) => person(p, state));
  for (const f of state.fx) {
    const r = 10 + (1 - f.life) * 70;
    oval(f.x, f.y, r, r * 0.6, null, `rgba(111,131,87,${f.life})`, 2);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
}
