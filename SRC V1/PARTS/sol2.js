/* sol2.js: Theme Studio, Buddy Studio, the dark mode wave and the island. */
let clTab = "outfit";
const swHTML = (id, t, s, on) => `<label class="switch-row" for="${id}"><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ""}</span><input class="switch" type="checkbox" id="${id}" ${on ? "checked" : ""}></label>`;
function renderThemeStudio() {
  bar(`<button type="button" class="iconbtn" id="ab-back" aria-label="Back">${ico(IC.back)}</button><div class="ab-txt"><h1 class="ab-title sm">Theme Studio</h1></div>`, moonBtn());
  const cur = themeObj(settings.accent), dk = isDark(), idx = THEMES_16.findIndex(t => t.id === cur.id) + 1;
  const dkLbl = "Soft Dark";
  const grid = THEMES_16.map(t => `<button type="button" class="st88-th-tile${t.id === cur.id ? " on" : ""}" data-ts="${t.id}" aria-pressed="${t.id === cur.id}">${themeTriHTML(t.id)}<span class="st88-th-meta"><b>${esc(t.name)}</b><small>${esc(t.desc)}</small></span></button>`).join("");
  $("#view").innerHTML = `<div class="st88-wrap nar usp-88">
    <div class="usp-l">
      <section class="st88-hero">
        <div class="st88-stage wide" id="ts-stage" aria-label="Theme live preview">
          <div class="st88-mini">
            <div class="st88-mini-top"><b>Drops per minute</b><span>31 gtt/min</span></div>
            <div class="st88-mini-bar"><i></i><i></i></div>
            <div class="st88-mini-btns"><span class="st88-mini-b">Steps</span><span class="st88-mini-b pop">HOLD</span></div>
          </div>
        </div>
        <h2 class="st88-hero-t">${esc(cur.name)} · ${dk ? dkLbl : "Light"}</h2>
        <p class="st88-hero-s">${esc(cur.desc)}</p>
      </section>
      <section class="st88-sec">
        <div class="st88-row-hd"><b>Appearance</b><span>${dk ? dkLbl : "Light"}</span></div>
        <div class="st88-pills">
          <button type="button" class="st88-pill${!dk ? " on" : ""}" data-tsm="light"><i></i>Light</button>
          <button type="button" class="st88-pill${dk ? " on" : ""}" data-tsm="dark"><i></i>${dkLbl}</button>
        </div>
      </section>
    </div>
    <div class="usp-r">
      <section class="st88-sec">
        <div class="st88-row-hd"><b>Color Palette</b><span>${esc(cur.name)} · ${idx} / ${THEMES_16.length}</span></div>
        <div class="st88-grid2" id="ts-grid">${grid}</div>
      </section>
    </div>
  </div>`;
}

