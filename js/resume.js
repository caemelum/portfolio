function renderResume({r,b,esc,mail,item,external,url}) {
 const section=(name,entries)=>entries.length?'<section><h2>'+esc(name)+'</h2>'+entries.join("")+'</section>':"";
 const pdf=b.pdfAvailable?'<a class="button" download href="'+url("assets/resume.pdf")+'">Download PDF</a>':'';
 return '<article class="page-body resume"><div class="actions resume-tools"><button type="button" id="print-resume">Print resume</button>'+pdf+'</div><h1>'+esc(b.name)+'</h1><p><strong>'+esc(b.role)+'</strong></p><p>'+esc(b.location)+' · '+mail+' '+b.profiles.map(p=>external(p.url,p.label)).join(" ")+'</p><p>'+esc(b.summary)+'</p>'+
 section(r.sectionLabels.experience,r.experience.map(x=>item(x.date,x.title,x.organization)))+
 section(r.sectionLabels.projects,r.projects.map(x=>item("",x.title,x.subtitle,x.technologies.join(" · "),x.description)))+
 section(r.sectionLabels.skills,r.skills.map(x=>item("",x.name,x.items.join(" · "))))+
 section(r.sectionLabels.education,r.education.map(x=>item(x.date,x.institution,x.qualification,x.distinction)))+
 section(r.sectionLabels.eligibility,r.eligibility.map(x=>item(x.date,x.title,x.issuer,x.detail)))+
 section(r.sectionLabels.training,r.training.map(x=>item(x.date,x.provider,x.title)))+'</article>';
}
