"use strict";
Sumward.objects = (() => {
  function make(world) {
    const d=world.data;
    world.gates=d.gates.map((x,i)=>({x,y:d.floorY-57,w:19,h:57,gate:true,used:false,
      operation:d.gateOperations?.[i] ?? d.gateOperation}));
    world.solids.push(...world.gates);
    world.enemies=d.enemies.map(([x,range])=>({x,y:d.floorY-11,w:17,h:11,home:x,range,speed:17,dir:1}));
    world.nest={x:d.nest,done:false,problem:null};
    world.checkpoint=0;
  }
  function update(g,dt,oldBottom,ask,hurt,reward) {
    const w=g.world,p=g.player,nest=w.nest;
    // Ask at the barrier before the player can enter the next part of the trail.
    for(const gate of w.gates) {
      if(!gate.used && p.x+p.w>=gate.x-6 && p.x<gate.x+gate.w) {
        ask(gate,"Lantern gate",gate.operation); return;
      }
    }
    if(!nest.problem && p.x>nest.x-185) {
      // Generate the nest on approach so it uses the learner's current tier.
      nest.problem=Sumward.math.problem(g.math);
      nest.problem.choices.forEach((value,i)=>{
        const x=nest.x+38*i;
        w.enemies.push({x,y:w.data.floorY-11,w:17,h:11,home:x,range:5,speed:7,dir:1,value});
      });
    }
    for(const e of w.enemies) {
      if(e.gone) continue;
      e.x+=e.dir*e.speed*dt;
      if(e.x>e.home+e.range || e.x<e.home-e.range) e.dir=e.x>e.home?-1:1;
      if(!Sumward.overlap(p,e)) continue;
      // The previous foot position distinguishes landing on a bug from a side hit.
      const stomp=p.vy>0 && oldBottom<=e.y+3;
      if(e.value!==undefined) {
        if(stomp && !nest.done) {
          const correct=e.value===nest.problem.answer;
          Sumward.math.record(g.math,correct);
          p.y=e.y-p.h; p.vy=-135;
          if(correct) {
            nest.done=true; w.enemies.filter(other=>other.value!==undefined).forEach(other=>other.gone=true);
            reward("Number found! +1 coin");
          } else { g.notice="Try another glowbug!"; g.noticeTime=1.6; g.sound("wrong"); }
        }
      } else if(stomp) {
        e.gone=true; p.y=e.y-p.h; p.vy=-140; g.score+=20; g.sound("jump");
      } else if(p.shield<=0) { hurt(); return; }
    }
    const next=w.data.checkpoints[w.checkpoint];
    if(next!==undefined && p.x>=next) { w.spawn=next; w.checkpoint++; }
  }
  return {make,update};
})();
