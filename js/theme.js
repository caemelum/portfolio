(() => {
 const root=document.documentElement;
 const system=matchMedia("(prefers-color-scheme: dark)");
 try{
   const saved=localStorage.getItem("cmb.theme");
   if(["light","dark"].includes(saved))root.dataset.theme=saved;
 }catch{}
 function current(){return root.dataset.theme||(system.matches?"dark":"light");}
 document.addEventListener("DOMContentLoaded",()=>{
   const button=document.querySelector("#theme");
   function sync(){
     button.textContent=current()==="dark"?"Light":"Dark";
     button.setAttribute("aria-label","Use "+button.textContent.toLowerCase()+" theme");
     const sample=document.createElement("span");sample.style.color="var(--bg)";sample.hidden=true;document.body.append(sample);
     const color=getComputedStyle(sample).color;sample.remove();
     for(const meta of document.querySelectorAll('meta[name="theme-color"]')){
       if(!meta.dataset.original)meta.dataset.original=meta.content;
       meta.content=root.dataset.theme?color:meta.dataset.original;
     }
   }
   button.onclick=()=>{root.dataset.theme=current()==="dark"?"light":"dark";try{localStorage.setItem("cmb.theme",root.dataset.theme);}catch{}sync();};
   system.addEventListener("change",sync);sync();
   document.addEventListener("keydown",e=>{
     if(e.key==="Escape" && !document.querySelector("dialog[open]")){
       const menu=document.querySelector(".menu-toggle[aria-expanded=true]");
       if(menu){menu.click();menu.focus();}
     }
   });
   if(!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window){
     const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
       if(entry.isIntersecting){entry.target.classList.add("arrived");observer.unobserve(entry.target);}
     }));
     document.querySelectorAll(".collection section").forEach(section=>observer.observe(section));
   }
 });
})();
