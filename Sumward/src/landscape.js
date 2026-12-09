"use strict";
// All scenery is painted on small integer grids. The large backdrops are cached
// once, so the frame loop only moves sprites and blits finished scenery.
Sumward.scenery = (() => {
  function random(seed) {
    return () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296;};
  }
  const rect=(c,x,y,w,h,color)=>{
    c.fillStyle=color; c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));
  };
  function poly(c,points,color) {
    // Scanline filling keeps the diagonal edges as crisp as the hand-drawn sprites.
    const top=Math.min(...points.map(p=>p[1])), bottom=Math.max(...points.map(p=>p[1]));
    for(let y=Math.floor(top);y<bottom;y++) {
      const hits=[];
      for(let i=0;i<points.length;i++) {
        const [x1,y1]=points[i], [x2,y2]=points[(i+1)%points.length];
        if((y1<=y && y2>y)||(y2<=y && y1>y)) hits.push(x1+(y-y1)*(x2-x1)/(y2-y1));
      }
      hits.sort((a,b)=>a-b);
      for(let i=0;i<hits.length;i+=2) rect(c,hits[i],y,Math.ceil(hits[i+1])-Math.floor(hits[i]),1,color);
    }
  }
  function disk(c,x,y,r,color) {
    for(let dy=-r;dy<=r;dy++) {
      const dx=Math.floor(Math.sqrt(r*r-dy*dy));
      rect(c,x-dx,y+dy,2*dx+1,1,color);
    }
  }
  function sky(c,w,h,colors) {
    const gradient=c.createLinearGradient(0,0,0,h);
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
    c.fillStyle=gradient; c.fillRect(0,0,w,h);
  }
  function stars(c,w,h,seed,count) {
    const rng=random(seed);
    for(let i=0;i<count;i++) {
      const x=Math.floor(rng()*w),y=Math.floor(rng()*h);
      rect(c,x,y,1,1,["#9d87aa","#d1a7ac","#f9daa9","#b697ab"][i%4]);
      if(i%23===0) {
        rect(c,x-2,y,5,1,"#c9a3a7");rect(c,x,y-2,1,5,"#d8b1ac");rect(c,x,y,1,1,"#ffebbd");
      }
    }
  }
  function cloud(c,x,y,w,col,seed) {
    const rng=random(seed);
    for(let i=0;i<10;i++) {
      const a=i/10;
      const h=2+Math.floor(Math.sin(a*Math.PI)*5*rng());
      rect(c,x+a*w,y-h,w*(0.12+rng()*0.13),h,col);
    }
    rect(c,x+w*0.13,y+1,w*0.62,1,col);
  }
  function moon(c,x,y,r,colors) {
    disk(c,x,y,r,colors[0]); disk(c,x+1,y-1,r-2,colors[1]);
    const marks=[[-0.35,-0.58,0.17],[-0.55,-0.26,0.11],[-0.35,-0.31,0.1],[0.45,0.13,0.2],[0.27,0.45,0.11],[-0.39,0.4,0.15],[0.19,-0.58,0.1]];
    for(const [a,b,s] of marks) {
      const xx=Math.floor(x+a*r),yy=Math.floor(y+b*r),rr=Math.max(1,Math.round(r*s));
      rect(c,xx-rr,yy,rr*2+1,rr,colors[2]); rect(c,xx-rr+1,yy-1,rr*2-1,rr+2,colors[2]);
    }
  }
  function mountains(c,w,base,peaks,col,lit,shade,seed) {
    const rng=random(seed);
    for(const [x,top,span] of peaks) {
      const pts=[];
      for(let i=0;i<=28;i++) {
        const t=i/28, rise=1-Math.abs(2*t-1);
        pts.push([x-span/2+span*t,base-rise*(base-top)+(i===14?0:(rng()-0.45)*8)]);
      }
      poly(c,[[x-span/2,base+10],...pts,[x+span/2,base+10]],col);
      const edge=pts[14][1];
      poly(c,[[x,edge],[x+span*0.085,edge+14],[x+span*0.04,edge+12],[x+span*0.18,base-10],
        [x+span*0.025,base-20],[x+span*0.033,base-28],[x-span*0.01,base-32],[x+3,edge+12]],shade);
      poly(c,[[x,edge],[x-4,edge+14],[x-9,edge+17],[x-13,edge+27],
        [x-23,edge+34],[x-14,edge+18],[x-10,edge+14]],lit);
      if(base-top>32){
        // Smaller ledges on each face make the mountains read as rock.
        for(let j=0;j<11;j++){
          const depth=.29+rng()*.55,xx=x+(rng()-.47)*span*depth*.64,yy=top+(base-top)*depth;
          poly(c,[[xx,yy],[xx-2,yy+5],[xx-8,yy+10],[xx-5,yy+4]],j%4?col:lit);
        }
      }
    }
    rect(c,0,base+8,w,30,col);
  }
  function pine(c,x,base,h,colors,seed) {
    const rng=random(seed),width=h*0.37;
    rect(c,x-Math.max(1,h/30),base-h*0.42,Math.max(2,h/16),h*0.42,colors[0]);
    for(let i=0;i<7;i++) {
      const t=i/7, top=base-h+t*h*0.70, b=top+h*(0.19+t*0.12), hw=width*(0.15+t*0.85);
      const pts=[[x,top],[x+hw*.36,top+(b-top)*.43],[x+hw*.3,top+(b-top)*.45],
        [x+hw*.77,b-3],[x+hw*.65,b-3],[x+hw,b],[x+hw*.48,b-1],[x+hw*.16,b+1],[x-hw*.3,b],
        [x-hw*.76,b+2],[x-hw*.6,b-1],[x-hw,b],[x-hw*.66,b-4],[x-hw*.71,b-4]];
      poly(c,pts,colors[0]);
      if(colors[1]) {
        poly(c,[[x,top],[x+1,top+(b-top)*.44],[x-hw*.35,b-1],[x-hw*.25,b-3],[x-hw*.95,b]],colors[1]);
        if(h>38) {
          rect(c,x-hw*.5,b-2,Math.max(1,hw*rng()*.42),1,colors[2]||colors[1]);
          poly(c,[[x-hw*.39,b-6],[x-hw*.49,b-3],[x-hw*.9,b-1],[x-hw*.65,b-3]],colors[2]||colors[1]);
          poly(c,[[x+1,b-9],[x+hw*.20,b-5],[x+hw*.48,b-3],[x+hw*.23,b-3]],colors[1]);
        }
      }
    }
  }
  function castle(c,x,base,s=1,theme=0) {
    c.save();c.translate(Math.floor(x),Math.floor(base));c.scale(s,s);
    const wall=theme===1?"#536469":"#5a4769", light=theme===1?"#808b7c":"#94778b";
    const shadow="#38344f", roof="#38324f",roofLight="#69526e";
    function tower(tx,b,w,h,spire,seed) {
      rect(c,tx,b-h,w,h,wall);rect(c,tx,b-h,3,h,light);rect(c,tx+w-4,b-h,4,h,shadow);
      rect(c,tx-1,b-h,w+2,3,shadow);rect(c,tx-1,b-h,w+2,1,light);
      poly(c,[[tx-3,b-h],[tx+w/2,b-h-spire],[tx+w+3,b-h]],roof);
      poly(c,[[tx-3,b-h],[tx+w/2,b-h-spire],[tx+w/2-1,b-h]],roofLight);
      for(let j=5;j<spire-3;j+=4)rect(c,tx+w/2-(w+5)*j/(2*spire),b-h-spire+j,Math.max(1,w*j/(3*spire)),1,light);
      rect(c,tx+w/2,b-h-spire-6,1,7,shadow);
      poly(c,[[tx+w/2+1,b-h-spire-6],[tx+w/2+9,b-h-spire-5],[tx+w/2+5,b-h-spire-2],[tx+w/2+1,b-h-spire-2]],"#c48a82");
      const rng=random(seed);
      for(let k=0;k<h*.45;k++) rect(c,tx+2+rng()*(w-5),b-h+4+rng()*(h-5),2+rng()*2,1,k%3?wall:light);
      for(let row=0;row<Math.floor(h/15);row++) {
        const wy=b-h+7+row*15;
        rect(c,tx+w*.45-1,wy,4,6,shadow);rect(c,tx+w*.45,wy,2,5,"#e8aa68");
        rect(c,tx+w*.45,wy+1,1,3,"#ffda82");
      }
    }
    tower(-20,-4,11,42,16,14);tower(11,-2,12,49,19,24);
    rect(c,-17,-36,36,36,wall);rect(c,-17,-37,36,3,light);
    for(let j=-17;j<19;j+=6)rect(c,j,-40,3,4,light);
    tower(-8,-10,15,57,23,47);
    tower(-28,0,11,29,14,62);tower(19,0,11,32,15,32);
    rect(c,-9,-19,21,20,wall);rect(c,-9,-22,21,3,light);
    for(let j=-9;j<12;j+=6)rect(c,j,-25,3,4,light);
    rect(c,-2,-13,8,14,shadow);rect(c,0,-15,4,3,shadow);
    rect(c,0,-11,4,11,"#e5a961");rect(c,1,-10,2,10,"#ffd785");
    c.restore();
  }
  const soilColors=[
    ["#292331","#493341","#68464c","#92604e","#b5824f","#e5a956","#ffe098"],
    ["#1f303b","#30434a","#405953","#536f59","#588661","#86b96f","#cfdf94"],
    ["#27243c","#40364f","#544366","#775a80","#856ba1","#af8ac0","#deafda"],
    ["#21374a","#344958","#496377","#60829a","#78a5b2","#a4d4d8","#e1fbf5"],
    ["#322837","#51404a","#714948","#8d6156","#ac795c","#d09b66","#f4d696"]
  ];
  function turf(c,x,y,w,h,theme,seed,deep=true) {
    const rng=random(seed),col=soilColors[theme], height=i=>y+Math.floor(Math.sin(i*.056+seed)*1.35);
    rect(c,x,y+2,w,h,col[0]);
    for(let i=0;i<w;i+=5) {
      const top=height(i), d=3+Math.floor(rng()*4);
      rect(c,x+i,top,Math.min(5,w-i),Math.min(h,5+d),col[3]);
      rect(c,x+i,top,Math.min(5,w-i),d,col[4]);
      if(deep && rng()>.44) {
        const r=4+rng()*9,limit=Math.min(x+i+r,x+w);
        poly(c,[[x+i,top+6],[limit,top+6],[limit-2,top+12+rng()*12],[x+i+1,top+17+rng()*15]],col[1]);
        rect(c,x+i,top+8,2,6+rng()*10,col[2]);
      }
      if(deep && rng()>.35) {const yy=top+15+rng()*Math.max(3,h-16);rect(c,x+i,yy,2+rng()*5,2,col[1]);}
    }
    for(let i=0;i<w;i+=2) {
      const top=height(i);
      rect(c,x+i,top,Math.min(2,w-i),1+rng()*2,col[5]);
      if(rng()>.40)rect(c,x+i,top-1,1+rng()*2,1,col[6]);
      if(rng()>.72) {
        const gh=1+Math.floor(rng()*4);
        rect(c,x+i,top-gh,1,gh,col[5]);rect(c,x+i-1,top-gh-1,1,1,col[6]);
      }
    }
  }
  function grass(c,x,y,seed,theme=0) {
    const rng=random(seed), colors=soilColors[theme];
    for(let i=0;i<8;i++) {
      const end=x+(rng()-.5)*12, hh=2+rng()*6;
      poly(c,[[x-1,y],[end,y-hh],[x+2,y]],colors[3+i%3]);
    }
  }
  function mushroom(c,x,y,s=1) {
    rect(c,x,y-3*s,2*s,3*s,"#d5ab89");rect(c,x-2*s,y-5*s,6*s,2*s,"#bd7072");
    rect(c,x-s,y-6*s,4*s,s,"#d69a85");rect(c,x-s,y-5*s,s,s,"#ffe0ad");
  }
  function sign(c,x,y) {
    rect(c,x,y-17,3,17,"#5b3a3c");rect(c,x,y-16,1,16,"#bd8460");
    poly(c,[[x-7,y-18],[x+7,y-18],[x+11,y-15],[x+7,y-12],[x-7,y-12]],"#52343b");
    rect(c,x-6,y-17,13,3,"#bf875b");rect(c,x-4,y-16,7,1,"#e7b673");
  }
  function hero() {
    const canvas=document.createElement("canvas");canvas.width=640;canvas.height=228;
    const c=canvas.getContext("2d"),rng=random(74);
    sky(c,640,209,["#25233e","#4a365f","#95637f","#d49392","#f1bb8c"]);
    stars(c,640,119,132,158);
    // Very faint peach bands behind the moon are painted without soft vector edges.
    c.globalAlpha=.026;for(const radius of [49,43,37,32,28])disk(c,429,50,radius,"#ffd39a");c.globalAlpha=1;
    moon(c,429,50,24,["#edac83","#ffdda3","#f2c38f"]);
    [[4,47,44],[101,28,42],[165,69,85],[281,46,48],[351,74,96],[441,64,64],[535,31,40],[566,80,78]].forEach(([x,y,w],i)=>{
      cloud(c,x,y,w,i%2?"#73546e":"#795670",72+i);
      cloud(c,x+w*.25,y+4,w*.8,"#654d6a",10+i);
    });
    mountains(c,640,147,[[21,86,170],[130,94,169],[246,87,175],[326,76,141],[393,95,147],[492,86,145],[596,72,144]],"#916b8b","#b3899b","#7c607f",31);
    mountains(c,640,165,[[-4,105,156],[83,111,145],[185,109,128],[283,104,159],[371,97,133],[467,117,153],[575,91,161],[668,96,135]],"#6b5679","#90718b","#574b6b",42);
    for(let layer=0;layer<2;layer++) {
      const base=168+layer*14;
      for(let x=-4;x<651;x+=4+Math.floor(rng()*5)) {
        const h=9+rng()*13+Math.sin(x*.023+layer)*8;
        pine(c,x,base,h,[layer?"#51465e":"#64536c"],x);
      }
      rect(c,0,base,640,25,layer?"#51465e":"#64536c");
    }
    rect(c,275,177,178,51,"#67556f");
    poly(c,[[343,163],[386,163],[375,166],[360,169],[362,171],[379,173],[381,176],[367,180],
      [355,183],[354,185],[363,188],[380,190],[389,194],[384,200],[368,205],[365,208],[381,211],[405,215],[417,222],[415,228],
      [314,228],[326,220],[350,213],[354,210],[351,208],[337,205],[336,201],[345,197],[361,194],[359,192],[345,190],
      [342,186],[346,182],[366,175],[364,174],[350,172],[349,170],[367,164]],"#ae8699");
    for(let i=0;i<23;i++)rect(c,350+rng()*28,176+rng()*51,3+rng()*9,1,i%3?"#ba91a0":"#d6a5a6");
    for(let i=0;i<18;i++)pine(c,317+rng()*29,185+rng()*20,5+rng()*8,["#5c4e69"],i);
    // The distant keep stands above a broken, pine-covered ridge.
    poly(c,[[354,184],[369,173],[389,166],[405,152],[434,149],[450,141],[475,135],[501,127],[545,130],[585,122],[640,119],[640,228],[400,228]],"#44394e");
    for(let i=0;i<42;i++) {
      const x=397+rng()*235,y=180-(x-397)*.15+rng()*10;
      poly(c,[[x,y],[x+6,y-12],[x+12,y-15],[x+8,y+8],[x+2,y+27]],i%3?"#524158":"#624c62");
    }
    castle(c,503,137,1);
    // A small stone bridge in the valley leads toward the distant keep.
    for(let j=0;j<4;j++){
      const bx=351+j*9;
      rect(c,bx,171,2,10,"#66536b");rect(c,bx+2,171,6,2,"#81677c");
      rect(c,bx+2,173,1,2,"#66536b");rect(c,bx+7,173,1,2,"#66536b");
    }
    rect(c,349,170,39,2,"#9c7b89");
    for(let i=0;i<28;i++) {
      const x=428+i*8+rng()*4,base=160-Math.sin(i/20)*18;
      if(x>470&&x<538)continue;
      pine(c,x,base,17+rng()*20,["#443c52","#58495d"],i);
    }
    poly(c,[[0,161],[45,160],[99,170],[143,171],[173,177],[202,179],[239,190],[271,198],[0,228]],"#40374d");
    for(let i=0;i<29;i++) {
      const x=i*8+rng()*5,y=159+x*.14;
      pine(c,x,y,14+rng()*27,["#43394e","#554458"],i+36);
    }
    const near=["#282735","#3d3442","#5a4553"];
    for(let i=0;i<15;i++) {
      const x=411+i*18+rng()*6, y=178-Math.sin(i*.65)*5;
      pine(c,x,y,21+rng()*41,["#363142","#483b4d","#614d5b"],i+70);
    }
    pine(c,632,161,143,near,38);pine(c,609,158,86,near,48);
    pine(c,567,159,67,["#333040","#453b4c","#574554"],56);
    const slabs=[[0,190,81],[81,192,82],[163,195,100],[263,193,68],[331,196,11],
      [393,187,24],[417,183,48],[465,179,45],[510,173,46],[556,166,84]];
    for(const [x,y,w] of slabs) turf(c,x,y,w,228-y,0,27+x);
    for(let i=0;i<53;i++){
      const seg=slabs[Math.floor(rng()*slabs.length)],x=seg[0]+rng()*seg[2];
      grass(c,x,seg[1],i);if(i%8===0)mushroom(c,Math.floor(x),seg[1]-1,1);
    }
    pine(c,-5,193,81,near,3);
    sign(c,239,195);
    c.globalAlpha=.06;disk(c,313,183,15,"#ffe8a3");disk(c,313,183,10,"#ffe8a3");c.globalAlpha=1;
    Sumward.art.keeper(c,294,194,2,1);
    mushroom(c,317,194);mushroom(c,322,194);
    return canvas;
  }
  const themes=[
    {sky:["#766180","#cd9091","#f5c894"],mount:"#9c7681",lit:"#c09996",shadow:"#896a78",far:"#816774",pine:["#594b5b","#736071"],near:["#423c4c","#564655"]},
    {sky:["#284553","#59817c","#c3bd91"],mount:"#617f7d",lit:"#769895",shadow:"#546c70",far:"#4f6967",pine:["#355653","#466c64"],near:["#263e40","#375652"]},
    {sky:["#30304d","#665780","#b28caa"],mount:"#716387",lit:"#8f7a9d",shadow:"#5e5676",far:"#5a4e70",pine:["#443d5c","#544a68"],near:["#353149","#473c59"]},
    {sky:["#344c6a","#78a9bd","#d8e5dd"],mount:"#789eac",lit:"#d5edf0",shadow:"#5c8197",far:"#527784",pine:["#385966","#608695"],near:["#263f53","#496779"]},
    {sky:["#453143","#ae675a","#f2cb8d"],mount:"#a17b72",lit:"#ddb391",shadow:"#816069",far:"#815d58",pine:["#533e49","#775758"],near:["#403040","#644944"]}
  ];
  function amberTree(c,x,y,size,seed) {
    const rng=random(seed);
    rect(c,x-2,y-size*.65,4,size*.65,"#614650");rect(c,x-2,y-size*.65,1,size*.65,"#ba8663");
    poly(c,[[x,y-4],[x-9,y-size*.64],[x-5,y-size*.58],[x,y-10],[x+7,y-size*.7],[x+9,y-size*.69],[x+3,y-5]],"#79525a");
    for(const [a,b,r] of [[-.24,-.59,.25],[.21,-.70,.26],[-.05,-.83,.3]]) {
      const xx=Math.round(x+a*size),yy=Math.round(y+b*size),rr=Math.max(2,Math.round(r*size));
      disk(c,xx,yy,rr,"#91614d");disk(c,xx-1,yy-2,Math.max(1,rr-1),"#c28a54");
      for(let n=0;n<rr*2;n++){const dy=(rng()-.73)*rr,dx=(rng()-.65)*rr;
        rect(c,xx+dx,yy+dy,1+rng()*3,1+rng()*2,n%3?"#e7b269":"#f5ca7c");}
    }
  }
  function meadow(c,w,h,rng) {
    const layers=[["#c99d86",.57,4],["#aa8979",.68,6],["#8e7663",.77,4]];
    layers.forEach(([color,y,amp],i)=>{
      for(let x=0;x<w;x++) {
        const top=h*y+Math.sin(x/(w*.13)+i*1.8)*amp+Math.sin(x/(w*.087)+i)*amp*.3;
        rect(c,x,top,1,h-top,color);
      }
    });
    for(let i=0;i<33;i++) {
      const x=rng()*w;
      amberTree(c,x,h*.77+Math.sin(x/(w*.13)+3.6)*4,3+rng()*5,i);
    }
  }
  function landscape(index,w,h,thumbnail=false) {
    const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
    const c=canvas.getContext("2d"),t=themes[index],rng=random(173+index);
    sky(c,w,h,thumbnail && index===0?["#a97780","#dfa38c","#f8d199"]:t.sky);
    stars(c,w,h*.57,71,Math.floor(w/6));
    const mX=w*(thumbnail?0.69:0.73),my=h*(thumbnail?.32:.26),mr=Math.round(h*(thumbnail?.16:.095));
    moon(c,Math.round(mX),Math.round(my),mr,index===0?["#edb67d","#ffe2a6","#f7cf96"]:
      index===1?["#a6bfa4","#d4dcb7","#c5d2b0"]:["#c2accb","#ffe3c2","#e3c4bb"]);
    for(let i=0;i<6;i++)cloud(c,rng()*w,h*(.12+rng()*.31),w*(.05+rng()*.09),[t.lit,t.mount][i%2],i+1);
    const base=h*.83,peaks=[];
    for(let x=-w*.05;x<w*1.25;x+=w*.17)peaks.push([x,h*(.37+rng()*.21),w*(.28+rng()*.11)]);
    mountains(c,w,base,peaks,t.mount,t.lit,t.shadow,263+index);
    const low=h*.85;
    for(let x=-4;x<w+10;x+=thumbnail?4:7)pine(c,x,low+Math.sin(x*.018)*h*.06,h*(.09+rng()*.13),[t.far],x);
    rect(c,0,low+h*.05,w,h*.2,t.far);
    if(index===2) castle(c,w*(thumbnail?.66:.72),h*.82,thumbnail?.44:.84);
    if(index===3){
      // A stone viaduct crosses the valley behind the playable trail.
      const deck=h*.60, span=Math.max(16,Math.round(w/9));
      rect(c,0,deck,w,h*.035,t.shadow);
      for(let x=0;x<w;x+=span){
        rect(c,x,deck,span*.18,h*.35,t.shadow);
        poly(c,[[x,deck],[x+span*.45,deck],[x+span*.18,deck+h*.10]],t.shadow);
        poly(c,[[x+span*.58,deck],[x+span,deck],[x+span,deck+h*.12]],t.shadow);
      }
      rect(c,0,deck-1,w,2,t.lit);
    }
    if(index===4){
      const x=Math.round(w*.64), y=Math.round(h*.48), radius=Math.max(5,Math.round(h*.09));
      rect(c,x-radius-2,y-radius,radius*2+5,h*.5,t.shadow);
      poly(c,[[x-radius-6,y-radius],[x,y-radius*2.5],[x+radius+6,y-radius]],t.pine[0]);
      disk(c,x,y,radius,t.lit);disk(c,x,y,radius-2,t.near[0]);
      rect(c,x,y-radius*.65,1,radius*.65,t.lit);rect(c,x,y,radius*.5,1,t.lit);
    }
    for(let i=0;i<(thumbnail?32:72);i++) {
      const x=rng()*w,b=h*(.91+.035*Math.sin(x*.04));
      const edge=Math.abs(x/w-.5)*2;
      const size=h*(.11+edge*edge*.38+rng()*.13);
      if(index===2 && x>w*.60 && x<w*.76)continue;
      pine(c,x,b,size,t.pine,i+81);
    }
    if(!thumbnail && index===0) {
      for(const [x,y,size] of [[.08,.81,.24],[.16,.84,.13],[.58,.82,.17],[.85,.84,.23],[.96,.83,.16]]) {
        amberTree(c,w*x,h*y,h*size,Math.floor(x*300));
      }
    }
    if(thumbnail) {
      if(index===0)meadow(c,w,h,rng);
      const land=[[0,h*.86,w*.27],[w*.27,h*.91,w*.25],[w*.52,h*.94,w*.18],[w*.7,h*.87,w*.31]];
      for(const [x,y,width]of land)turf(c,Math.floor(x),Math.floor(y),Math.ceil(width),h-y+1,index,Math.floor(x));
      if(index===0){
        amberTree(c,w*.20,h*.88,30,834);amberTree(c,w*.91,h*.87,22,34);
        for(let x=94;x<161;x+=9){rect(c,x,h*.87,2,5,"#775357");rect(c,x,h*.89,10,1,"#cf9d74");}
        mushroom(c,w*.34,h*.9);
      }
      if(index===1){
        pine(c,w*.1,h*.9,h*.83,t.near,38);pine(c,w*.85,h*.92,h*.72,t.near,43);
        for(let i=0;i<22;i++){const x=35+rng()*(w-70),y=h*(.48+rng()*.4);rect(c,x,y,1,1,"#d0d989");}
        for(let j=0;j<4;j++){const x=112+j*9,y=h*.91;rect(c,x,y-4,1,4,"#b8c9a0");rect(c,x-2,y-5,5,2,"#a9c684");}
      }
      if(index===2){pine(c,w*.92,h*.91,h*.69,t.near,41);}
    }
    return canvas;
  }
  return {hero,landscape,turf,grass,sign,mushroom,rect,poly,stars};
})();