const CL_TABS = [["Outfit", "outfit"], ["Hat & hair", "hat"], ["Glasses", "glasses"], ["Mask", "mask"], ["Animation", "move"]];
const CL_CROP = { hat: "3 0 21 16", glasses: "8 6 13 9", mask: "5 4 17 13" };
const CL_AN = [["own", "Doctor"], ["duck", "Duck"], ["goat", "Goat"], ["cat", "Cat"]];
const clFirst = a => { const s = PB.dK.skin.find(x => x[4] && x[4].animal === a); return s ? s[0] : PB.dT.skin; };
function clThumb(t, id) {
  if (t === "animal" && id === "own") return `<span class="st88-ic">${duckSVG(settings.buddy.v, "cts")}</span>`;
  const c = Object.assign({}, settings.buddy); if (t === "animal") c.skin = clFirst(id); else c[t] = id;
  return `<span class="st88-ic">${PB.dV("cts", false, c, CL_CROP[t] || null, false)}</span>`;
}
function renderBuddyStudio() {
  bar(`<button type="button" class="iconbtn" id="ab-back" aria-label="Back">${ico(IC.back)}</button><div class="ab-txt"><h1 class="ab-title sm">Buddy Studio</h1></div>`, moonBtn());
  const b = settings.buddy, an = b.own ? "own" : PB.de(b), l = PB.dK[clTab] || PB.dK.outfit;
  $("#view").innerHTML = `<div class="st88-wrap nar usp-88">
    <div class="usp-l">
      <section class="st88-hero"><button type="button" class="st88-stage" id="cl-stage" aria-label="Your buddy">${petSVG("closet-svg")}</button><h2 class="st88-hero-t">Your buddy</h2></section>
      ${b.own ? "" : `<button type="button" class="st88-surprise" id="cl-rand">${ico(IC.mix, 16)}<span>Surprise me</span></button>`}
    </div>
    <div class="usp-r">
      <section class="st88-sec"><div class="st88-row-hd"><b>Animal</b><span>${esc((CL_AN.find(x => x[0] === an) || ["", "Duck"])[1])}</span></div>
        <div class="st88-animals">${CL_AN.map(([id, nm]) => `<button type="button" class="st88-tile${id === an ? " on" : ""}" data-ban="${id}" aria-pressed="${id === an}">${clThumb("animal", id)}<span>${esc(nm)}</span></button>`).join("")}</div>
      </section>
      <section class="st88-sec">${b.own ? `<div class="st88-row-hd"><b>Look</b><span>${DUCKS.length} drawings</span></div><div class="st88-grid4 sv-g3">${DUCKS.map((d, i) => `<button type="button" class="st88-tile${i === b.v ? " on" : ""}" data-dkv="${i}" aria-pressed="${i === b.v}"><span class="st88-ic">${duckSVG(i, "cts")}</span><span>${esc(d[0])}</span></button>`).join("")}</div>`
      : `<div class="st88-row-hd"><b>${esc((CL_TABS.find(x => x[1] === clTab) || ["Outfit"])[0])}</b><span>${l.length} choices</span></div>
        <div class="st88-pills">${CL_TABS.map(([lbl, k]) => `<button type="button" class="st88-pill${k === clTab ? " on" : ""}" data-bct="${k}"><i></i>${esc(lbl)}</button>`).join("")}</div>
        <div class="st88-grid4">${l.map(o => `<button type="button" class="st88-tile${o[0] === b[clTab] ? " on" : ""}" data-bid="${esc(o[0])}" aria-pressed="${o[0] === b[clTab]}">${clThumb(clTab, o[0])}<span>${esc(o[1])}</span></button>`).join("")}</div>`}</section>
    </div>
  </div>`;
}

