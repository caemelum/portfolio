"use strict";
Sumward.art = (() => {
  // Each character is a color, and dots leave the underlying pixel untouched.
  const palette = {
    k: "#201b30", n: "#29334b", d: "#225463", t: "#328283", m: "#6ac1aa",
    a: "#efad48", y: "#ffdd80", w: "#fff2bd", b: "#7a4b42", r: "#ac6260",
    v:"#865a77", f:"#c68387", g:"#ebae91", l:"#cbbbd1", h:"#f8d68d"
  };
  const shapes = {
    keeper: [
      ".....kk.......kk..", "....kmmk.....kmk..", "....kmtmkkkkktmk..",
      "...kmtmmmmmmtttk..", "..kmmtmtttttmtttk.", "..kmtkkkkkkkktttk.",
      ".kmttknnnnnnnkttk.", ".ktttknnwnnwnkttk.", "..kttdnnynnyndtk..",
      "..kddttddddtttdk..", "...kaaaaaaayyak...", "..ktmtttbatttmk...",
      ".ktmmtttbbtttmnk..", ".kddtttbbbtttdnk..", "..knttbbabbbtk....",
      "...kkdddbbddk.....", "...knnnk.knnk.....", "..kbbbbk.kbbbk...."
    ],
    lantern: ["..kkk..",".kb.bk.",".kbbbk.","kayyyak","kawwwak","kawwyak","kayyyak",".kbbbk.","..kkk.."],
    coin: ["..bbb..",".bayab.","kayyyak","kayayak","kayayak","kayyyak",".baaab.","..bbb.."],
    bramble:["....kk...kk......","...kfvk.kfvk.....","..kffvvkffvvkk...","..kggffffvvffvk..",".kgffvffffvvffvk.","kffffffvvfffvvvk.","kknnnnnnnnnvvvvk.","kknwynnnwynnnnvk.","..knnnnnnnnnnvk..","...kkbbkkkbbkk...","...kbbk..kbbk...."],
    glowbug:["....wy....yw.....",".....y....y......","..kkkdk..kdkkk...","..kmmtmkkmtmmk...",".kmmtmmttmmttmk..",".kttmtttttmtmtk..","ktdnnnnnnnnndtk..","kddnwynnnwynddk..",".kddnnnnnnnddk...","..kkdbbbbbbdkk...","...kbbk..kbbk...."],
    brand:[".......kkkk.......",".....kkaayakk.....",".....kay..yak.....",".....ka....ak.....","....kkbbaybbkk....","...kayywwyyyaak...","...kkayayyyaykk...","....kawwwwwyak....","...kaywwwwwwyak...","...kaywwwwwwyak...","...kaywwwwwwyak...","...kaywwwwwyyak...","...kayywwyyyabk...","....kaayyyyaak....","...kkbbbbbbbbkk...","...kayyayyayaak...","....kkkkkkkkkk....",".................."],
    heart:[".rr..rr.", "rffrrffr","rffffffr",".rffffr.","..rffr..","...rr..."],
    sound:["....l....", "...ll..l.","..lll...l","lllll.l.l","lllll.l.l","..lll...l","...ll..l.","....l...."],
    muted:["....l.....","...ll.....","..lll.l.l.","lllll..l..","lllll.l.l.","..lll.....","...ll.....","....l....."],
    book:[".lll.lll.","l...l...l","l.l.l.l.l","l...l...l","l.l.l.l.l","l...l...l","llll.llll"],
    pad:["..lllllll..",".l.......l.","l..l......l","l.lll..l..l","l..l..l...l","l...lll...l",".lll...lll."],
    expand:["llll..llll","l........l","l........l","l........l","..........","..........","l........l","l........l","l........l","llll..llll"],
    map:["...aa..aa.","a.aaya.aya","ayayaya.ya","aya.aya.ya","aya.aya.ya","aya.aya.ya",".aa..aaa.."],
    lock:["..llll..",".ll..ll.",".ll..ll.","llllllll","lll..lll","llll.lll","llllllll"],
    flag:[".yyyyyy.",".yaaaaa.",".yaaaa..",".yyyyyy.",".y......",".y......","yyy....."],
    check:["......mm",".....mm.","m...mm..","mm.mm...","..mm...."],
    arrow:["...a....","...aa...","hhhhha..","hhhhhha.","hhhhha..","...aa...","...a...."],
    spark:["....a....","....y....","...aya...","..aywya..","ayywwwyya","..aywya..","...aya...","....y....","....a...."]
  };
  function sprite(c, name, x, y, scale = 1, flip = false) {
    const rows = shapes[name];
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(flip ? -scale : scale, scale);
    if (flip) c.translate(-rows[0].length, 0);
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (palette[ch]) { c.fillStyle = palette[ch]; c.fillRect(i, j, 1, 1); }
    }));
    c.restore();
  }
  shapes.keeperStride=[...shapes.keeper.slice(0,16),".knnnkk...knnnk...",".kbbbk.....kbbbk.."];
  shapes.keeperJump=[...shapes.keeper.slice(0,16),"..kbbbk..kbbbk....","...kkk....kkk....."];
  function keeper(c, x, feet, scale = 1, facing = 1, step = 0, airborne = false) {
    const bob = Math.abs(Math.sin(step)) > 0.75 ? 1 : 0;
    const pose = airborne ? "keeperJump" : bob ? "keeperStride" : "keeper";
    sprite(c, pose, x - 9 * scale, feet - (18 + bob) * scale, scale, facing < 0);
    sprite(c, "lantern", x + (facing > 0 ? 6 : -13) * scale, feet - (10 + bob) * scale, scale);
  }
  function icon(canvas,name) {
    const rows=shapes[name],side=Math.max(rows.length,...rows.map(row=>row.length));
    canvas.width=side;canvas.height=side;
    sprite(canvas.getContext("2d"),name,Math.floor((side-rows[0].length)/2),Math.floor((side-rows.length)/2));
    canvas.setAttribute("aria-hidden","true");
  }
  return {sprite, keeper, icon, shapes, palette};
})();
