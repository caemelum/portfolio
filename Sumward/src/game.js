"use strict";
(() => {
  const S=Sumward, cfg=S.config, input=S.input;
  const read=(key,fallback)=>{try{return localStorage.getItem(key)??fallback;}catch{return fallback;}};
  const save=(key,value)=>{try{localStorage.setItem(key,value);}catch{/* Play still works when storage is unavailable. */}};
  const cleared=Math.max(0,Math.min(S.levels.length,parseInt(read("sumward.cleared",0),10)||0));
  const g=S.game={mode:"title",index:0,selected:Math.min(cleared,S.levels.length-1),cleared,time:0,
    score:0,lives:cfg.lives,coins:0,notice:"",noticeTime:0,muted:read("sumward.muted","false")==="true",
    sound:S.audio.play};
  S.audio.setMuted(g.muted);
  const savedMode=read("sumward.difficulty","classic");
  g.difficulty=Object.hasOwn(cfg.modes,savedMode)?savedMode:"classic";
  g.setDifficulty=name=>{
    if(g.mode!=="title" || !Object.hasOwn(cfg.modes,name))return;
    g.difficulty=name;save("sumward.difficulty",name);S.ui.refresh(g);
  };

  function mode(next) {g.mode=next; S.ui.refresh(g); S.ui.focus();}
  function announce(text,seconds=1.8) {g.notice=text;g.noticeTime=seconds;}
  function loadLevel(index) {
    // Level-local objects and math stats reset here. Score and coins carry forward.
    const settings=cfg.modes[g.difficulty];
    g.index=index;g.world=S.makeWorld(index);S.objects.make(g.world);
    for(const enemy of g.world.enemies)enemy.speed*=settings.patrol;
    const lastQuestion=g.math?.last || "";
    g.math=S.math.session(g.world.data,settings);g.math.last=lastQuestion;
    g.player=S.newPlayer(g.world.spawn,g.world.data.floorY-18);
    g.lives=settings.lives;g.entryScore=g.score;g.entryCoins=g.coins;
    S.renderer.prepare(g);
    announce(g.world.data.name+" · Follow the trail to the right",2.8);mode("play");
  }
  g.start=index=>{
    if(g.mode!=="title" || index>g.cleared)return;
    g.score=0;g.coins=0;loadLevel(index);
  };
  g.home=()=>{g.selected=Math.min(g.cleared,S.levels.length-1);mode("title");};
  g.retry=()=>{g.score=g.entryScore;g.coins=g.entryCoins;loadLevel(g.index);};
  g.advance=()=>{
    if(g.index===S.levels.length-1)mode("win");else loadLevel(g.index+1);
  };
  function pause() {if(["play","question"].includes(g.mode)){g.pauseReturn=g.mode;mode("pause");}}
  g.resume=()=>mode(g.pauseReturn||"play");
  g.toggleHelp=()=>{
    if(g.mode==="help")mode(g.helpReturn);
    else {g.helpReturn=g.mode;mode("help");}
  };
  g.toggleSound=()=>{
    g.muted=!g.muted;S.audio.setMuted(g.muted);
    if(!g.muted)S.audio.unlock();
    save("sumward.muted",g.muted);S.ui.sound(g);
  };
  g.fullscreen=async()=>{
    const frame=document.getElementById("console");
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else if(frame.requestFullscreen)await frame.requestFullscreen();
    }catch{/* Some embedded browsers manage fullscreen themselves. */}
    S.ui.focus();
  };
  document.addEventListener("fullscreenchange",()=>{
    document.getElementById("expand-button").setAttribute("aria-label",(document.fullscreenElement?"Exit":"Enter")+" fullscreen (F)");
  });
  window.addEventListener("blur",pause);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
  window.addEventListener("resize",()=>S.renderer.resize(g.mode==="title" || (g.mode==="help"&&g.helpReturn==="title")));
  function hurt() {
    g.lives--;g.sound("hurt");
    if(g.lives<=0){mode("over");return;}
    const w=g.world;g.player=S.newPlayer(w.spawn,w.data.floorY-18);g.player.shield=2;
    w.camera=camera();announce("Lantern relit! Try the trail again.");
  }
  function reward(message) {
    g.coins++;g.score+=50;announce(message);g.sound("correct");
    S.renderer.burst(g.world,g.player.x+6,g.player.y);
  }
  function ask(tile,label,operation) {
    if(g.mode!=="play")return;
    g.question={tile,label,problem:S.math.problem(g.math,operation),selected:0,feedback:""};
    mode("question");
  }
  function questionInput() {
    const q=g.question;
    const left=input.hit("ArrowLeft","KeyA","ArrowUp"),right=input.hit("ArrowRight","KeyD","ArrowDown");
    if(left||right){q.selected=(q.selected+(right?1:2))%3;S.ui.question(g);}
    if(!input.hit("Enter"))return;
    const correct=q.problem.choices[q.selected]===q.problem.answer;
    S.math.record(g.math,correct);
    if(correct) {
      q.tile.used=true;
      if(q.tile.gate)q.tile.disabled=true;
      reward(q.problem.text+" = "+q.problem.answer+(q.tile.gate?" · Gate open!":" · +1 coin!"));mode("play");
    }else{
      const {a,b,sign}=q.problem;
      const hints={"+":"Count on "+b+" from "+a+".","−":"Count back "+b+" from "+a+".","×":"Think of "+a+" groups of "+b+".","÷":"How many groups of "+b+" fit into "+a+"?"};
      q.feedback="Try again! "+(hints[sign]||"Take your time.");g.sound("wrong");S.ui.question(g);
    }
  }
  function camera(){
    const view=S.renderer.viewWidth();
    return Math.max(0,Math.min(g.world.data.width-view,g.player.x-view*.34));
  }
  function play(dt) {
    const w=g.world,p=g.player,oldBottom=p.y+p.h;
    g.noticeTime=Math.max(0,g.noticeTime-dt);
    w.motes=w.motes.filter(mote=>mote.life>0);
    for(const mote of w.motes){mote.life-=dt;mote.x+=mote.vx*dt;mote.y+=mote.vy*dt;mote.vy+=40*dt;}
    S.movePlayer(p,w,dt,tile=>{if(tile.block&&!tile.used)ask(tile,"Rune block");},()=>g.sound("jump"));
    if(g.mode!=="play")return;
    S.objects.update(g,dt,oldBottom,ask,hurt,reward);
    // A gate can open a dialog, and a collision can replace the player at a checkpoint.
    if(g.mode!=="play"||p!==g.player)return;
    for(const coin of w.coins)if(!coin.taken&&S.overlap(p,coin)){
      coin.taken=true;g.score+=10;g.coins++;g.sound("coin");S.renderer.burst(w,coin.x+4,coin.y+4);
    }
    if(p.y>cfg.height+20){hurt();return;}
    w.camera=camera();
    if(p.x>w.data.width-50 && w.gates.every(gate=>gate.used)) {
      g.cleared=Math.max(g.cleared,g.index+1);save("sumward.cleared",g.cleared);g.sound("finish");mode("summary");return;
    }
    S.ui.updateHud(g);
  }
  function step(dt) {
    // Menus consume their keys first. Physics only advances in play mode.
    g.time+=dt;
    if(input.hit("KeyM"))g.toggleSound();
    if(input.hit("KeyF"))g.fullscreen();
    if(input.hit("KeyH")){g.toggleHelp();return;}
    if(g.mode==="help"){if(input.hit("Escape","Enter"))g.toggleHelp();return;}
    if(g.mode==="pause"){if(input.hit("Escape","Enter"))g.resume();return;}
    if(input.hit("Escape")&&["play","question"].includes(g.mode)){pause();return;}
    if(g.mode==="question"){questionInput();return;}
    if(g.mode==="play"){play(dt);return;}
    if(g.mode==="title" && input.hit("ArrowLeft","KeyA","ArrowRight","KeyD")) {
      const count=Math.min(g.cleared+1,S.levels.length);
      g.selected=(g.selected+(input.hit("ArrowRight","KeyD")?1:count-1))%count;S.ui.refresh(g);
    }
    if(!input.hit("Enter"))return;
    if(g.mode==="title")g.start(g.selected);
    else if(g.mode==="summary")g.advance();
    else if(g.mode==="over")g.retry();
    else if(g.mode==="win")g.home();
  }
  // A capped accumulator keeps each collision step exactly 1/60 second long.
  let previous=null,bank=0;
  function frame(now) {
    if(previous!==null)bank+=Math.min(.1,(now-previous)/1000);
    previous=now;
    while(bank>=cfg.step){step(cfg.step);input.endStep();bank-=cfg.step;}
    if(g.mode==="title" || (g.mode==="help"&&g.helpReturn==="title"))S.renderer.title(g.time);
    else S.renderer.world(g);
    requestAnimationFrame(frame);
  }
  S.ui.init(g);S.ui.refresh(g);requestAnimationFrame(frame);
})();
