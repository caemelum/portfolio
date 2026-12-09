// Optional maintenance tool. The checked-in HTML files serve directly on any static host.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
process.chdir(path.join(__dirname,".."));
const context={window:{}};
for(const file of ["data/resume.js","data/site.js"]) vm.runInNewContext(fs.readFileSync(file,"utf8"),context);
const {resumeData:r,portfolio:s}=context.window;
const esc = str=>String(str).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const titles={home:r.basics.name,...Object.fromEntries(s.sections),...s.extraPages,"404":"Page unavailable"};
const requested=process.argv.slice(2);
const base=r.basics.canonicalUrl.replace(/\/?$/,"/");
const tokens=fs.readFileSync("css/tokens.css","utf8");
const [,light,dark]=tokens.match(/--bg:\s*light-dark\(\s*(#[\da-f]+)\s*,\s*(#[\da-f]+)\s*\)/i);
function publicUrl(page){return page==="home"?base:new URL(page==="404"?"404.html":page+"/",base).href;}
function metadata(page,title){
 const description=page==="home"?s.intro:(titles[page]+" for "+r.basics.name+". "+r.basics.role+".");
 const canonical=publicUrl(page),image=new URL("assets/og-preview.png",base).href;
 const person={"@context":"https://schema.org","@type":"Person",name:r.basics.name,jobTitle:r.basics.role,description:r.basics.summary,url:base,email:"mailto:"+r.basics.email,sameAs:r.basics.profiles.map(x=>x.url)};
 const meta=(key,value)=>'<meta '+(key.startsWith("og:")?'property':'name')+'="'+key+'" content="'+esc(value)+'">';
 return '<link rel="canonical" href="'+esc(canonical)+'">'+meta("description",description)+meta("og:type",page==="home"?"profile":"website")+meta("og:title",title)+meta("og:description",description)+meta("og:url",canonical)+meta("og:image",image)+meta("og:image:width","1200")+meta("og:image:height","630")+meta("og:image:alt",r.basics.name+" — portfolio")+meta("twitter:card","summary_large_image")+meta("twitter:title",title)+meta("twitter:description",description)+meta("twitter:image",image)+
 '<meta name="theme-color" media="(prefers-color-scheme:light)" content="'+light+'"><meta name="theme-color" media="(prefers-color-scheme:dark)" content="'+dark+'"><script type="application/ld+json">'+JSON.stringify(person).replace(/</g,"\\u003c")+'</script>'+(page==="404"?meta("robots","noindex"):"");
}
const enabled=Object.keys(titles).filter(page=>!["blog","recommendations","github"].includes(page)||s[page].length);
for(const page of requested.length?requested:enabled){
 const prefix=page==="home"||page==="404"?"":"../";
 const file=page==="404"?"404.html":prefix?page+"/index.html":"index.html";
 fs.mkdirSync(path.dirname(file),{recursive:true});
 const title=page==="home"?r.basics.name+" · Portfolio":titles[page]+" · "+s.byline;
 const head=metadata(page,title,prefix);
 // Pages serves 404.html at the missing URL, even several directories deep.
 const errorBase=page==="404"?'<script>const siteBase=document.createElement("base");siteBase.href=location.hostname.endsWith(".github.io")?"/"+(location.pathname.split("/")[1]||"")+"/":"/";if(!'+JSON.stringify(base)+'.includes("YOUR-USERNAME") && location.protocol.startsWith("http") && location.hostname!=="localhost" && location.hostname!=="127.0.0.1")siteBase.href='+JSON.stringify(base)+';document.head.append(siteBase);</script>':"";
 const html='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title>'+head+
 errorBase+'<link rel="icon" href="'+prefix+'assets/favicon.png"><link rel="stylesheet" href="'+prefix+'css/tokens.css"><link rel="stylesheet" href="'+prefix+'css/styles.css">'+
 ["data/resume.js","data/site.js","js/theme.js","js/resume.js","js/site.js","js/interactions.js","js/play.js","js/repos.js"].map(f=>'<script defer src="'+prefix+f+'"></script>').join("")+
 '</head><body data-page="'+page+'"><a class="skip" href="#content">Skip to content</a><header id="header"></header><main tabindex="-1" class="wrap" id="content"></main><footer id="footer"></footer><noscript><h1>'+esc(r.basics.name)+'</h1><p>'+esc(r.basics.role)+'</p><a href="mailto:'+esc(r.basics.email)+'">'+esc(r.basics.email)+'</a> · <a href="'+prefix+'assets/resume.pdf">Resume PDF'+(r.basics.pdfAvailable?"":" (not yet available)")+'</a></noscript></body></html>\n';
 fs.writeFileSync(file,html);
}
fs.writeFileSync("sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+enabled.filter(id=>id!=="404").map(id=>'<url><loc>'+esc(publicUrl(id))+'</loc></url>').join("")+'</urlset>\n');
fs.writeFileSync("robots.txt","User-agent: *\nAllow: /\nSitemap: "+base+"sitemap.xml\n");
