"use strict";
// Coordinates are in world pixels, measured from the upper-left corner.
// Gaps are [left, right], ledges are [x, y, width], enemies are [center, patrol radius].
Sumward.levels = [
  {
    name: "Lantern Vale", theme:0, topic: "Addition", description:"Addition up to 20", symbol:"+", operations: ["+"], difficulty: 1,
    width: 1670, spawn: 38, floorY: 185,
    gaps: [[496, 528], [1130, 1165]], blocks: [200, 655, 1220],
    gates: [1410], enemies: [[432,19],[715,22]], nest: 934, checkpoints:[555,1190],
    ledges: [[312, 151, 47], [812, 154, 76], [1040, 147, 65]],
    coins: [[95,155], [117,148], [139,155], [329,132], [349,132], [514,141], [832,132], [856,132], [1147,139]]
  },
  {
    name:"Gloamwood", theme:1, topic:"Subtraction", description:"Subtraction up to 20", symbol:"−", operations:["−"], difficulty:2, width:1760, spawn:38, floorY:185,
    gaps:[[472,505],[1084,1122]], blocks:[211,604,1182], gates:[1395], enemies:[[383,14],[790,19]],
    nest:900, checkpoints:[539,1145], ledges:[[266,153,45],[647,149,70],[1003,154,51],[1485,150,65]],
    coins:[[90,154],[112,148],[134,154],[285,135],[490,141],[668,131],[691,131],[1100,141],[1500,128]]
  },
  {
    name:"Starfall Keep", theme:2, topic:"Mixed math", description:"Mixed + multiplication", symbol:"×", operations:["+","−","×"], difficulty:2, gateOperation:"×", width:1840, spawn:38, floorY:185,
    gaps:[[459,498],[1060,1096],[1550,1588]], blocks:[198,702,1218], gates:[623,1440], enemies:[[357,14],[1170,16]],
    nest:866, checkpoints:[523,1120,1610], ledges:[[255,153,42],[540,150,49],[755,149,58],[1313,148,63]],
    coins:[[87,155],[109,148],[131,155],[274,135],[478,140],[769,131],[792,131],[1078,140],[1338,130],[1569,140]]
  }
];
Sumward.makeWorld = function (index) {
  const data = Sumward.levels[index];
  const solids = [];
  let start = -30;
  for (const [left, right] of data.gaps) {
    solids.push({x:start, y:data.floorY, w:left-start, h:80, ground:true});
    start = right;
  }
  solids.push({x:start, y:data.floorY, w:data.width-start, h:80, ground:true});
  for (const [x,y,w] of data.ledges) solids.push({x,y,w,h:8});
  for (const x of data.blocks) solids.push({x,y:data.floorY-52,w:16,h:16,block:true,used:false});
  const coins = data.coins.map(([x,y]) => ({x,y,w:8,h:9,taken:false}));
  return {data, solids, coins, motes:[], spawn:data.spawn, camera:0};
};
