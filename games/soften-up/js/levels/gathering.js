// Level 01: The Gathering — a community park. Everything specific to THIS
// level (where things are, which role needs what, what counts as solved)
// lives here; render.js and characters.js only know generic primitives and
// movement patterns. A second level would be a sibling file with the same
// shape, swapped in by engine.js.
import { line, poly, tree, bench, crate, stall, oval, duck, ripple, noticeboard, signpost, blanket } from '../render.js?v=6.5.1';
import { W, H, ink, paper, sage, clay } from '../constants.js?v=6.5.1';
import { ctx as g } from '../canvas.js?v=6.5.1';
import {foliage,fence,planter,flowerPatch,bicycle,umbrella,shadow} from '../scenery.js?v=6.5.1';
import { idleMotionScale } from '../motion.js?v=6.5.1';

// The duck's position is purely a function of time — no stored state
// needed. An ellipse inscribed in the pond (center 155,165; pond radii
// 115,65 — see scenery()'s pond drawing below).
function duckPose(clock) {
  const t = clock * 0.3;
  const rx = 55, ry = 28;
  const x = 155 + Math.cos(t) * rx;
  const y = 165 + Math.sin(t) * ry;
  // Heading follows the velocity vector (tangent to the ellipse).
  const vx = -Math.sin(t) * rx, vy = Math.cos(t) * ry;
  const heading = Math.atan2(vy, vx);
  return { x, y, heading };
}

export const NAME = 'The Gathering';
export const INTRO_HINT = 'It’s picnic day! Pip is new here, Sam has a heavy box, and the tea line is growing.';

// Named landmarks — not consumed by any mechanic yet, kept as level data
// for future use (e.g. hint arrows, a "look here" cue, discoverable markers).
export const spawn=[350,385];
export const SPOTS = [
  { x: 235, y: 300, name: 'bench', r: 65 },
  { x: 520, y: 440, name: 'crate', r: 55 },
  { x: 785, y: 265, name: 'stall', r: 70 },
];

let seed = 17;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
const flecks = Array.from({ length: 470 }, () => [rand() * W, rand() * H, rand() * 8 + 2, rand() * 6]);

// The noticeboard group (optional "mediation" moment — see checkExtras).
const NOTICEBOARD = { x: 195, y: 470 };
const TENSE_A = { x: 160, y: 495 };
const TENSE_B = { x: 235, y: 485 };
const TENSE_RESOLVED_A = { x: 180, y: 500 };
const TENSE_RESOLVED_B = { x: 212, y: 498 };

export function createRoster() {
  return [
    { x: 125, y: 395, name:'Pip', role: 'lonely', home: [125, 395] },
    { x: 270, y: 270, name:'Mabel', role: 'friend', home: [270, 270] },
    { x: 385, y: 485, name:'Sam', role: 'helper', home: [385, 485] },
    { x: 620, y: 520, name:'Jo', role: 'helper', home: [620, 520] },
    { x: 735, y: 345, role: 'queue', home: [735, 345] },
    { x: 790, y: 355, role: 'queue', home: [790, 355] },
    { x: 845, y: 365, role: 'queue', home: [845, 365] },
    { x: TENSE_A.x, y: TENSE_A.y, role: 'tense', home: [TENSE_A.x, TENSE_A.y] },
    { x: TENSE_B.x, y: TENSE_B.y, role: 'tense', home: [TENSE_B.x, TENSE_B.y] },
    ...Array.from({ length: 7 }, (_, i) => ({
      x: 285 + i * 88, y: i % 2 ? 240 : 555, role: 'friend', home: [285 + i * 88, i % 2 ? 240 : 555],
    })),
  ].map((p, i) => ({ ...p, id: i, phase: i * 1.8, walk: 0 }));
}

// Where a role not currently being followed should head once a puzzle is
// solved (characters.js calls this for anyone not wandering/invited).
export function postSolveTarget(p, done, extras) {
  if (done[0] && p.id === 0) return { x: 205, y: 315, speed: 100 };
  if (done[1] && (p.id === 2 || p.id === 3)) return { x: 490 + (p.id - 2) * 65, y: 465, speed: 100 };
  if (done[2] && p.id >= 4 && p.id <= 6) {
    return { x: p.id === 4 ? 760 : 880 + (p.id - 5) * 35, y: p.id === 4 ? 320 : 345, speed: 90 };
  }
  if (p.role === 'tense' && extras && extras.mediation) {
    const target = p.home[0] === TENSE_A.x ? TENSE_RESOLVED_A : TENSE_RESOLVED_B;
    return { x: target.x, y: target.y, speed: 60 };
  }
  return null;
}