/* the dark mode water wave, copied from PatoCOPAR app1.js */
const WAVE = (() => {
const L = (a, b) => b, syncAndroidBars = syncNativeBars;
let themeVT=null,themeWaveRaf=0,themeWaveCv=null,themeWaveHold=null,themeWaveClip=null;
const WW_TRIG=new Map();
const WW_DUR={slow:1750,normal:920,fast:540,off:0};
function wwIsLowEnd(){
  try{
    const mem=Number(navigator.deviceMemory)||0,cpu=Number(navigator.hardwareConcurrency)||0;
    const sd=!!(navigator.connection&&navigator.connection.saveData);
    return sd||(mem>0&&mem<=3)||(cpu>0&&cpu<=4);
  }catch(e){return false}
}
function wwGetTrig(pts){
  let t=WW_TRIG.get(pts);
  if(!t){
    const ca=new Float32Array(pts),sa=new Float32Array(pts),ang=new Float32Array(pts);
    for(let i=0;i<pts;i++){const a=(i/pts)*Math.PI*2;ang[i]=a;ca[i]=Math.cos(a);sa[i]=Math.sin(a)}
    t={ca,sa,ang,xs:new Float32Array(pts),ys:new Float32Array(pts),ixs:new Float32Array(pts),iys:new Float32Array(pts),rxs:new Float32Array(pts),rys:new Float32Array(pts)};
    WW_TRIG.set(pts,t);
  }
  return t;
}
const wwEase=p=>{const t=p<0?0:p>1?1:p;return 0.5-0.5*Math.cos(Math.PI*Math.pow(t,0.88))};
function wwRad(baseR,a,amp,f1,f2,ph1,ph2){
  if(baseR<=0)return 0;
  return Math.max(0,baseR+amp*(0.56*Math.sin(f1*a+ph1)+0.28*Math.sin(f2*a-ph2)+0.16*Math.cos((f1-3)*a+ph1*0.65)));
}
function wwSpline(ctx,xs,ys,pts,low,open){
  if(!open)ctx.beginPath();
  if(low){
    ctx.moveTo(xs[0],ys[0]);
    for(let i=1;i<pts;i++)ctx.lineTo(xs[i],ys[i]);
  }else{
    ctx.moveTo((xs[pts-1]+xs[0])*0.5,(ys[pts-1]+ys[0])*0.5);
    for(let i=0;i<pts;i++){const ni=(i+1)%pts;ctx.quadraticCurveTo(xs[i],ys[i],(xs[i]+xs[ni])*0.5,(ys[i]+ys[ni])*0.5)}
  }
  ctx.closePath();
}
function wwBandFast(ctx,tr,cx,cy,rOut,ampOut,f1,f2,ph1,ph2,rIn,fill,stroke,sw,pts,low){
  const xs=tr.xs,ys=tr.ys;
  for(let i=0;i<pts;i++){const r=wwRad(rOut,tr.ang[i],ampOut,f1,f2,ph1,ph2);xs[i]=cx+tr.ca[i]*r;ys[i]=cy+tr.sa[i]*r}
  wwSpline(ctx,xs,ys,pts,low,false);
  if(rIn>2)wwSpline(ctx,tr.rxs,tr.rys,pts,low,true);
  ctx.fillStyle=fill;ctx.fill("evenodd");
  wwSpline(ctx,xs,ys,pts,low,false);
  ctx.strokeStyle=stroke;ctx.lineWidth=sw;ctx.stroke();
}
function wwAccentRGB(){
  const raw=getComputedStyle(document.documentElement).getPropertyValue("--accent").trim()||"#55704a";
  if(raw.startsWith("#")){
    const h=raw.length===4?raw[1]+raw[1]+raw[2]+raw[2]+raw[3]+raw[3]:raw.slice(1,7);
    return [parseInt(h.slice(0,2),16)||85,parseInt(h.slice(2,4),16)||112,parseInt(h.slice(4,6),16)||74];
  }
  const m=raw.match(/\d+/g);
  return m&&m.length>=3?[+m[0],+m[1],+m[2]]:[85,112,74];
}
function wwMix(rgb,to,k){return [Math.round(rgb[0]+(to[0]-rgb[0])*k),Math.round(rgb[1]+(to[1]-rgb[1])*k),Math.round(rgb[2]+(to[2]-rgb[2])*k)]}
function wwRgba(c,a){return "rgba("+c[0]+","+c[1]+","+c[2]+","+a+")"}
let _wwPalCache={k:"",v:null};
function wwPal(toDark){
  const k=(document.documentElement.getAttribute("data-accent")||"")+"|"+(toDark?1:0);
  if(_wwPalCache.k===k&&_wwPalCache.v)return _wwPalCache.v;
  const acc=wwAccentRGB();
  const hi=wwMix(acc,[255,253,248],toDark?0.44:0.62);
  const mid=wwMix(acc,toDark?[24,28,34]:[244,238,223],toDark?0.52:0.45);
  const deep=wwMix(acc,toDark?[18,20,23]:[251,248,240],toDark?0.72:0.56);
  const v=toDark
    ?{l1f:wwRgba(acc,.22),l1s:wwRgba(hi,.38),l2f:wwRgba(mid,.38),l2s:wwRgba(hi,.46),l3f:wwRgba(deep,.54),l3s:"rgba(232,238,244,.38)",fh:wwRgba(acc,.32),fc:"rgba(248,245,238,.82)",tr:wwRgba(hi,.36),sp:wwRgba(acc,.58)}
    :{l1f:wwRgba(hi,.30),l1s:wwRgba(acc,.30),l2f:wwRgba(mid,.34),l2s:wwRgba(acc,.40),l3f:wwRgba(deep,.46),l3s:"rgba(255,253,248,.66)",fh:wwRgba(acc,.22),fc:"rgba(255,254,250,.92)",tr:wwRgba(acc,.30),sp:wwRgba(acc,.52)};
  _wwPalCache={k,v};
  return v;
}
/* the edge of the wave at one moment: the foam is drawn along it and the new look is cut along it */
function wwEdge(cx,cy,maxR,p,low){
  const e=wwEase(p),R=e*(maxR+115),bell=Math.sin(Math.min(1,p*1.04)*Math.PI);
  const sc=Math.min(1.25,Math.max(0.75,maxR/720)),ampM=(4+13*bell)*sc,ph=p*6.4,tr=wwGetTrig(low?28:36);
  for(let i=0;i<tr.ang.length;i++){const r=wwRad(R,tr.ang[i],ampM,8,13,ph,ph*1.35);tr.ixs[i]=cx+tr.ca[i]*r;tr.iys[i]=cy+tr.sa[i]*r}
  return {R,bell,sc,ampM,ph,tr};
}
/* the whole cut worked out once and played by the browser. Changing the style rule on every frame made the page restyle itself every time */
const WW_STEPS=48;
function wwClipFrames(cx,cy,maxR,low){
  const k=[];
  for(let n=0;n<=WW_STEPS;n++){const {tr}=wwEdge(cx,cy,maxR,n/WW_STEPS,low);k.push({clipPath:"polygon("+Array.from(tr.ixs,(v,i)=>v.toFixed(1)+"px "+tr.iys[i].toFixed(1)+"px").join()+")"})}
  return k;
}
function wwDrawFrame(ctx,W,H,cx,cy,maxR,p,toDark,low){
  ctx.clearRect(0,0,W,H);
  if(p<=0.001)return;
  const {R,bell,sc,ampM,ph,tr}=wwEdge(cx,cy,maxR,p,low),amp3=(5+15*bell)*sc,amp2=(6+18*bell)*sc,amp1=(7+21*bell)*sc,pts=tr.ang.length,pal=wwPal(toDark);
  const ixs=tr.ixs,iys=tr.iys;
  for(let i=0;i<pts;i++){tr.rxs[pts-1-i]=ixs[i];tr.rys[pts-1-i]=iys[i]}
  const fo=p>0.84?Math.max(0,1-(p-0.84)/0.16):1;
  ctx.save();ctx.globalAlpha=fo;
  wwBandFast(ctx,tr,cx,cy,R+(26+64*bell)*sc,amp1,6,11,ph*0.8,ph*1.1,R,pal.l1f,pal.l1s,1.5,pts,low);
  wwBandFast(ctx,tr,cx,cy,R+(16+40*bell)*sc,amp2,7,13,-ph*1.1,ph*0.9,R,pal.l2f,pal.l2s,1.7,pts,low);
  wwBandFast(ctx,tr,cx,cy,R+(9+19*bell)*sc,amp3,9,15,ph*1.2,-ph*1.0,R,pal.l3f,pal.l3s,1.5,pts,low);
  if(R>3){wwSpline(ctx,ixs,iys,pts,low,false);ctx.strokeStyle=pal.fh;ctx.lineWidth=11;ctx.stroke();ctx.strokeStyle=pal.fc;ctx.lineWidth=2.4;ctx.stroke()}
  const rt=R-38*sc;
  if(rt>10){
    const tpts=low?24:32,ttr=wwGetTrig(tpts),tx=ttr.xs,ty=ttr.ys;
    for(let i=0;i<tpts;i++){const r=wwRad(rt,ttr.ang[i],ampM*0.52,6,10,-ph*0.7,ph*0.8);tx[i]=cx+ttr.ca[i]*r;ty[i]=cy+ttr.sa[i]*r}
    ctx.globalAlpha=fo*Math.max(0,0.88-p*0.55);
    wwSpline(ctx,tx,ty,tpts,low,false);ctx.strokeStyle=pal.tr;ctx.lineWidth=1.8;ctx.stroke();
  }
  if(p<0.34){const sp=p/0.34;ctx.globalAlpha=(1-sp)*0.82;ctx.beginPath();ctx.arc(cx,cy,16+sp*46,0,Math.PI*2);ctx.strokeStyle=pal.sp;ctx.lineWidth=2.4*(1-sp*0.45);ctx.stroke()}
  ctx.restore();
}
function wwCleanup(){
  if(themeWaveRaf){cancelAnimationFrame(themeWaveRaf);themeWaveRaf=0}
  if(themeWaveHold){try{themeWaveHold.cancel()}catch(e){}themeWaveHold=null}
  if(themeWaveClip){themeWaveClip.cancel();themeWaveClip=null}
  if(themeWaveCv){themeWaveCv.remove();themeWaveCv=null}
  window.__pwWavePause=false;
  document.documentElement.classList.remove("vt-run");
}
function syncThemeBtnInPlace(){
  const b=$("#theme-btn");if(!b)return;
  const d=isDark();
  b.innerHTML=ico(d?IC.sun:IC.moon);
  b.setAttribute("aria-label",L("Usba ang kolor","Switch to "+(d?"light":"dark")+" mode"));
  b.classList.remove("th-spin");void b.offsetWidth;b.classList.add("th-spin");
}
function runThemeRipple(applyFast,ev,afterDone){
  const R=document.documentElement;
  const spd=settings.waveSpeed||"slow";
  const dur=WW_DUR[spd]!=null?WW_DUR[spd]:1750;
  if(!animOn()||reduced()||dur<=0){
    R.classList.add("theme-fade");applyFast();syncAndroidBars();if(afterDone)afterDone();
    clearTimeout(setTheme.t);setTheme.t=setTimeout(()=>R.classList.remove("theme-fade"),240);
    return;
  }
  wwCleanup();
  let x=window.innerWidth-76,y=34;
  const btn=(ev&&ev.target&&ev.target.closest&&ev.target.closest("#theme-btn"))||$("#theme-btn");
  if(btn){const rc=btn.getBoundingClientRect();x=Math.round(rc.left+rc.width/2);y=Math.round(rc.top+rc.height/2)}
  else if(ev&&Number.isFinite(ev.clientX)){x=Math.round(ev.clientX);y=Math.round(ev.clientY)}
  const W=window.innerWidth,H=window.innerHeight;
  const maxR=Math.ceil(Math.hypot(Math.max(x,W-x),Math.max(y,H-y)));
  const low=wwIsLowEnd(),toDark=isDark();
  const dpr=1; /* 8.8.4 120Hz lock: 1x full-screen foam canvas cuts GPU fill-rate 4x with identical smooth wave crest */
  let cachedCream=toDark?"#111512":"#f7f5ef";

  const makeCv=()=>{document.querySelectorAll(".ww-canvas").forEach(e=>e.remove());
    const cv=document.createElement("canvas");
    cv.className="ww-canvas";cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    document.body.appendChild(cv);themeWaveCv=cv;
    const ctx=cv.getContext("2d");if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);
    return ctx;
  };

  if(document.startViewTransition){
    try{
      window.__pwWavePause=true;
      let ctx=null;
      const t=document.startViewTransition(()=>{
        R.classList.add("vt-run");
        ctx=makeCv();
        applyFast();
        _wwPalCache={k:"",v:null};
        wwPal(toDark);
        cachedCream=getComputedStyle(document.documentElement).getPropertyValue("--cream").trim()||cachedCream;
      });
      themeVT=t;
      const finishAll=()=>{
        if(themeVT!==t)return;
        themeVT=null;
        wwCleanup();syncAndroidBars();if(afterDone)afterDone();
      };
      t.ready.then(()=>{
        try{themeWaveHold=R.animate([{opacity:1},{opacity:1}],{duration:dur+80,easing:"linear",pseudoElement:"::view-transition-old(root)"})}catch(e){}
        themeWaveClip=R.animate(wwClipFrames(x,y,maxR,low),{duration:dur,fill:"both",pseudoElement:"::view-transition-new(root)"});
        const clip=themeWaveClip;
        let barsSynced=false;
        const tick=()=>{
          const p=Math.min(1,(clip.currentTime||0)/dur); /* the foam and the cut share one clock */
          if(!barsSynced&&p>=0.04){
            barsSynced=true;
            try{window.PatoAndroid&&typeof PatoAndroid.setBarIcons==="function"&&PatoAndroid.setBarIcons(!toDark)}catch(e){}
            const tc=document.querySelector('meta[name="theme-color"]');
            if(tc)tc.content=cachedCream;
          }
          if(ctx)wwDrawFrame(ctx,W,H,x,y,maxR,p,toDark,low);
          if(p<1)themeWaveRaf=requestAnimationFrame(tick);
          else{themeWaveRaf=0;finishAll()}
        };
        themeWaveRaf=requestAnimationFrame(tick);
      }).catch(()=>{applyFast();finishAll()});
      t.finished.then(finishAll,finishAll);
      setTimeout(finishAll,dur+500);
      return;
    }catch(e){wwCleanup()}
  }

  /* Fallback for browsers without View Transitions */
  applyFast();
  const ctx=makeCv(),t0=performance.now();
  const tick=now=>{
    const p=Math.min(1,(now-t0)/dur);
    if(ctx)wwDrawFrame(ctx,W,H,x,y,maxR,p,toDark,low);
    if(p<1)themeWaveRaf=requestAnimationFrame(tick);
    else{wwCleanup();syncAndroidBars();if(afterDone)afterDone()}
  };
  themeWaveRaf=requestAnimationFrame(tick);
}
function setTheme(v, ev) { settings.theme = v; saveSet(); runThemeRipple(() => { applyLook(); syncThemeBtnInPlace(); }, ev, () => { if (tab === "themestudio" || tab === "profile") showScreen(); }); }
return { setTheme };
})();

