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
const enabled=Object.keys(titles).filter(page=>!["blog","recommendations","github"].includes(page)||s[page].length);
for(const page of requested.length?requested:enabled){
 const prefix=page==="home"||page==="404"?"":"../";
 const file=page==="404"?"404.html":prefix?page+"/index.html":"index.html";
 fs.mkdirSync(path.dirname(file),{recursive:true});
 const title=page==="home"?r.basics.name+" · Portfolio":titles[page]+" · "+s.byline;
 const head=typeof metadata==="function"?metadata(page,title,prefix):"";
 const html='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title>'+head+
 '<link rel="icon" href="'+prefix+'assets/favicon.svg"><link rel="stylesheet" href="'+prefix+'css/tokens.css"><link rel="stylesheet" href="'+prefix+'css/styles.css">'+
 ["data/resume.js","data/site.js","js/theme.js","js/resume.js","js/site.js","js/interactions.js","js/play.js"].filter(f=>fs.existsSync(f)).map(f=>'<script defer src="'+prefix+f+'"></script>').join("")+
 '</head><body data-page="'+page+'"><a class="skip" href="#content">Skip to content</a><header id="header"></header><main tabindex="-1" class="wrap" id="content"></main><footer id="footer"></footer><noscript><h1>'+esc(r.basics.name)+'</h1><p>'+esc(r.basics.role)+'</p><a href="mailto:'+esc(r.basics.email)+'">'+esc(r.basics.email)+'</a> · <a href="'+prefix+'assets/resume.pdf">Resume PDF'+(r.basics.pdfAvailable?"":" (not yet available)")+'</a></noscript></body></html>\n';
 fs.writeFileSync(file,html);
}
