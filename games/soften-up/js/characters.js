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
  return {
    x: player.x - 35 - indexInInvited * 28,
    y: player.y + 22 + indexInInvited * 12,
  };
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
      const t = followTarget(state.player, followIndex);
      go(p, t.x, t.y, dt, FOLLOW_SPEED);
    } else if (p.role === 'wander') {
      const t = wanderTarget(p, state.clock);
      go(p, t.x, t.y, dt, WANDER_SPEED);
    } else if (p.role === 'friend') {
      // Settled by the pond, not strolling — a tight, slow drift instead
      // of standing perfectly frozen.
      const t = wanderTarget(p, state.clock * 0.6, 0.3);
      go(p, t.x, t.y, dt, 18);
    } else {
      const t = level.postSolveTarget(p, state.done, state.extras);
      if (t) go(p, t.x, t.y, dt, t.speed);
      else p.walk = 0;
    }
  });
}
