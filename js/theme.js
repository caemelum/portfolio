(() => {
 const root=document.documentElement;
 try{
   const saved=localStorage.getItem("cmb.theme");
   if(["light","dark"].includes(saved))root.dataset.theme=saved;
 }catch{}
 if(!root.dataset.theme)root.dataset.theme="dark";
 function current(){return root.dataset.theme==="light"?"light":"dark";}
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
   sync();
   document.addEventListener("keydown",e=>{
     if(e.key==="Escape" && !document.querySelector("dialog[open]")){
       const menu=document.querySelector(".menu-toggle[aria-expanded=true]");
       if(menu){menu.click();menu.focus();}
     }
   });
   if(!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window){
     const motion=getComputedStyle(root);
     const threshold=Number.parseFloat(motion.getPropertyValue("--reveal-threshold"));
     const start=Number.parseFloat(motion.getPropertyValue("--reveal-start-vh"));
     const reveal=element=>{
       element.classList.add("arrived");
       element.addEventListener("animationend",()=>element.classList.remove("arrived"),{once:true});
     };
     const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
       if(entry.isIntersecting){observer.unobserve(entry.target);reveal(entry.target);}
     }),{threshold});
     document.querySelectorAll(".hero-topline,.hero-grid,.hero-bottom,.collection .section,.page-heading,.page-body .card,.footer-cta").forEach(element=>{
       if(element.getBoundingClientRect().top<innerHeight*start)reveal(element);
       else observer.observe(element);
     });
   }
 });
})();
