"use strict";
Sumward.overlap = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
Sumward.newPlayer = (x,y) => ({x,y,w:12,h:17,vx:0,vy:0,grounded:false,
  coyote:0, buffer:0, facing:1, stride:0, shield:0});

Sumward.movePlayer = function (p, world, dt, onBump, onJump) {
  const cfg = Sumward.config;
  const input = Sumward.input;
  const direction = Number(input.down("ArrowRight","KeyD")) - Number(input.down("ArrowLeft","KeyA"));
  const target = direction * cfg.runSpeed;
  p.vx += Math.sign(target - p.vx) * Math.min(Math.abs(target - p.vx), cfg.acceleration * dt);
  if (direction) p.facing = direction;
  p.buffer = input.hit("Space") ? cfg.jumpBuffer : Math.max(0, p.buffer-dt);
  p.coyote = p.grounded ? cfg.coyoteTime : Math.max(0,p.coyote-dt);
  if (p.buffer > 0 && p.coyote > 0) {
    p.vy = -Math.sqrt(2 * cfg.gravity * cfg.jumpHeight);
    p.buffer = 0; p.coyote = 0; p.grounded = false;
    onJump();
  }
  // Resolve the two axes separately so sliding along a wall feels natural.
  p.x += p.vx * dt;
  for (const tile of world.solids) {
    if (!tile.disabled && Sumward.overlap(p,tile)) {
      if (p.vx > 0) p.x = tile.x-p.w;
      if (p.vx < 0) p.x = tile.x+tile.w;
      p.vx = 0;
    }
  }
  p.x = Math.max(0,Math.min(world.data.width-p.w,p.x));
  p.vy = Math.min(350,p.vy+cfg.gravity*dt);
  p.y += p.vy*dt; p.grounded = false;
  for (const tile of world.solids) {
    if (tile.disabled || !Sumward.overlap(p,tile)) continue;
    if (p.vy > 0) { p.y = tile.y-p.h; p.grounded = true; }
    else if (p.vy < 0) { p.y = tile.y+tile.h; onBump(tile); }
    p.vy = 0;
  }
  if (p.grounded) p.stride += Math.abs(p.vx)*dt*0.19;
  p.shield = Math.max(0,p.shield-dt);
};
