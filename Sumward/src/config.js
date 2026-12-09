"use strict";
// Classic scripts share one namespace. This also works with a file:// URL.
window.Sumward = {};
Sumward.config = {
  width: 640, height: 228, step: 1 / 60,
  // Distances use canvas pixels. Speeds use pixels per second.
  gravity: 550, jumpHeight: 41.25, runSpeed: 105, acceleration: 900,
  coyoteTime: 0.11, jumpBuffer: 0.12, lives: 3,
  numberLimits: [5, 8, 10, 14, 17, 20, 30, 45, 60],
  factorLimits: [2, 2, 3, 3, 4, 5, 6, 8, 10],
  modes: {
    explorer: {label:"Explorer", lives:5, offset:-2, maxTier:4, patrol:0.75},
    classic: {label:"Classic", lives:3, offset:0, maxTier:7, patrol:1},
    expert: {label:"Expert", lives:2, offset:2, maxTier:8, patrol:1.35}
  },
  harderAfter: 3, easierAfter: 2
};