export const depthProps = [
 {x:40,y:82,s:.72},{x:310,y:108,s:.8},{x:410,y:105,s:1.05},
 {x:660,y:110,s:1.2},{x:950,y:170,s:1.2},{x:960,y:560,s:1},
 {x:115,y:610,s:1},{x:330,y:620,s:.8},{x:985,y:670,s:1.35},{x:15,y:665,s:1.25}
];
export function scenery(state) {
  g.fillStyle = paper;
  g.fillRect(0, 0, W, H);
  // Frame the park with connected planted borders rather than isolated props.
  g.beginPath();g.moveTo(0,0);g.lineTo(1000,0);g.lineTo(1000,104);g.bezierCurveTo(760,80,690,137,505,105);g.bezierCurveTo(310,60,140,92,0,110);g.closePath();g.fillStyle='#e4e6d6';g.fill();
  g.beginPath();g.moveTo(0,590);g.bezierCurveTo(230,660,330,590,480,650);g.bezierCurveTo(660,690,820,590,1000,605);g.lineTo(1000,680);g.lineTo(0,680);g.closePath();g.fillStyle='#e1e4d1';g.fill();
  fence(42,44,11,35,0);fence(686,65,9,35,2);
  for(const [x,y,k] of [[15,62,.7],[345,82,.8],[500,30,.9],[730,100,.8],[950,70,1],[45,625,1],[260,665,1],[465,665,.9],[710,650,.8],[945,630,1]])foliage(x,y,k);
  for (const [x, y, a, b] of flecks) {
    if (x > 350 && x < 650 && y > 270 && y < 500) continue;
    line([[x, y], [x + a * 0.3, y - b * 0.5], [x + a, y - b * 0.1]], '#77736655', 0.8);
  }
  g.beginPath();
  g.moveTo(0, 450);
  g.bezierCurveTo(220, 380, 280, 160, 500, 200);
  g.bezierCurveTo(750, 235, 820, 485, 1000, 420);
  g.strokeStyle = '#d8d1c1';
  g.lineWidth = 62;
  g.stroke();
  g.strokeStyle = paper;
  g.lineWidth = 58;
  g.stroke();
  g.beginPath();
  g.ellipse(155, 165, 115, 65, 0, 0, Math.PI * 2);
  g.fillStyle = '#d6e2dc';
  g.fill();
  g.strokeStyle = '#8d9d89';
  g.lineWidth = 1.5;
  g.stroke();
  oval(155,165,121,71,null,'#a6ac90',1);
  for (let i = 0; i < 9; i++) line([[85 + i * 15, 145 + (i % 3) * 14], [98 + i * 15, 143 + (i % 3) * 14]], ink, 0.8);
  // Low-contrast background terraces and planting beds separate visual planes.
  for (const [x,y,rx,ry] of [[330,155,62,17],[575,125,84,21],[940,205,47,14],[410,600,58,17],[885,620,58,20]]) {
    oval(x,y,rx,ry,'#e6e8d8','#acae98',.8);
    for(let i=0;i<8;i++){
      const px=x-rx*.75+i*rx*.2, py=y+Math.sin(i*2.1)*ry*.55;
      line([[px-4,py-6],[px,py],[px+3,py-9]],'#777e64',.8);
    }
  }
  // Pond edge: reeds and broken contour lines suggest a bank rather than a flat oval.
  for(let i=0;i<12;i++){
    const a=.15+i*.23, x=155+115*Math.cos(a), y=165+65*Math.sin(a);
    line([[x-3,y+2],[x,y-8],[x+3,y+1]],'#858871',.9);
  }
  for(const [x,y] of [[235,300],[520,440],[785,265],[905,300]]) oval(x+10,y+8,43,13,'#302f2911',null);
  line([[300, 75], [390, 58], [480, 75], [570, 57], [655, 75]]);
  for (let i = 0; i < 9; i++) {
    const x = 307 + i * 37, y = 66 + Math.sin(i * 1.4) * 8;
    poly([[x, y], [x + 21, y - 2], [x + 10, y + 16]], i % 4 === 0 ? sage : paper);
  }
  // Smaller paths and connected social clusters.
  g.beginPath();g.moveTo(490,210);g.bezierCurveTo(525,290,470,345,520,390);g.strokeStyle='#d8d1c1';g.lineWidth=32;g.stroke();g.strokeStyle='#f0ebdf';g.lineWidth=28;g.stroke();
  for(const [x,y,k] of [[60,285,.9],[330,345,.85],[605,230,1.1],[955,460,1],[450,560,1],[680,620,1]])flowerPatch(x,y,k);
  for(const [x,y] of [[320,235],[650,190],[975,345],[600,580]])planter(x,y,.8);
  bench(345,165);bench(870,505);bicycle(325,205,.8);bicycle(930,525,.9);
  blanket(485,600);blanket(685,535);crate(650,150,false);
  umbrella(680,275,.75);
  stall(900,130,true,false);
  bench(235, 300);
  crate(520, 440, state.done[1]);
  stall(785, 265, false, state.done[2]);
  stall(905, 300, true, state.done[2]);
  g.font = '12px Georgia';
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.fillText('tea', 785, 211);
  g.fillText(state.done[2] ? 'open' : 'closed', 905, 258);
  if (!state.done[1]) {
    line([[485, 478], [555, 478]], clay, 1.4);
    line([[489, 474], [485, 478], [489, 482]], clay, 1.4);
    line([[551, 474], [555, 478], [551, 482]], clay, 1.4);
  }
  if (state.done[1]) {
    for (let i = 0; i < 3; i++) poly([[480 + i * 35, 410], [498 + i * 35, 401], [514 + i * 35, 410], [496 + i * 35, 419]], sage);
  }
  if (state.done[0]) oval(235, 310, 40, 19, '#a7b28e33', null);
  if (state.done[2]) oval(905, 330, 36, 18, '#a7b28e33', null);

  // Environmental density matching the approved title art: a signpost and
  // a picnic blanket, purely decorative.
  signpost(80, 560);
  blanket(760, 560);

  // The duck's ellipse path is entirely time-driven (see duckPose above);
  // one soft ripple trails a quarter-turn behind it.
  const pose = duckPose(state.clock);
  const trail = duckPose(state.clock - 0.6);
  ripple(trail.x, trail.y, 0.5);
  duck(pose.x, pose.y, pose.heading, Math.sin(state.clock * 6) * 0.6 * idleMotionScale);
  const t=state.clock*.18;g.save();g.translate(155+Math.cos(t+2)*75,165+Math.sin(t+2)*37);g.scale(.62,.62);duck(0,0,Math.atan2(Math.cos(t+2)*37,-Math.sin(t+2)*75),0);g.restore();

  // The noticeboard + its quiet mediation moment.
  noticeboard(NOTICEBOARD.x, NOTICEBOARD.y, state.extras.mediation);
  if (!state.extras.mediation) {
    const midX = (TENSE_A.x + TENSE_B.x) / 2, midY = (TENSE_A.y + TENSE_B.y) / 2 - 36;
    line([[TENSE_A.x + 14, midY], [midX, midY - 7], [TENSE_B.x - 14, midY]], clay, 1.3);
  }
}

