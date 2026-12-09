"use strict";
// Coordinates are in world pixels, measured from the upper-left corner.
// Gaps are [left, right], ledges are [x, y, width], enemies are [center, patrol radius].
Sumward.levels = [
  {
    name: "Lantern Vale", theme:0, topic: "Addition", description:"Add lantern numbers", symbol:"+", operations: ["+"], difficulty: 1,
    width: 1670, spawn: 38, floorY: 185,
    gaps: [[496, 528], [1130, 1165]], blocks: [200, 655, 1220],
    gates: [1410], enemies: [[432,19],[715,22]], nest: 934, checkpoints:[555,1190],
    ledges: [[312, 151, 47], [812, 154, 76], [1040, 147, 65]],
    coins: [[95,155], [117,148], [139,155], [329,132], [349,132], [514,141], [832,132], [856,132], [1147,139]]
  },
  {
    name:"Gloamwood", theme:1, topic:"Subtraction", description:"Find the difference", symbol:"−", operations:["−"], difficulty:2, width:1760, spawn:38, floorY:185,
    gaps:[[472,505],[1084,1122]], blocks:[211,604,1182], gates:[1395], enemies:[[383,14],[790,19]],
    nest:900, checkpoints:[539,1145], ledges:[[266,153,45],[647,149,70],[1003,154,51],[1485,150,65]],
    coins:[[90,154],[112,148],[134,154],[285,135],[490,141],[668,131],[691,131],[1100,141],[1500,128]]
  },
  {
    name:"Starfall Keep", theme:2, topic:"Mixed math", description:"Mixed + multiplication", symbol:"×", operations:["+","−","×"], difficulty:2, gateOperation:"×", width:1840, spawn:38, floorY:185,
    gaps:[[459,498],[1060,1096],[1550,1588]], blocks:[198,702,1218], gates:[623,1440], enemies:[[357,14],[1170,16]],
    nest:866, checkpoints:[523,1120,1610], ledges:[[255,153,42],[540,150,49],[755,149,58],[1313,148,63]],
    coins:[[87,155],[109,148],[131,155],[274,135],[478,140],[769,131],[792,131],[1078,140],[1338,130],[1569,140]]
  },
  {
    name:"Bellflower Mill", theme:0, topic:"Division", description:"Divide into equal groups", symbol:"÷", operations:["÷"], gateOperation:"÷", difficulty:3,
    width:2040, spawn:38, floorY:185,
    gaps:[[378,413],[734,774],[1260,1303],[1712,1754]], blocks:[215,595,1396],
    gates:[888,1852], enemies:[[312,18],[660,20],[1474,22]], nest:1020, checkpoints:[452,925,1342,1790],
    ledges:[[265,151,52],[470,153,78],[1190,149,50],[1520,152,72]],
    coins:[[104,154],[283,132],[395,140],[492,133],[752,140],[1210,129],[1280,140],[1544,132],[1732,139]]
  },
  {
    name:"Copper Switchback", theme:1, topic:"Factor pairs", description:"Multiply and divide", symbol:"×", operations:["×","÷"], gateOperation:"÷", difficulty:4,
    width:2250, spawn:38, floorY:185,
    gaps:[[414,453],[651,695],[1200,1244],[1536,1580],[1985,2030]], blocks:[192,766,1308,1815],
    gates:[550,1435,2115], enemies:[[326,20],[842,22],[1672,24]], nest:975, checkpoints:[482,722,1270,1615,2060],
    ledges:[[249,151,50],[721,155,42],[1125,152,52],[1720,151,62]],
    coins:[[117,154],[267,132],[434,140],[672,140],[1144,132],[1222,139],[1558,139],[1743,131],[2007,139]]
  },
  {
    name:"Lastlight Spire", theme:2, topic:"Four operations", description:"All four operations", symbol:"±", operations:["+","−","×","÷"], difficulty:5,
    width:2510, spawn:38, floorY:185,
    gaps:[[380,420],[729,774],[1120,1164],[1510,1557],[1870,1917],[2188,2236]], blocks:[183,625,1275,2020],
    gates:[529,987,1740,2366], enemies:[[305,18],[838,20],[1639,23],[2105,22]], nest:1360, checkpoints:[455,807,1200,1590,1953,2270],
    ledges:[[238,151,52],[668,150,44],[1030,152,54],[1800,150,48],[2290,152,50]],
    coins:[[114,155],[258,131],[400,140],[750,139],[1049,132],[1142,138],[1534,139],[1820,131],[1894,138],[2212,138],[2310,131]]
  },
  {
    name:"Frostglass Viaduct", theme:3, topic:"Factor pairs", description:"Product and quotient gates", symbol:"÷",
    operations:["×","÷"], difficulty:6, gateOperations:["×","÷","×"],
    width:2600, spawn:38, floorY:185,
    gaps:[[355,397],[650,697],[985,1028],[1475,1520],[1872,1918],[2320,2368]],
    blocks:[182,812,1600,2160], gates:[512,1288,2440],
    enemies:[[295,18],[748,18],[1384,20],[1780,19],[2245,24]], nest:1084,
    checkpoints:[430,726,1060,1556,1960,2400],
    ledges:[[224,154,68],[551,151,66],[855,150,72],[1630,154,75],[2015,149,83]],
    coins:[[108,155],[246,133],[376,140],[571,131],[674,140],[876,130],[1007,138],[1497,139],[1651,133],[1895,138],[2040,130],[2344,138]]
  },
  {
    name:"Clockwork Zenith", theme:4, topic:"Operation circuit", description:"Four gates, four operations", symbol:"±",
    operations:["+","−","×","÷"], difficulty:7, gateOperations:["+","−","×","÷"],
    width:2820, spawn:38, floorY:185,
    gaps:[[325,367],[604,650],[914,959],[1284,1330],[1670,1718],[2028,2076],[2472,2520]],
    blocks:[176,752,1190,1800,2350], gates:[466,1080,1930,2670],
    enemies:[[264,18],[541,17],[852,19],[1422,21],[2168,25],[2600,17]], nest:1515,
    checkpoints:[403,695,998,1373,1755,2118,2557],
    ledges:[[207,152,62],[693,154,50],[1140,151,48],[1826,151,64],[2230,150,76]],
    coins:[[95,155],[227,132],[346,139],[627,139],[714,134],[936,139],[1156,131],[1306,139],[1693,138],[1846,131],[2052,138],[2250,130],[2495,138]]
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
