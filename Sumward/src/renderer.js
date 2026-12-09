"use strict";
Sumward.renderer = (() => {
  const S=Sumward, art=S.art, scene=S.scenery;
  const screen=document.getElementById("game"), c=screen.getContext("2d");
  function resize(titleMode) {
    let width=S.config.width;
    if(!titleMode && window.matchMedia("(max-width: 650px)").matches) {
      width=Math.round(screen.clientWidth*S.config.height/screen.clientHeight);
    }
    if(width>0 && screen.width!==width)screen.width=width;
  }
  const hero=scene.hero(), backgrounds=[];
  const lessMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function banner(ctx,x,y,tint) {
    scene.rect(ctx,x,y-33,2,33,"#423348");scene.rect(ctx,x,y-34,3,2,"#f3d096");
    scene.poly(ctx,[[x+2,y-31],[x+17,y-30],[x+13,y-25],[x+17,y-22],[x+2,y-23]],tint);
    scene.rect(ctx,x+4,y-28,3,2,"#f5dbad");
  }
  function prepare(g) {
    const w=g.world, d=w.data, index=d.theme;
    if(!backgrounds[index])backgrounds[index]=scene.landscape(index,S.config.width+120,S.config.height);
    const land=document.createElement("canvas");land.width=d.width;land.height=S.config.height;
    const ctx=land.getContext("2d");
    for(const s of w.solids) {
      if(s.block||s.gate)continue;
      scene.turf(ctx,s.x,s.y,s.w,s.h,index,s.x+249,s.ground);
      if(s.ground) {
        for(let i=12; i<s.w-8; i+=17+(i%23)) {
          scene.grass(ctx,s.x+i,s.y,i,index);
          if(i%4===0)scene.mushroom(ctx,s.x+i+4,s.y);
        }
      }
    }
    scene.sign(ctx,81,d.floorY);
    for(const checkpoint of d.checkpoints)banner(ctx,checkpoint,d.floorY,"#679b93");
    banner(ctx,d.width-63,d.floorY,"#c19762");banner(ctx,d.width-28,d.floorY,"#c19762");
    w.land=land;
  }
  function rune(tile) {
    const {x,y}=tile, used=tile.used;
    const col=used?["#423642","#786470","#9c858e","#b99e9c"]:["#66414b","#b27c4f","#e9aa58","#ffe2a1"];
    scene.rect(c,x+1,y,14,16,col[0]);scene.rect(c,x,y+1,16,14,col[0]);
    scene.rect(c,x+1,y+1,14,13,col[1]);scene.rect(c,x+2,y+1,12,11,col[2]);
    scene.rect(c,x+2,y+1,12,1,col[3]);scene.rect(c,x+1,y+2,1,10,col[3]);
    scene.rect(c,x+2,y+12,12,2,col[1]);
    for(const [dx,dy] of [[2,3],[12,3],[2,10],[12,10]])scene.rect(c,x+dx,y+dy,1,1,col[1]);
    if(used){scene.rect(c,x+6,y+6,4,2,col[1]);return;}
    ["01110","10001","00001","00010","00100","00000","00100"].forEach((r,j)=>[...r].forEach((bit,i)=>{
      if(bit==="1")scene.rect(c,x+5+i,y+3+j,1,1,col[0]);
    }));
  }
  function gate(tile,g) {
    const {x,y,w,h}=tile;
    // Two stone pylons hold an amber barrier. Solving the gate extinguishes it.
    for(const dx of [-5,w]) {
      scene.rect(c,x+dx,y+5,6,h-5,"#393142");scene.rect(c,x+dx,y+5,2,h-5,"#aa8882");
      for(let j=9;j<h;j+=7)scene.rect(c,x+dx,y+j,5,1,"#6b5564");
      scene.rect(c,x+dx-1,y+2,8,6,"#6d5363");scene.rect(c,x+dx-1,y+2,8,2,"#bc9990");
    }
    scene.rect(c,x-5,y-1,w+11,5,"#674d5d");scene.rect(c,x-6,y-2,w+13,2,"#c19989");
    art.sprite(c,"lantern",x+6,y-10);
    if(!tile.used) {
      c.globalAlpha=.22+.05*Math.sin(g.time*2);scene.rect(c,x+1,y+4,w-1,h-4,"#ffcc75");c.globalAlpha=1;
      for(let i=1;i<w;i+=5)scene.rect(c,x+i,y+3,1,h-3,"#efbd76");
      art.sprite(c,"lock",x+5,y+24);
    }
  }
  function world(g) {
    const w=g.world,p=g.player,cam=Math.round(w.camera);
    c.drawImage(backgrounds[w.data.theme],-Math.min(120,Math.round(cam*.07)),0);
    c.save();c.translate(-cam,0);
    c.drawImage(w.land,0,0);
    const visible=x=>x>cam-45 && x<cam+S.config.width+45;
    for(const tile of w.solids) if(visible(tile.x)) {
      if(tile.block)rune(tile);
      if(tile.gate)gate(tile,g);
    }
    for(const coin of w.coins) if(!coin.taken && visible(coin.x)) {
      art.sprite(c,"coin",coin.x,coin.y+(lessMotion?0:Math.sin(g.time*3+coin.x)*1.4));
    }
    for(const e of w.enemies) if(!e.gone && visible(e.x)) {
      const bob=lessMotion?0:Math.floor(g.time*5+e.home)%2;
      art.sprite(c,e.value===undefined?"bramble":"glowbug",e.x,e.y-bob,1,e.dir<0);
      if(e.value!==undefined){
        scene.rect(c,e.x+1,e.y-15,15,12,"#283543");c.font="bold 10px monospace";
        c.textAlign="center";c.fillStyle="#fff0b7";c.fillText(e.value,Math.round(e.x+8),e.y-5);c.textAlign="left";
      }
    }
    if(p.shield<=0 || Math.floor(p.shield*9)%2===0) {
      art.keeper(c,p.x+p.w/2,p.y+p.h,1,p.facing,Math.abs(p.vx)>5?p.stride:0,!p.grounded);
    }
    for(const mote of w.motes) {
      c.globalAlpha=Math.max(0,Math.min(1,mote.life*4));
      scene.rect(c,mote.x,mote.y,2,1,mote.color);
      if(mote.life>.32)scene.rect(c,mote.x+1,mote.y-1,1,3,mote.color);
    }
    c.globalAlpha=1;
    c.restore();
  }
  function title(time) {
    c.drawImage(hero,0,0);
    if(lessMotion)return;
    for(let i=0;i<23;i++) {
      const x=(i*79+29+Math.sin(time*.6+i)*3)%640, y=153+(i*67)%40+Math.sin(time*.7+i)*4;
      c.globalAlpha=.35+.30*Math.sin(time*1.3+i);scene.rect(c,x,y,i%6===0?2:1,1,"#ffe6a0");
    }
    c.globalAlpha=1;
  }
  function burst(w,x,y) {
    if(lessMotion)return;
    for(let i=0;i<7;i++) {
      const angle=i*2*Math.PI/7;
      w.motes.push({x,y,vx:Math.cos(angle)*24,vy:Math.sin(angle)*22-14,life:.48,color:i%2?"#ffebac":"#ebbd80"});
    }
  }
  return {prepare,world,title,resize,burst,viewWidth:()=>screen.width};
})();