// --- Puzzle definitions ---
// Puzzles 0 and 1 are continuous "did an invited character arrive" checks,
// run every frame from engine.js's update(). Puzzle 2 is a direct tap on
// the closed stall, checked once from input.js's pointerup handler (see
// tryInteractAt below) — different trigger shapes for different kinds of
// social moves (bringing someone somewhere vs. taking an action on the spot).
export function checkPuzzles(state, solve) {
  if (!state.done[0] && state.invited.includes(0) && Math.hypot(state.people[0].x - 235, state.people[0].y - 310) < 65) {
    state.invited = state.invited.filter((i) => i !== 0);
    solve(0, 235, 300, 'Pip: You saved me a spot! I thought I didn’t know anyone here.');
  }
  if (!state.done[1] && state.invited.includes(2) && state.invited.includes(3) &&
      [2, 3].every((i) => Math.hypot(state.people[i].x - 520, state.people[i].y - 440) < 95)) {
    state.invited = state.invited.filter((i) => i !== 2 && i !== 3);
    solve(1, 520, 440, 'Sam: That box felt much lighter with friends. Thanks!');
  }
}

// An optional, undiscovered-is-fine moment: walk near the two figures by
// the noticeboard and the moment resolves itself — no tapping required,
// matching "direct manipulation" via simple presence/proximity rather than
// a menu choice. Never counted in the three required marks, never blocks
// completion, never shown unless found.
export function checkExtras(state, hud) {
  if (state.extras.mediation) return;
  const midX = (TENSE_A.x + TENSE_B.x) / 2, midY = (TENSE_A.y + TENSE_B.y) / 2;
  if (Math.hypot(state.player.x - midX, state.player.y - midY) < 55) {
    state.extras.mediation = true;
    state.fx.push({ x: midX, y: midY, life: 1 });
    hud('A quiet word between two old friends.');
  }
}

// Whether tapping this person right now should invite/un-invite them, and
// what to say about it — the input module owns finding the nearest person
// and toggling state.invited; this is purely "is this role inviteable in
// this puzzle state, and what's the feedback."
export function inviteAction(p, state) {
  if (state.invited.includes(p.id)) return { type: 'uninvite', text: 'Let them find their own way.' };
  if (p.role === 'lonely' && !state.done[0]) return { type: 'invite', text: 'Pip: Can I sit with you? Let’s find a bench.' };
  if (p.role === 'helper' && !state.done[1]) return { type: 'invite', text: 'I’ll help! Let’s get both of us to the wooden box.' };
  return { type: 'none', text: 'They smile and wave.' };
}

// A direct tap/click on a world point that isn't a person — right now,
// only the closed tea stall responds.
export function tryInteractAt(point, state, solve) {
  if (!state.done[2] && Math.hypot(point.x - 905, point.y - 275) < 65) {
    solve(2, 905, 300, 'Jo: Two tea stands! Now we might actually get a tea break.');
    return true;
  }
  return false;
}

export function hintText(state) {
  if (!state.done[0]) return 'Invite the isolated figure at left, then walk toward the bench.';
  if (!state.done[1]) return 'Invite both helpers near the crate, then walk toward it.';
  if (!state.done[2]) return 'Tap the closed tea stall to open another serving point.';
  if (!state.extras.mediation) return 'All three connections made. One quiet moment still waits near the noticeboard, lower left.';
  return 'All three connections made.';
}
