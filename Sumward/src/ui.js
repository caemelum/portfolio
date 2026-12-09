"use strict";
Sumward.ui = (() => {
  const S=Sumward, byId=id=>document.getElementById(id);
  const panel=byId("panel"), hud=byId("hud"), hint=byId("trail-hint"), stage=byId("stage");
  const counts={lives:byId("life-count"),coins:byId("coin-count"),score:byId("score-count")};
  const statuses={title:"Ready to play",play:"On the trail",question:"Math puzzle",pause:"Paused",
    help:"Field guide",summary:"Trail cleared",win:"Adventure complete",over:"Lantern out"};
  function setText(el,text) {const value=String(text);if(el.textContent!==value)el.textContent=value;}
  function makeIcon(name) {
    const canvas=document.createElement("canvas");S.art.icon(canvas,name);return canvas;
  }
  function focus() {stage.focus({preventScroll:true});}
  function init(g) {
    const difficulty=byId("difficulty");
    difficulty.replaceChildren(...Object.entries(S.config.modes).map(([value,mode])=>new Option(mode.label,value)));
    setText(byId("world-total"),S.levels.length);
    difficulty.onchange=()=>g.setDifficulty(difficulty.value);
    document.querySelectorAll("[data-icon]").forEach(el=>S.art.icon(el,el.dataset.icon));
    document.querySelectorAll("[data-word]").forEach(el=>S.lettering.paint(el,el.dataset.word));
    S.lettering.paint(byId("title-art"),"SUMWARD",true);
    S.levels.forEach((level,index)=>{
      const card=document.createElement("button");card.type="button";card.className="world-card theme-"+level.theme;
      card.innerHTML='<span class="card-art"><canvas class="thumbnail" aria-hidden="true"></canvas>'+
        '<span class="world-number">WORLD 0'+(index+1)+'</span><span class="card-state"></span></span>'+
        '<span class="card-bottom"><span><span class="card-name">'+level.name+'</span>'+
        '<span class="card-topic"><b class="topic-symbol">'+level.symbol+'</b>'+level.description+'</span></span>'+
        '<span class="active-marker"></span></span>';
      const thumb=card.querySelector(".thumbnail");thumb.width=268;thumb.height=54;
      thumb.getContext("2d").drawImage(S.scenery.landscape(level.theme,268,54,true),0,0);
      card.addEventListener("click",()=>g.start(index));byId("world-cards").append(card);
    });
    byId("start-button").addEventListener("click",()=>g.start(g.selected));
    byId("help-button").addEventListener("click",()=>g.toggleHelp());
    byId("sound-button").addEventListener("click",()=>{g.toggleSound();focus();});
    byId("expand-button").addEventListener("click",()=>g.fullscreen());
  }
  function cards(g) {
    document.querySelectorAll(".world-card").forEach((card,index)=>{
      const onTitle=g.mode==="title" || (g.mode==="help" && g.helpReturn==="title");
      const current=index===(onTitle?g.selected:g.index), locked=index>g.cleared;
      card.classList.toggle("current",current);
      card.disabled=locked || g.mode!=="title";
      card.setAttribute("aria-label",S.levels[index].name+", "+(locked?"locked":index<g.cleared?"cleared":"ready"));
      card.querySelector(".card-state").replaceChildren(makeIcon(locked?"lock":index<g.cleared?"check":"flag"));
      card.querySelector(".active-marker").replaceChildren(...(current?[makeIcon("arrow")]:[]));
    });
    setText(byId("cleared-count"),g.cleared+" / "+S.levels.length);
  }
  function sound(g) {
    setText(byId("sound-label"),g.muted?"Sound off":"Sound on");
    byId("sound-button").setAttribute("aria-pressed",String(!g.muted));
    S.art.icon(byId("sound-button").querySelector("canvas"),g.muted?"muted":"sound");
  }
  function question(g) {
    const q=g.question;
    panel.innerHTML='<section class="dialog" role="dialog" aria-label="'+q.label+'"><div class="eyebrow">'+q.label+'</div>'+
      '<h2 class="equation">'+q.problem.text+' = ?</h2><div class="answers" role="radiogroup" aria-label="Answers">'+
      q.problem.choices.map((n,i)=>'<span role="radio" aria-checked="'+(q.selected===i)+'" class="answer '+(q.selected===i?'selected':'')+'">'+n+'</span>').join('')+
      '</div><p class="feedback" role="status">'+(q.feedback||"Choose an answer.")+'</p>'+
      '<small>← → to choose &nbsp; · &nbsp; Enter to confirm</small></section>';
  }
  function dialog(kicker,heading,body,action,callback) {
    panel.innerHTML='<section class="dialog" role="dialog" aria-label="'+heading+'"><div class="eyebrow">'+kicker+'</div>'+
      '<h2>'+heading+'</h2>'+body+'<button class="gold-button" type="button">'+action+' <kbd>ENTER</kbd></button></section>';
    panel.querySelector("button").addEventListener("click",callback);
  }
  function refresh(g) {
    const mode=S.config.modes[g.difficulty];
    byId("difficulty").value=g.difficulty;
    byId("difficulty").disabled=g.mode!=="title";
    const detail={explorer:"Smaller numbers · slower critters",classic:"Standard puzzles and patrols",expert:"Larger numbers · faster critters"};
    const locked=g.mode==="title"?"":" · Change on the world map before starting a trail.";
    setText(byId("difficulty-detail"),mode.lives+" lives · "+detail[g.difficulty]+locked);
    const title=g.mode==="title" || (g.mode==="help" && g.helpReturn==="title");
    byId("title-screen").hidden=!title || g.mode==="help";
    stage.classList.toggle("on-title",title);
    S.renderer.resize(title);
    hud.hidden=title;
    panel.hidden=["play","title"].includes(g.mode);
    if(panel.hidden)panel.replaceChildren();
    setText(byId("console-status"),statuses[g.mode].toUpperCase());
    setText(byId("hud-topic"),"0"+(g.index+1)+" / "+S.levels[g.index].topic);
    cards(g);sound(g);
    if(g.mode==="question")question(g);
    if(g.mode==="pause") {
      dialog("Rest stop","Adventure paused",'<p>Your trail is right here.</p><small>Esc to resume &nbsp; · &nbsp; H for help</small>',"Resume trail",g.resume);
      const back=document.createElement("button");back.className="text-button";back.textContent="Return to world map";
      back.addEventListener("click",g.home);panel.querySelector(".dialog").append(back);
    }
    if(g.mode==="help") {
      dialog("Field guide","How to play",'<div class="instruction-list">'+
        '<div><b>Move</b><span>Use ← → or A / D. Press Space to jump.</span></div>'+
        '<div><b>Runes</b><span>Bump golden blocks from below to earn coins.</span></div>'+
        '<div><b>Gates</b><span>Pick an answer with ← →, then press Enter.</span></div>'+
        '<div><b>Critters</b><span>Jump over brambles. Stomp a matching glowbug for a bonus.</span></div>'+
        '</div><small>Esc · pause &nbsp; M · sound &nbsp; F · fullscreen</small>',"Got it",g.toggleHelp);
    }
    if(g.mode==="summary") {
      const m=g.math, acc=m.attempts?Math.round(m.correct/m.attempts*100):0;
      dialog("World 0"+(g.index+1)+" cleared",S.levels[g.index].name,
        '<div class="stats"><span><b>'+m.correct+'</b>Problems solved</span><span><b>'+acc+
        '%</b>Accuracy</span><span><b>'+(g.coins-g.entryCoins)+'</b>Coins earned</span></div>',
        g.index===S.levels.length-1?"Finish adventure":"Next world",g.advance);
    }
    if(g.mode==="over")dialog("Rest stop","Lantern out",'<p>Light it again and give this trail another go.</p>',"Retry world",g.retry);
    if(g.mode==="win")dialog("All worlds cleared","The trail is alight!",'<p>You restored all '+S.levels.length+' lantern trails.</p><div class="stats"><span><b>'+g.score+
      '</b>Score</span><span><b>'+g.coins+'</b>Coins</span></div>',"World map",g.home);
    updateHud(g);
  }
  function updateHud(g) {
    Object.keys(counts).forEach(key=>setText(counts[key],g[key]));
    let message=g.noticeTime>0?g.notice:"";
    if(g.mode==="play" && !message) {
      const {nest}=g.world;
      if(nest.problem && !nest.done && g.player.x>nest.x-125 && g.player.x<nest.x+155)message="Find "+nest.problem.text+" · Stomp the matching glowbug";
    }
    hint.hidden=g.mode!=="play" || !message;
    if(!hint.hidden)setText(hint,message);
  }
  return {init,refresh,question,updateHud,sound,focus};
})();
