(() => {
"use strict";
const {b,r,s,url,sections}=portfolioUI;
const dialog=document.createElement("dialog");
dialog.className="desk-dialog";
dialog.setAttribute("aria-labelledby","dialog-title");
document.body.append(dialog);
let cleanup,previous;
const handlers=new Map();
const id=name=>dialog.querySelector("#"+name);
function show(name,trigger=document.activeElement){
 if(dialog.open || !handlers.has(name))return;
 previous=trigger;
 dialog.dataset.tool=name;
 dialog.innerHTML='<div class="dialog-top"><h2 id="dialog-title"></h2><button aria-label="Close dialog" id="dialog-close">Close</button></div><div id="dialog-body"></div>';
 id("dialog-close").onclick=close;
 dialog.showModal();
 cleanup=handlers.get(name)(id("dialog-title"),id("dialog-body"));
}
function close(){
 dialog.close();
 cleanup?.();cleanup=null;
 dialog.classList.remove("tour-panel");dialog.removeAttribute("style");
 if(previous?.isConnected)previous.focus({preventScroll:true});
}
dialog.addEventListener("cancel",event=>{event.preventDefault();close();});
dialog.addEventListener("keydown",e=>{
 if(e.key!=="Tab" || e.defaultPrevented)return;
 const controls=Array.from(dialog.querySelectorAll("button:not(:disabled),a[href],input,textarea,summary")).filter(el=>el.checkVisibility());
 const first=controls[0],last=controls.at(-1);
 if(e.shiftKey && document.activeElement===first){e.preventDefault();last?.focus();}
 if(!e.shiftKey && document.activeElement===last){e.preventDefault();first?.focus();}
});
document.addEventListener("click",event=>{
 const btn=event.target.closest("button[data-tool]");if(btn)show(btn.dataset.tool,btn);
});
document.addEventListener("keydown",event=>{
 if(dialog.open || event.repeat || event.isComposing || event.target.closest("input,textarea,select,[contenteditable=true]"))return;
 const key=event.key.toLowerCase(), command=event.ctrlKey || event.metaKey;
 if(event.altKey || event.shiftKey)return;
 const name=command && key==="k" ? "ask" : command && key==="j" ? "typing" : !command && key==="t" ? "typing" : !command && key==="g" ? "game" : null;
 if(name && handlers.has(name)){event.preventDefault();show(name);}
});
handlers.set("ask",(title,body)=>{
 title.textContent="Ask me anything";
 body.innerHTML='<form><label for="question">What would you like to know?</label><div class="query"><input id="question" autocomplete="off" required><button class="primary">Ask</button></div></form><div class="suggestions"></div><div id="answer" aria-live="polite"></div><details><summary>Browse pages</summary><nav class="directory"></nav></details>';
 const nav=[["","Home"],...sections,["stack","stack"],["resume","resume"]];
 function destination(container,path,label){
   const a=document.createElement("a");a.href=url(path);a.textContent=label+" →";container.append(a);
 }
 nav.forEach(([slug,label])=>destination(body.querySelector(".directory"),slug?slug+"/":"",label));
 const homeSections=document.createElement("details");
 homeSections.innerHTML='<summary>Jump to a homepage section</summary><nav class="directory"></nav>';
 sections.forEach(([slug,label])=>destination(homeSections.querySelector("nav"),"#"+slug,label));
 body.append(homeSections);
 const ask=query=>{
   const q=query.toLowerCase().trim(),answer=id("answer");
   answer.replaceChildren();
   const p=document.createElement("p");answer.append(p);
   const project=r.projects.find(project=>q.includes(project.title.toLowerCase()));
   let route=nav.find(([slug,label])=>(slug && q.includes(slug)) || q.includes(label.toLowerCase()));
   if(project){p.textContent=project.description;destination(answer,"projects/#"+project.id,project.title);return;}
   if(/contact|email|reach/.test(q))route=["contact","get in touch"];
   if(/skills|languages|technolog/.test(q))route=["stack","stack"];
   if(/certificat|certificate/.test(q))route=["certifications","certifications"];
   if(/education|degree|school/.test(q)){p.textContent=r.education.map(x=>x.institution+" · "+x.qualification).join(" • ");destination(answer,"resume/","Education on the resume");return;}
   if(route){
     const replies={projects:r.projects.map(x=>x.title).join(" · "),experience:r.experience.map(x=>x.title).join(" · "),stack:r.skills.flatMap(x=>x.items).join(" · "),contact:b.email,certifications:r.training.map(x=>x.provider).join(" · ")};
     p.textContent=replies[route[0]]||route[1];destination(answer,route[0]?route[0]+"/":"",route[1]);return;
   }
   p.textContent=/what do you do|who|role|work|training|ojt/.test(q)?b.summary:"I don’t have that detail here. You can reach me at "+b.email+".";
 };
 for(const text of ["What do you do?","Show your projects","How can I contact you?"]){
   const btn=document.createElement("button");btn.textContent=text;btn.onclick=()=>{id("question").value=text;ask(text);};body.querySelector(".suggestions").append(btn);
 }
 body.querySelector("form").onsubmit=e=>{e.preventDefault();ask(id("question").value);};
 id("question").focus();
});
handlers.set("typing",(title,body)=>{
 title.textContent="Typing test";
 body.innerHTML='<p>Type the passage for 30 seconds. The timer starts with your first character.</p><blockquote id="passage"></blockquote><label for="typed">Your text</label><textarea id="typed" rows="3" spellcheck="false" autocomplete="off"></textarea><div class="metrics"><span>WPM <b id="wpm">0</b></span><span>Accuracy <b id="accuracy">0%</b></span><span>Raw WPM <b id="raw">0</b></span><span>Time <b id="time">30s</b></span></div><div class="actions"><button id="restart">Restart</button><span class="sub" id="type-state" role="status"></span></div>';
 const passages=[b.summary,...r.projects.map(p=>p.description)];
 let start=0,timer=0,round=0;
 const input=id("typed");
 function reset(){
   clearInterval(timer);start=0;input.readOnly=false;input.value="";
   id("passage").textContent=passages[round++%passages.length];
   id("wpm").textContent=id("raw").textContent="0";id("accuracy").textContent="0%";id("time").textContent="30s";id("type-state").textContent="";input.focus();
 }
 function update(){
   const elapsed=Math.min(30,(performance.now()-start)/1000);
   const typed=input.value,passage=id("passage").textContent;
   const correct=Array.from(typed).filter((c,i)=>c===passage[i]).length;
   const minutes=Math.max(elapsed,1)/60;
   id("time").textContent=Math.ceil(30-elapsed)+"s";id("raw").textContent=Math.round(typed.length/5/minutes);
   id("accuracy").textContent=(typed.length?Math.round(100*correct/typed.length):0)+"%";id("wpm").textContent=Math.round(correct/5/minutes);
   if(elapsed>=30 || typed===passage){clearInterval(timer);input.readOnly=true;id("type-state").textContent="Finished. Press Tab to restart.";}
 }
 input.oninput=()=>{if(!start){start=performance.now();timer=setInterval(update,150);}update();};
 input.onkeydown=e=>{if(e.key==="Tab" && !e.shiftKey && (start||input.readOnly)){e.preventDefault();reset();}};
 id("restart").onclick=reset;reset();return ()=>clearInterval(timer);
});
window.desk={handlers,show,close,dialog};
})();
