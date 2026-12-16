// Generic character movement: how ANY person gets from where they are to
// where they're going, and the two reusable autonomous-behavior patterns
// (idle wandering, following the player in formation). What a specific
// role should target in a specific puzzle state is level knowledge — see
// levels/gathering.js's postSolveTarget — kept out of this module so a
// future second level can supply its own targets without touching how
// movement itself works.

// Eases p toward (x,y) at `speed` world-units/second; sets p.walk so the
// renderer knows whether to animate a walk cycle or stand still.
export function go(p, x, y, dt, speed) {
  const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
  p.walk = d > 3 ? 1 : 0;
  if (d > 2) {
    const step = Math.min(d, speed * dt);
    p.x += (dx / d) * step;
    p.y += (dy / d) * step;
  }
}

// A 'wander' character drifts in a loose ellipse around its home point —
// never far, never still, no two wanderers synced (phase offset per id).
// `amp` scales the drift radius — a smaller value reads as someone
// comfortably settled in one spot (see role 'friend' below) rather than
// strolling the park.
export function wanderTarget(p, clock, amp = 1) {
  return {
    x: p.home[0] + Math.sin(clock * 0.18 + p.phase) * 38 * amp,
    y: p.home[1] + Math.cos(clock * 0.22 + p.phase) * 22 * amp,
  };
}

// An invited follower queues up behind/beside the player, offset by their
// position in the invited list, so a group of followers doesn't stack.
export function followTarget(player, indexInInvited) {
  const dx=player.tx-player.x,dy=player.ty-player.y,d=Math.hypot(dx,dy);
  if(d>5){player.facingX=dx/d;player.facingY=dy/d;}
  const fx=player.facingX??1,fy=player.facingY??0;
  const back=38+indexInInvited*27;
  return {x:Math.max(25,Math.min(975,player.x-fx*back-fy*12)),y:Math.max(40,Math.min(645,player.y-fy*back+fx*12))};
}

const WANDER_SPEED = 35;
const FOLLOW_SPEED = 145;

// Advances every non-player character one frame. `level` supplies
// postSolveTarget(person, done, extras) -> {x,y,speed} | null for any role
// this generic logic doesn't already cover (wandering, following).
export function updatePeople(state, dt, level) {
  state.people.forEach((p) => {
    const followIndex = state.invited.indexOf(p.id);
    if (followIndex >= 0) {
      const a=state.extras?.arrival;
      const atDestination=a&&Math.hypot(state.player.tx-state.player.x,state.player.ty-state.player.y)<10;
      const t=atDestination?{x:a[0]-24+followIndex*50,y:a[1]+24}:followTarget(state.player, followIndex);
      go(p, t.x, t.y, dt, FOLLOW_SPEED);
    } else if (level.postSolveTarget(p,state.done,state.extras)) {
      const t=level.postSolveTarget(p,state.done,state.extras);go(p,t.x,t.y,dt,t.speed);
    } else if (p.role === 'wander') {
      const t = wanderTarget(p, state.clock);
      go(p, t.x, t.y, dt, WANDER_SPEED);
    } else if (p.role === 'friend') {
      // Settled by the pond, not strolling — a tight, slow drift instead
      // of standing perfectly frozen.
      const t = wanderTarget(p, state.clock * 0.6, 0.12);
      go(p, t.x, t.y, dt, 18);
    } else {
      const t = level.postSolveTarget(p, state.done, state.extras);
      if (t) go(p, t.x, t.y, dt, t.speed);
      else p.walk = 0;
    }
  });
  // Keep feet separated without displacing anchored staff or puzzle actors.
  for(const p of state.people){
    if(!['wander','friend'].includes(p.role)&&!state.invited.includes(p.id))continue;
    for(const q of [state.player,...state.people]){
      if(q===p)continue;
      const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);
      if(d>0.01&&d<26){const push=Math.min(26-d,dt*65);p.x+=dx/d*push;p.y+=dy/d*push;}
    }
    p.x=Math.max(24,Math.min(976,p.x));p.y=Math.max(35,Math.min(650,p.y));
  }
}
