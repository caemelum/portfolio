"use strict";
// Classic scripts share one namespace. This also works with a file:// URL.
window.Sumward = {};
Sumward.config = {
  width: 640, height: 228, step: 1 / 60,
  // Distances use canvas pixels. Speeds use pixels per second.
  gravity: 550, jumpHeight: 41.25, runSpeed: 105, acceleration: 900,
  coyoteTime: 0.11, jumpBuffer: 0.12, lives: 3,
  // Indexed by adaptive difficulty. All addition and subtraction stay within 20.
  numberLimits: [5, 8, 10, 14, 17, 20],
  factorLimits: [2, 2, 3, 3, 4, 5],
  harderAfter: 3, easierAfter: 2
};
