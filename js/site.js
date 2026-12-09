(() => {
"use strict";
const r = window.resumeData, s = window.portfolio, b = r.basics;
const root = new URL("../", document.currentScript.src);
const page = document.body.dataset.page;
const url = path => new URL(path,root).href;
const esc = str => String(str ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const link = (path,title,cls="") => '<a class="'+cls+'" href="'+esc(url(path))+'">'+esc(title)+'</a>';
const external = (href,title) => /^https?:\/\//i.test(href || "") ? '<a href="'+esc(href)+'">'+esc(title)+' ↗</a>' : "";
const social = () => b.profiles.map(p=>external(p.url,p.label)).join(" ");
const mail = '<a href="mailto:'+esc(b.email)+'">'+esc(b.email)+'</a>';
const chip = text => '<span class="chip">'+esc(text)+'</span>';
function monthYear(date) {
 const match=/^(\d{4})-(0[1-9]|1[0-2])(?:-|$)/.exec(date);
 if(!match)return date;
 return new Intl.DateTimeFormat("en",{month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(Date.UTC(Number(match[1]),Number(match[2])-1)));
}
const item = (date,title,...details) => '<article class="item"><span class="year">'+esc(date)+'</span><div><h3>'+esc(title)+'</h3>'+details.filter(Boolean).map(d=>'<p>'+esc(d)+'</p>').join("")+'</div></article>';
const card = (kind,title,body,extra="") => '<article class="card"><span class="kind">'+esc(kind)+'</span><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p>'+extra+'</article>';
const icons = {
  sumward:'<path d="M16 42h13V30h13V18h13v24h13M82 21v13m-6-7h13m10 12h11"/>',
  neonindex:'<path d="M17 15h28l7 7h46v24H17zM27 33h19m8 0h16"/>',
  "file-autosorter":'<path d="M17 12h20v12H17zM17 34h20v12H17zM42 18h15v22h16m-16-22h16m5-6h24v12H78zM78 34h24v12H78z"/>'
};
const art = id => '<svg class="art" aria-hidden="true" viewBox="0 0 120 56" fill="none" stroke="currentColor" stroke-width="1.4">'+(icons[id] || '<path d="m44 16-14 12 14 12m32-24 14 12-14 12m-11-28-9 32"/>')+'</svg>';
const highlights = [...r.eligibility.map(x=>[x.date,x.title,x.issuer,x.detail]),...r.education.filter(x=>x.distinction || /Honors/.test(x.qualification)).map(x=>[x.date,x.institution,x.distinction || x.qualification])];
const affiliation = r.experience.find(x=>x.id==="icpep-vice-president");
const available = {blog:s.blog.length,projects:r.projects.length,experience:r.experience.length,certifications:r.training.length,recommendations:s.recommendations.length,affiliations:!!affiliation,github:!!s.github,achievements:highlights.length,contact:!!b.email};
const sections = s.sections.filter(([id])=>available[id]);
const labels = Object.fromEntries(s.sections);
const buttons = id => ({ask:'Ask me anything',typing:'Typing test',game:'Play margin maze',tour:'Take the tour again'}[id]);
const tool = (id,label=buttons(id)) => '<button type="button" data-tool="'+id+'">'+label+'</button>';
document.querySelector("#header").innerHTML = '<div class="mast wrap">'+link("",s.byline,"signature")+'<nav id="main-nav" aria-label="Main menu">'+link("projects/","Projects")+link("experience/","Experience")+link("resume/","Plain resume")+'</nav><div class="tools">'+tool("ask","Ask <kbd>⌘/Ctrl K</kbd>")+'<button id="theme" type="button">Theme</button><button class="menu-toggle" aria-controls="main-nav" aria-expanded="false">Menu</button></div></div>';
document.querySelector(".menu-toggle").onclick = event => {
 const open=document.querySelector("#main-nav").classList.toggle("open");
 event.currentTarget.setAttribute("aria-expanded",String(open));
};
document.querySelector("#footer").innerHTML='<div class="sitefooter wrap"><div>© '+new Date().getFullYear()+' '+esc(b.name)+'</div><div class="foot-links">'+social()+tool("tour")+link("resume/","Plain resume")+'</div></div>';
function projects(full){
 const selected = full ? r.projects : s.featured.map(id=>r.projects.find(x=>x.id===id)).filter(Boolean).slice(0,3);
 return '<div class="cards">'+selected.map(p=>'<article class="card" id="'+esc(p.id)+'">'+art(p.id)+'<h3>'+link("projects/#"+p.id,p.title)+'</h3><p>'+esc(full?p.description:s.taglines[p.id]||p.description)+'</p>'+external(p.repo,"Repository")+external(p.live,"Live site")+'</article>').join("")+'</div>';
}
function content(id,full){
 switch(id){
 case "projects":return projects(full);
 case "experience":return '<div class="timeline">'+r.experience.map(x=>item(x.date,x.title,x.organization)).join("")+'</div><div class="stack-row">'+r.skills[0].items.map(chip).join("")+link("stack/","All stack →")+'</div>';
 case "stack":return '<div class="cards">'+r.skills.map(x=>card("",x.name,x.items.join(" · "))).join("")+'</div>';
 case "certifications":return '<div class="cards">'+r.training.slice(0,full?undefined:3).map(x=>card(x.date,x.provider,x.title,external(x.verify,"Verify"))).join("")+'</div>';
 case "affiliations":return affiliation?'<div class="chips">'+chip(affiliation.organization)+'</div>':"";
 case "achievements":return '<div class="cards">'+highlights.map(x=>card(x[0],x[1],x.slice(2).join(" · "))).join("")+'</div>';
 case "contact":return '<p>'+mail+'</p><div class="actions"><button data-copy>Copy email</button><a class="button" href="mailto:'+esc(b.email)+'">Open mail app ↗</a><output class="copy-status" aria-live="polite"></output></div>';
 case "github":return '<div id="repos">'+external("https://github.com/"+encodeURIComponent(s.github),"@"+s.github)+'</div>';
 case "blog":return '<div class="cards">'+s.blog.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,full?undefined:3).map(x=>card(monthYear(x.date),x.title,x.excerpt,external(x.url,"Read post"))).join("")+'</div>';
 case "recommendations":return '<div class="cards">'+s.recommendations.map(x=>card(x.name.split(/\s+/).map(w=>w[0]).join(""),x.name+" · "+x.title,x.quote)).join("")+'</div>';
 default:return "";
 }
}
const hero='<section class="hero" id="hero"><div class="hero-copy"><p class="role">'+esc(b.role)+'</p><h1>'+esc(b.name)+'</h1><p class="intro">'+esc(s.intro)+'</p><p class="sub">'+esc(b.availability)+'.</p><div class="chips">'+s.badges.slice(0,3).map(chip).join("")+'</div><div class="actions">'+link("resume/","Read resume","button primary")+mail+social()+'</div></div><figure class="portrait"><div class="mat"><img src="'+url(s.portrait)+'" width="288" height="288" alt="'+esc(b.name)+'"></div></figure></section>';
const utility='<div class="utility" id="play"><span>Interactive desk</span>'+tool("typing",'Typing test <kbd>T</kbd>')+tool("game",'Margin maze <kbd>G</kbd>')+'</div>';
const main=document.querySelector("main");
if(page==="home"){
 main.innerHTML=hero+utility+'<div class="collection">'+sections.map(([id,label])=>'<section class="section" id="'+id+'"><div class="rowhead"><h2>'+label+'</h2>'+link(id+'/',id==="contact"?"Contact details →":"All "+label+" →","jump")+'</div>'+content(id,false)+'</section>').join("")+'</div>';
} else if(page==="resume"){
 main.innerHTML=renderResume({r,b,esc,mail,item,external,url});
 document.querySelector("#print-resume").onclick=()=>window.print();
} else if(page==="404"){
 main.innerHTML='<div class="page-body"><p class="eyeline">404</p><h1>Page unavailable</h1>'+link("","Return to the homepage →")+'</div>';
} else {
 main.innerHTML='<div class="page-body">'+link("","← Home")+'<h1>'+esc(s.extraPages[page]||labels[page])+'</h1>'+content(page,true)+'</div>';
}
document.addEventListener("click",async e=>{
 const btn=e.target.closest("[data-copy]"); if(!btn)return;
 const status=btn.parentElement.querySelector("output");
 try{await navigator.clipboard.writeText(b.email);status.textContent="Copied!";}
 catch{status.textContent="Select the email address above to copy it.";}
});
window.portfolioUI={r,s,b,root,url,sections,labels};
})();
