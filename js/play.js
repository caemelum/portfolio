(() => {
"use strict";
const {handlers,show,close,dialog}=window.desk;
const {s,url}=portfolioUI;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const fine=matchMedia("(hover:hover) and (pointer:fine)");
const motionTokens=getComputedStyle(document.documentElement);
const tiltAngle=Number.parseFloat(motionTokens.getPropertyValue("--portrait-tilt-angle"));
const directionDeadzone=Number.parseFloat(motionTokens.getPropertyValue("--portrait-direction-deadzone"));
const normalizedCenter=Number.parseFloat(motionTokens.getPropertyValue("--portrait-normalized-center"));
const frame=document.querySelector(".portrait-frame");
if(frame){
 const img=frame.querySelector("img");
 const directions=s.portraits;
 const five=directions && ["center","left","right","up","down"].every(key=>directions[key]);
 function center(){frame.style.removeProperty("--rx");frame.style.removeProperty("--ry");if(five)img.src=url(directions.center);}
 center();
 frame.parentElement.onpointermove=e=>{
   if(!fine.matches || reduced.matches || e.pointerType==="touch")return;
   const rect=frame.parentElement.getBoundingClientRect();
   const x=(e.clientX-rect.left)/rect.width-normalizedCenter,y=(e.clientY-rect.top)/rect.height-normalizedCenter;
   if(five){
     const direction=Math.max(Math.abs(x),Math.abs(y))<directionDeadzone?"center":Math.abs(x)>Math.abs(y)?(x>0?"right":"left"):(y>0?"down":"up");
     const next=url(directions[direction]);if(img.src!==next)img.src=next;
   }else{frame.style.setProperty("--rx",(-y*tiltAngle)+"deg");frame.style.setProperty("--ry",(x*tiltAngle)+"deg");}
 };
 frame.parentElement.onpointerleave=center;reduced.addEventListener("change",center);fine.addEventListener("change",center);
}
handlers.set("game",(title,body)=>{
 title.textContent="Margin maze";
 body.innerHTML='<p>Guide the pen to three diamond marks around the printed lines. Use the arrows, WASD, or the buttons below.</p><canvas width="420" height="300" role="img" aria-label="Grid with a pen, printed lines and a diamond target"></canvas><div class="pad" aria-label="Move the pen"></div><p role="status" id="game-status"></p><button id="game-reset">Restart maze</button>';
 const canvas=body.querySelector("canvas"),ctx=canvas.getContext("2d");
 const grid=[".......",".##.##.",".......","##.##..","......."];
 const targets=[[6,4],[0,2],[6,0]];
 const moves={Up:[0,-1],Down:[0,1],Left:[-1,0],Right:[1,0]};
 let x=0,y=0,collected=0;
 // Resolve light-dark() in the browser's active color scheme before drawing.
 const swatch=document.createElement("span");swatch.hidden=true;body.append(swatch);
 function color(key){swatch.style.color="var(--"+key+")";return getComputedStyle(swatch).color;}
 function draw(message=""){
   ctx.fillStyle=color("bg");ctx.fillRect(0,0,420,300);
   for(let row=0;row<5;row++)for(let col=0;col<7;col++){
     ctx.fillStyle=color(grid[row][col]==="#"?"muted":"line");
     ctx.fillRect(col*60+8,row*60+27,grid[row][col]==="#"?44:3,grid[row][col]==="#"?6:3);
   }
   const target=targets[collected];
   if(target){ctx.save();ctx.translate(target[0]*60+30,target[1]*60+30);ctx.rotate(Math.PI/4);ctx.strokeStyle=color("accent");ctx.lineWidth=3;ctx.strokeRect(-10,-10,20,20);ctx.restore();}
   ctx.save();ctx.translate(x*60+30,y*60+30);ctx.rotate(Math.PI/5);ctx.fillStyle=color("ink");ctx.beginPath();ctx.moveTo(0,16);ctx.lineTo(-7,3);ctx.lineTo(-6,-15);ctx.lineTo(6,-15);ctx.lineTo(7,3);ctx.closePath();ctx.fill();ctx.restore();
   body.querySelector("#game-status").textContent=message || (target?"Marks "+collected+"/3. Pen "+(x+1)+", "+(y+1)+". Target "+(target[0]+1)+", "+(target[1]+1)+".":"All three marks collected.");
 }
 function move(direction){
   if(document.hidden || collected===targets.length)return;
   const [dx,dy]=moves[direction],nx=x+dx,ny=y+dy;
   if(grid[ny]?.[nx]!=="."){draw("Blocked. Try another direction.");return;}
   x=nx;y=ny;if(x===targets[collected][0] && y===targets[collected][1])collected++;draw();
 }
 const keys={arrowup:"Up",w:"Up",arrowdown:"Down",s:"Down",arrowleft:"Left",a:"Left",arrowright:"Right",d:"Right"};
 function key(e){const direction=keys[e.key.toLowerCase()];if(direction){e.preventDefault();move(direction);}}
 function visibility(){draw(document.hidden?"Paused.":"");}
 Object.keys(moves).forEach(direction=>{const btn=document.createElement("button");btn.textContent=direction;btn.onclick=()=>move(direction);body.querySelector(".pad").append(btn);});
 body.querySelector("#game-reset").onclick=()=>{x=y=collected=0;draw();};
 dialog.addEventListener("keydown",key);document.addEventListener("visibilitychange",visibility);draw();
 return ()=>{dialog.removeEventListener("keydown",key);document.removeEventListener("visibilitychange",visibility);};
});
const home=document.body.dataset.page==="home";
const tourKey="cmb.editorial.tour.v1";
handlers.set("tour",(title,body)=>{
 if(!home){location.assign(url("?tour=1"));return;}
 const placementThreshold=Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tour-placement-threshold"));
 const steps=[
   ["#hero h1","Profile","Your starting point for my work, studies, and contact details."],
   [".collection .rowhead","Section directory","Follow an “All” link for the complete collection."],
   ["#play","Interactive desk","Play Sumward, my arithmetic platformer. Press Enter on its title screen to start."],
   ["button[data-tool=ask]","Ask me anything","Ask about projects or skills, or jump straight to a page."]
 ];
 let step=0,highlight;
 dialog.classList.add("tour-panel");
 function display(userInitiated){
   highlight?.classList.remove("spotlight");
   const [selector,heading,copy]=steps[step];highlight=document.querySelector(selector);
   if(userInitiated)highlight?.scrollIntoView({block:"center",behavior:"instant"});
   highlight?.classList.add("spotlight");
   const bounds=highlight?.getBoundingClientRect();
   dialog.classList.toggle("tour-above",!!bounds && bounds.top>innerHeight*placementThreshold);
   title.textContent=heading;body.innerHTML='<p></p><div class="actions"><button id="tour-skip">Skip tour</button><button class="primary" id="tour-next"></button><small></small></div>';
   body.querySelector("p").textContent=copy;body.querySelector("small").textContent=(step+1)+" of "+steps.length;
   body.querySelector("#tour-skip").onclick=close;
   const next=body.querySelector("#tour-next");next.textContent=step===steps.length-1?"Finish":"Next";next.onclick=()=>{if(++step===steps.length)close();else display(true);};next.focus({preventScroll:true});
 }
 display(false);
 return ()=>{highlight?.classList.remove("spotlight");dialog.classList.remove("tour-above");try{localStorage.setItem(tourKey,"done");}catch{}};
});
if(home){
 let seen=false;try{seen=localStorage.getItem(tourKey)==="done";}catch{}
 if(!seen || new URLSearchParams(location.search).has("tour"))show("tour",document.querySelector("#hero .primary"));
}
})();