/* the island, the way it moves on an iPhone: one small black capsule that springs into the message. A tap opens it, a pull follows the finger, a push up closes it */
let islT=0,islKey="",islCnt=0,islUndoFn=null,islGo=null,islPrio=0,islQ=[],islCur=null,isl=null;
window.addEventListener("online",()=>{islQ=islQ.filter(x=>!/no internet|walay internet|offline/i.test(String(x[0])))}); /* stale once the signal is back */
const islNext=()=>{if(islQ.length&&!document.body.classList.contains("island-active")){const [t,o]=islQ.shift();islandPush(t,o)}};
/* a spring with a time (seconds to get there) and a bounce (1 = none). It can be changed in the middle of a move */
const ISL_CAP={w:92,h:32,x:0,y:0,s:1,o:1},ISL_DI={w:118,h:33,x:0,y:0,s:1,o:1}, /* ISL_DI is the black pill of the iPhone itself: ours starts and ends behind it, and no word may be under it */ISL_IN=[.46,.7],ISL_OUT=[.36,.92];
function islTo(to,sp){
  if(!isl)return;Object.assign(isl.to,to);isl.sp=sp||ISL_IN;
  if(!animOn()){Object.assign(isl.at,isl.to);islDraw();islRest();return}
  if(!isl.raf){isl.t=performance.now();isl.raf=requestAnimationFrame(islTick)}
}
function islStep(dt){
  const [r,z]=isl.sp,k=(6.2832/r)**2,c=12.5664*z/r;let still=true;
  for(const p in isl.to){for(let n=0;n<4;n++){const a=k*(isl.to[p]-isl.at[p])-c*isl.v[p];isl.v[p]+=a*dt/4;isl.at[p]+=isl.v[p]*dt/4}const e=p==="s"||p==="o"?.002:.2;if(Math.abs(isl.to[p]-isl.at[p])>e||Math.abs(isl.v[p])>e*10)still=false}
  if(still){Object.assign(isl.at,isl.to);for(const p in isl.v)isl.v[p]=0}
  islDraw();return still;
}
function islTick(now){
  if(!isl)return;const dt=Math.min(.032,(now-isl.t)/1000)*rate;isl.t=now;isl.raf=0;
  if(islStep(dt)){islRest();return}isl.raf=requestAnimationFrame(islTick);
}
function islDraw(){const a=isl.at,w=Math.max(8,a.w),h=Math.max(8,a.h),R=isl.di?44:30;isl.e.style.cssText=`width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;border-radius:${Math.min(h/2,R).toFixed(1)}px;opacity:${Math.max(0,Math.min(1,a.o)).toFixed(2)};transform:translate3d(calc(-50% + ${a.x.toFixed(1)}px),${a.y.toFixed(1)}px,0) scale(${Math.max(.1,a.s).toFixed(3)})`}
function islRest(){if(isl&&isl.bye){isl.e.remove();isl=null;setTimeout(islNext,120)}}
/* the size of each look is measured once, so the words never move while the shape does */
const islShow=m=>{isl.m=m;isl.e.dataset.m=m;const on=m==="x";isl.e.setAttribute("aria-expanded",String(on));isl.e.querySelector(".i8-c").inert=on;isl.e.querySelector(".i8-x").inert=!on;islTo(Object.assign({x:0,y:0,s:1,o:1},m==="x"?isl.big:isl.small))};
const islWait=ms=>{clearTimeout(islT);islT=setTimeout(()=>islandHide(),ms)};
function islandHide(dir){
  islGo=null;islPrio=0;clearTimeout(islT);islT=0;islKey="";islCnt=0;islUndoFn=null;document.body.classList.remove("island-active");
  if(!isl||isl.bye)return;isl.bye=1;isl.e.dataset.m="";isl.e.inert=true;const s=dir==="l"?-1:dir==="r"?1:0;
  islTo(isl.di?ISL_DI:s?{x:s*innerWidth*.7,s:.8,o:0}:Object.assign({},ISL_CAP,{y:-46,s:.5,o:0}),ISL_OUT);
}
function wireIsland(e){
  let x0=0,y0=0,dx=0,dy=0,t0=0,on=false;const soft=(d,m)=>m*(1-1/(Math.abs(d)*.55/m+1))*Math.sign(d);
  e.addEventListener("pointerdown",v=>{if(!isl||isl.bye||v.target.closest("button"))return;on=true;x0=v.clientX;y0=v.clientY;dx=dy=0;t0=v.timeStamp;clearTimeout(islT);try{e.setPointerCapture(v.pointerId)}catch(_){}islTo({s:1.04},[.25,.8])});
  e.addEventListener("pointermove",v=>{if(!on||!isl)return;dx=v.clientX-x0;dy=v.clientY-y0;if(Math.hypot(dx,dy)<4)return;const up=dy<0?Math.min(1,-dy/90):0,b=isl.m==="x"?isl.big:isl.small;islTo({x:soft(dx,isl.di?12:70),y:dy>0?soft(dy,isl.di?6:26):isl.di?0:dy*.5,w:b.w*(1-up*.3)-Math.min(18,Math.max(0,dy)*.1),h:b.h*(1-up*.3)+Math.min(16,Math.max(0,dy)*.16),s:1},[.14,1])});
  const end=v=>{
    if(!on||!isl)return;on=false;const ms=Math.max(1,v.timeStamp-t0),vx=dx/ms,vy=dy/ms;
    if(Math.hypot(dx,dy)<8){buzz(8);islShow(isl.m==="x"?"c":"x");if(!isl.load)islWait(isl.m==="x"?9000:2600);return}
    if(dy<-26||vy<-.35){islandHide("u");return}if(Math.abs(dx)>80||Math.abs(vx)>.6){islandHide(dx<0?"l":"r");return}
    if(dy>22&&isl.m!=="x")islShow("x");else islShow(isl.m);if(!isl.load)islWait(isl.m==="x"?9000:2600);
  };
  e.addEventListener("pointerup",end);e.addEventListener("pointercancel",end);
  e.addEventListener("keydown",v=>{if(v.target===e&&(v.key==="Enter"||v.key===" ")){v.preventDefault();islShow(isl.m==="x"?"c":"x");islWait(9000)}});
}
function islandPush(title,opts){
  if(T&&!(opts&&opts.tour))return; /* the badges and notices of the practice stay quiet */
  const h=$("#island-host");if(!h)return false;
  opts=opts||{};
  const key=String(opts.key||title),up=document.body.classList.contains("island-active"),di=HTML.dataset.hw==="di"&&layNow!=="side",m=di&&!(up&&key===islKey&&isl&&isl.m==="c")?"x":"c"; /* beside a real island there is no room for words, so it opens first and gets small after */
  const now=(/^(warn|err|bad)$/.test(opts.tone||"")||(opts.tone==="ok"&&islPrio<3&&!islGo))&&!opts.onTap; /* the answer to what you just did shows at once */
  if(up&&islPrio>0&&key!==islKey&&!opts.loading&&!now){ /* an important notice is showing: the next one waits its turn */
    islQ=islQ.filter(x=>String(x[1].key||x[0])!==key);const i=islQ.findIndex(x=>(x[1].prio||0)<(opts.prio||0));islQ.splice(i<0?islQ.length:i,0,[title,opts]);islQ.length=Math.min(islQ.length,8);
    const c=h.querySelector(".i8-n");if(c){c.hidden=false;c.textContent="+"+islQ.length}return true;
  }
  if(up&&now&&islPrio>=3&&islCur)islQ.unshift(islCur); /* the important one comes back after */
  islCur=[title,opts];islPrio=Number(opts.prio)||0;islGo=typeof opts.onTap==="function"?opts.onTap:null;
  if(key===islKey&&up&&!opts.loading)islCnt++;else{islKey=key;islCnt=1}
  islUndoFn=typeof opts.onUndo==="function"?opts.onUndo:null;
  const tone=opts.tone==="warn"?"warn":(opts.tone==="err"||opts.tone==="bad")?"bad":"",ic=z=>`<span class="i8-i${tone?" "+tone:""}">${opts.loading?`<svg class="isl-spin" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-6.2-8.6"/></svg>`:ico(tone?IC.alert:IC.check,z)}</span>`;
  const n=`<span class="i8-n"${islCnt>1||islQ.length?"":" hidden"}>${islCnt>1?"x"+islCnt:"+"+islQ.length}</span>`,b=islGo?["isl-go",opts.act||"Open"]:islUndoFn?["isl-undo",opts.undoLbl||"Undo"]:null;
  const cb=b?`<button type="button" class="i8-b" data-i8>${esc(b[1])}</button>`:"";
  const html=`<div class="i8-c">${di?`${opts.loading?`<span class="i8-i">${ico(IC.dn,14)}</span>`:ic(14)}<b class="sr">${esc(title)}</b><span class="i8-r">${opts.loading?ic(14):cb||n}</span>`:`${ic(14)}<b>${esc(title)}</b>${n}${cb}`}</div><div class="i8-x">${di?"<em>PatoSolving</em>":""}<div class="i8-t">${ic(20)}<span><b>${esc(title)}</b>${opts.sub?`<small>${esc(opts.sub)}</small>`:""}</span><time>Now</time></div>${b?`<button type="button" class="i8-g" id="${b[0]}">${esc(b[1])}</button>`:""}</div>`;
  if(!isl||isl.bye){if(isl)isl.e.remove();h.insertAdjacentHTML("beforeend",'<div class="isl8" role="status" tabindex="0"></div>');isl={e:h.lastElementChild,di,at:Object.assign({},di?ISL_DI:ISL_CAP,di?{}:{y:-14,s:.7,o:0}),v:{w:0,h:0,x:0,y:0,s:0,o:0},to:{},raf:0,m:"c"};islDraw();wireIsland(isl.e)}
  const e=isl.e;isl.di=di;e.classList.toggle("di",di);e.dataset.m="";e.innerHTML=html;isl.load=!!opts.loading;const c=e.querySelector(".i8-c"),x=e.querySelector(".i8-x"),W=Math.min(innerWidth-(di?22:24),di?400:372);
  c.style.maxWidth=W+"px";x.style.width=W+"px";const fit=()=>{isl.small={w:Math.min(W,Math.max(132,c.offsetWidth)),h:c.offsetHeight};isl.big={w:W,h:x.offsetHeight}};fit();
  const ro=new ResizeObserver(()=>{if(!isl||isl.bye||!c.isConnected){ro.disconnect();return}const w=isl.small.w,k=isl.big.h;fit();if(w!==isl.small.w||k!==isl.big.h)islShow(isl.m)});ro.observe(c);ro.observe(x); /* the letters can load, or the text size can change, after the first look */
  e.querySelectorAll("button").forEach(k=>k.addEventListener("click",()=>{const fn=islGo||islUndoFn;islandHide();if(fn)fn()}));
  document.body.classList.add("island-active");void e.offsetWidth;islShow(m);
  clearTimeout(islT);const ms=Number(opts.dur)>0?Number(opts.dur):islUndoFn?4200:3000;
  if(di&&m==="x"&&(b||opts.loading))islT=setTimeout(()=>{islShow("c");if(!opts.loading)islWait(Math.max(2600,ms-3200))},3200);else if(!opts.loading)islWait(ms);
  return true;
}
