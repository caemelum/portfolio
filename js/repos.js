(async () => {
 const container=document.querySelector("#repos"),handle=portfolioUI.s.github;
 if(!container||!handle)return;
 const key="cmb.public-repos."+handle;
 let repos;
 try { repos=JSON.parse(sessionStorage.getItem(key)); } catch {}
 if(!Array.isArray(repos)){
   try {
     const response=await fetch("https://api.github.com/users/"+encodeURIComponent(handle)+"/repos?type=owner&sort=updated&per_page=6",{credentials:"omit",referrerPolicy:"no-referrer"});
     if(!response.ok)return;
     const result=await response.json();
     if(!Array.isArray(result))return;
     repos=result.map(repo=>({name:repo.name,url:repo.html_url,description:repo.description}));
     try{sessionStorage.setItem(key,JSON.stringify(repos));}catch{}
   }catch{return;}
 }
 const list=document.createElement("ul");
 for(const repo of repos.slice(0,document.body.dataset.page==="home"?3:6)){
   if(!repo || typeof repo.name!=="string" || !/^https:\/\/github\.com\//.test(repo.url))continue;
   const row=document.createElement("li"),link=document.createElement("a");
   link.href=repo.url;link.textContent=repo.name;row.append(link);
   if(repo.description)row.append(" — "+repo.description);
   list.append(row);
 }
 if(list.children.length)container.append(list);
})();
