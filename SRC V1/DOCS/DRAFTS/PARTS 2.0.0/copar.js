/* copar.js: motion copied from PatoCOPAR 9.5.6 (app1.js, app2.js, app2b.js). Do not redraw it here: only the block names at WV_WRAP, WV_FRAME and WV_CARD are PatoSolving's. */
const PATO_SPRINGS={
  snappy:{k:380,c:28,m:0.9},
  tile:{k:300,c:20,m:1.0},
  buoyant:{k:260,c:22,m:1.0},
  search:{k:340,c:26,m:1.0}
};
function patoSpring(o){
  const cfg=typeof o.preset==="string"&&PATO_SPRINGS[o.preset]?PATO_SPRINGS[o.preset]:{k:o.stiffness||320,c:o.damping||24,m:o.mass||1};
  let x=o.from??0,v=o.v0??0,to=o.to??1,raf=0,last=0,dead=false;
  const reducedNow=!animOn();
  if(reducedNow){if(o.onUpdate)o.onUpdate(to,0);if(o.onDone)o.onDone(to);return{stop(){},setTo(nt){to=nt;if(o.onUpdate)o.onUpdate(nt,0)}}}
  const step=ts=>{
    if(dead)return;
    if(!last)last=ts;
    const dt=Math.min(0.032,(ts-last)/1000);last=ts;
    const f=-cfg.k*(x-to)-cfg.c*v;
    v+=(f/cfg.m)*dt;x+=v*dt;
    if(o.onUpdate)o.onUpdate(x,v);
    if(Math.abs(v)<0.015&&Math.abs(x-to)<0.008){x=to;if(o.onUpdate)o.onUpdate(to,0);dead=true;if(o.onDone)o.onDone(to);return}
    raf=requestAnimationFrame(step);
  };
  raf=requestAnimationFrame(step);
  return {stop(){dead=true;cancelAnimationFrame(raf)},setTo(nt,nv){to=nt;if(typeof nv==="number")v=nv;if(dead){dead=false;last=0;raf=requestAnimationFrame(step)}}};
}
let _gooTimer=0;
function ensureGooFilter(){
  if(!document.getElementById("pato-goo-defs")){
    const s=document.createElement("div");s.id="pato-goo-defs";s.setAttribute("aria-hidden","true");
    s.innerHTML='<svg width="0" height="0"><defs><filter id="pato-goo" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -9" result="goo"/><feComposite in="SourceGraphic" in2="goo" operator="atop"/></filter></defs></svg>';
    document.body.appendChild(s);
  }
  let b=document.getElementById("pato-goo-bridge");
  if(!b){b=document.createElement("div");b.id="pato-goo-bridge";b.setAttribute("aria-hidden","true");document.body.appendChild(b)}
  return b;
}
let _gMenu=null,_gMenuTrig=null,_gMenuSp=null,_gMenuClosing=false;
function _gMenuEnsureGoo(st){
  if(st.gooWrap)return;
  const pad=52;
  const r1=st.r1;
  const minL=Math.min(r1.left,st.r2.left)-pad,minT=Math.min(r1.top,st.r2.top)-pad;
  const maxR=Math.max(r1.right,st.r2.right)+pad,maxB=Math.max(r1.bottom,st.r2.bottom)+pad;
  st.gooOx=minL;st.gooOy=minT;
  const wrap=document.createElement("div");
  wrap.className="pato-goo-wrap";
  /* Strict edge clip-path hides dropA over button face (zero white circle!) while dropA+dropN+dropB fuse into curved water neck right at button rim */
  const clipCss=st.openUp
    ?`clip-path:inset(0px 0px ${Math.max(0,Math.round(maxB-(r1.top+1)))}px 0px)`
    :`clip-path:inset(${Math.max(0,Math.round((r1.bottom-1)-minT))}px 0px 0px 0px)`;
  wrap.style.cssText=`left:${Math.round(minL)}px;top:${Math.round(minT)}px;width:${Math.round(maxR-minL)}px;height:${Math.round(maxB-minT)}px;${clipCss}`;
  wrap.innerHTML='<div class="pato-goo-stage"><div class="pato-goo-drop" data-d="a"></div><div class="pato-goo-drop" data-d="b"></div><div class="pato-goo-drop" data-d="n"></div></div>';
  document.body.appendChild(wrap);
  st.gooWrap=wrap;
  st.dropA=wrap.querySelector('[data-d="a"]');
  st.dropB=wrap.querySelector('[data-d="b"]');
  st.dropN=wrap.querySelector('[data-d="n"]');
  /* Set base dimensions ONCE so rAF animates GPU transform/opacity only (zero per-frame layout reflow!) */
  const aSz=28,aTop=st.openUp?(r1.top+3):(r1.bottom-aSz-3),startCx=r1.left+r1.width/2;
  st.dropA.style.cssText=`width:${aSz}px;height:${aSz}px;border-radius:50%;transform:translate3d(${(startCx-aSz/2-minL).toFixed(1)}px,${(aTop-minT).toFixed(1)}px,0)`;
  st.dropB.style.cssText=`width:${st.r2.width.toFixed(1)}px;height:${st.r2.height.toFixed(1)}px;border-radius:20px`;
  st.dropN.style.cssText="width:34px;height:40px;border-radius:999px";
}
function _gMenuKillGoo(st){
  if(!st)return;
  if(st.gooWrap&&st.gooWrap.isConnected)st.gooWrap.remove();
  st.gooWrap=null;st.dropA=st.dropB=st.dropN=null;
}
function _gMenuApplyFrame(st,p,settled){
  st.p=p;
  const cp=Math.max(0,p),c1=Math.min(1,cp),ov=cp>1?(cp-1):0;
  const bloom=Math.pow(c1,2.05),moveT=1-Math.pow(1-c1,1.65);
  const sx=Math.max(.14,st.sx+(1-st.sx)*bloom+ov*0.42);
  const sy=Math.max(.14,st.sy+(1-st.sy)*Math.pow(c1,1.72)+ov*0.42);
  const r1=st.r1,r2=st.r2;
  const curW=r2.width*sx,curH=r2.height*sy;
  const startCx=r1.left+r1.width/2,endCx=r2.left+r2.width/2;
  const startCy=r1.top+r1.height/2,endCy=r2.top+r2.height/2;
  const curCx=startCx+(endCx-startCx)*bloom,curCy=startCy+(endCy-startCy)*moveT;
  const curL=curCx-curW/2,curT=curCy-curH/2;
  const rad=Math.round(Math.min(curW,curH)/2*(1-bloom)+20*bloom);
  st.card.style.transformOrigin="top left";
  st.card.style.transform=`translate3d(${(curL-r2.left).toFixed(1)}px,${(curT-r2.top).toFixed(1)}px,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
  st.card.style.borderRadius=rad+"px";
  /* 8.8.4 Close-Text Fix: on close, hide text card immediately BEFORE droplet shrinks so zero shrunken text ever lingers over the button! */
  st.card.style.opacity=(st.closing&&c1<0.86)?"0":"1";
  if(settled){
    st.card.classList.remove("morphing");
    _gMenuKillGoo(st);
  }else{
    st.card.classList.add("morphing");
    _gMenuEnsureGoo(st);
    const ox=st.gooOx,oy=st.gooOy;
    st.dropA.style.opacity=String(Math.max(0,Math.min(1,(0.82-c1)/0.28)));
    st.dropB.style.transform=`translate3d(${(curL-ox).toFixed(1)}px,${(curT-oy).toFixed(1)}px,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    st.dropB.style.opacity=String(Math.min(1,c1*6+0.25));
    const neckStr=Math.sin(Math.max(0,Math.min(1,(c1-0.03)/0.72))*Math.PI);
    if(neckStr>0.03){
      const ax=startCx,ay=st.openUp?(r1.top+10):(r1.bottom-10);
      const bx=curCx,by=st.openUp?(curT+curH-12):(curT+12);
      const nw=Math.max(15,34*neckStr),nh=Math.max(20,Math.abs(by-ay)+22);
      st.dropN.style.transform=`translate3d(${((ax+bx)/2-nw/2-ox).toFixed(1)}px,${(Math.min(ay,by)-8-oy).toFixed(1)}px,0) scale(${(nw/34).toFixed(3)},${(nh/40).toFixed(3)})`;
      st.dropN.style.opacity=String(Math.min(1,neckStr*1.45));
    }else{
      st.dropN.style.opacity="0";
    }
  }
  const itemP=st.closing?Math.max(0,Math.min(1,(c1-0.88)/0.12)):Math.max(0,Math.min(1,(c1-0.54)/0.40));
  st.btns.forEach((b,i)=>{
    const ps=st.closing?itemP:Math.max(0,Math.min(1,itemP*1.12-i*0.05));
    b.style.opacity=String(ps);
    b.style.transform=`translate3d(0,${((1-ps)*(st.openUp?5:-5)).toFixed(1)}px,0)`;
  });
}
function _gMenuDestroy(st){
  if(!st)return;
  if(st.sp){st.sp.stop();st.sp=null}
  if(st.trig){st.trig.setAttribute("aria-expanded","false");st.trig.removeAttribute("data-gmenu-open")}
  _gMenuKillGoo(st);
  if(st.card&&st.card.isConnected)st.card.remove();
}
function closeGooeyMenu(instant){
  if(!_gMenu)return false;
  const st=_gMenu;
  if(instant||!animOn()){
    _gMenu=null;_gMenuTrig=null;_gMenuClosing=false;
    _gMenuDestroy(st);
    return true;
  }
  if(_gMenuClosing)return true;
  _gMenuClosing=true;st.closing=true;
  const curP=typeof st.p==="number"?st.p:1;
  if(st.sp){st.sp.stop();st.sp=null}
  st.sp=patoSpring({stiffness:250,damping:26,mass:1,from:curP,to:0,onUpdate(val){
    _gMenuApplyFrame(st,val,false);
  },onDone(){
    if(_gMenu===st){_gMenu=null;_gMenuTrig=null;_gMenuClosing=false}
    _gMenuDestroy(st);
  }});
  return true;
}
function openGooeyMenu(trigger,items,opts){
  if(!trigger||!Array.isArray(items)||!items.length)return;
  if(_gMenu&&_gMenuTrig===trigger&&!_gMenuClosing){closeGooeyMenu();return}
  if(_gMenu)closeGooeyMenu(true);
  ensureGooFilter();
  opts=opts||{};
  /* the button may still be pressed in (a little smaller): the menu goes by its full size */
  let r1=trigger.getBoundingClientRect();const dw=trigger.offsetWidth-r1.width,dh=trigger.offsetHeight-r1.height;if(dw>.6)r1=new DOMRect(r1.left-dw/2,r1.top-dh/2,r1.width+dw,r1.height+dh);
  const vw=window.innerWidth,vh=window.innerHeight;
  const card=document.createElement("div");
  card.className="gmenu-single morphing";card.setAttribute("role","menu");
  card.innerHTML=items.map((it,i)=>{
    if(it.sep)return '<div class="gm-sep" role="separator"></div>';
    if(it.hdr)return `<div class="gm-sec">${esc(it.hdr)}</div>`;
    return `<button type="button" role="menuitem" class="gmenu88-it${it.bad?" bad":""}${it.sel||it.on?" on":""}${it.many?" many":""}" data-i="${i}"><span>${it.many?`<i class="gm-ck" aria-hidden="true">${ico(IC.check,12)}</i>`:""}${esc(it.label)}</span>${it.meta?`<small class="gm-st">${esc(it.meta)}</small>`:""}</button>`;
  }).join("");
  card.style.visibility="hidden";
  document.body.appendChild(card);
  /* 9.2.1: in the split view the menu stays inside the pane of its button */
  const pn=trigger.closest(".sp-l,.sp-r,.usp-l,.usp-r,.nx-l,.nx-r"),pr=pn&&pn.getBoundingClientRect(),inP=!!pr&&pr.width>120&&pr.width<vw-24;
  const minL=inP?Math.max(10,pr.left+8):10,maxR=inP?Math.min(vw-10,pr.right-8):vw-10;
  if(inP)card.style.maxWidth=Math.floor(maxR-minL)+"px";
  const mw=Math.min(maxR-minL,Math.max(186,card.offsetWidth||196));
  const availDown=Math.max(160,vh-r1.bottom-22);
  const need=card.offsetHeight||120,above=r1.top-20,openUp=opts.preferUp&&!opts.preferDown?above>=Math.min(vh-24,need):need>availDown&&above>availDown;
  const room=Math.min(Math.round(vh*0.72),460,openUp?above:availDown);card.style.maxHeight=room+"px";if(card.scrollHeight>room+2){card.style.overflowY="auto";const cut=[...card.querySelectorAll("[role=menuitem]")].map(b=>{const q=b.getBoundingClientRect();return q.top-card.getBoundingClientRect().top+q.height*.68}).filter(y=>y<=room).pop();if(cut>room*.6)card.style.maxHeight=Math.round(cut)+"px"} /* half a row shows that there is more */
  const mh=Math.min(vh-24,card.offsetHeight||120);
  const openRight=(r1.left+r1.width/2)<minL+(maxR-minL)*0.42;
  const fLeft=Math.max(minL,Math.min(maxR-mw,openRight?r1.left:(r1.right-mw)));
  const fTop=openUp?Math.max(10,r1.top-mh-10):Math.max(10,Math.min(vh-mh-10,r1.bottom+10));
  card.style.left=Math.round(fLeft)+"px";card.style.top=Math.round(fTop)+"px";card.style.visibility="";
  const r2=card.getBoundingClientRect();

  trigger.setAttribute("aria-expanded","true");
  trigger.setAttribute("data-gmenu-open","1");

  const st={card,trig:trigger,r1,r2,openUp,sx:34/Math.max(34,r2.width),sy:34/Math.max(34,r2.height),btns:[...card.querySelectorAll("[role=menuitem]")],gooWrap:null,dropA:null,dropB:null,dropN:null,gooOx:0,gooOy:0,p:0,sp:null};
  _gMenu=st;_gMenuTrig=trigger;_gMenuClosing=false;

  card.addEventListener("click",e=>{
    const b=e.target.closest("[role=menuitem]");if(!b)return;
    const idx=+b.dataset.i,it=items[idx];
    if(opts.stayOpen){
      if(it&&it.grp){
        card.querySelectorAll("[role=menuitem]").forEach(btn=>{
          const bi=items[+btn.dataset.i];
          if(bi&&bi.grp===it.grp)btn.classList.toggle("on",btn===b);
        });
      }else{
        card.querySelectorAll("[role=menuitem]").forEach(btn=>btn.classList.toggle("on",btn===b));
      }
      if(it&&typeof it.fn==="function")it.fn();
      card.querySelectorAll("[role=menuitem]").forEach(btn=>{const bi=items[+btn.dataset.i];if(bi&&bi.is)btn.classList.toggle("on",bi.is());if(bi&&bi.cnt)btn.querySelector(".gm-st").textContent=bi.cnt()}); /* a choice changes the numbers of the others */
      return;
    }
    closeGooeyMenu(true);
    if(it&&typeof it.fn==="function")it.fn();
  });

  if(!animOn()){
    _gMenuApplyFrame(st,1,true);
  }else{
    _gMenuApplyFrame(st,0.02,false);
    st.sp=patoSpring({stiffness:205,damping:22,mass:1,from:0.02,to:1,onUpdate(val){
      _gMenuApplyFrame(st,val,false);
    },onDone(){
      _gMenuApplyFrame(st,1,true);st.sp=null;
    }});
  }
}
document.addEventListener("pointerdown",e=>{
  if(!_gMenu||_gMenuClosing)return; /* a lesson that asks for a choice in the menu: a tap beside it does nothing */
  if(!(e.target instanceof Element&&(_gMenu.card.contains(e.target)||(_gMenuTrig&&_gMenuTrig.contains(e.target))))){
    closeGooeyMenu(); /* the tap that closes a menu opens nothing under it */
    const no=x=>{if(x.isTrusted){x.preventDefault();x.stopImmediatePropagation()}off()},off=()=>{removeEventListener("click",no,true);clearTimeout(tm)},tm=setTimeout(off,700);addEventListener("click",no,true);
  }
},true);

let waveA=[],waveAt=0,wvT=0,wvF=[],wvC=[];
/* 8.9.6 V3 Zero-Pixel-Diff Block-Slice Wave: real 1px CSS borders + inset linear-gradient dividers + self-policing gap guard + C∞ 2-keyframe curve + 0ms per-card cleanup */
const WV_MAX=44,WV_WRAP=".sv-cp,.sv-l,.sv-rec,.sv-key,.tl-body,.t30w,.cmw,.sub-cards,#hh-area,.cm-wrap,.cm-grid871,.cm-sec871,.ht-wrap,.cg-wrap,#faq-list,#g-body,.lvs,.grs,.rcs,.t3-wrap,.sc-wrap,.tc-wrap,.fscore,.inb88-wrap,.inb88-list,.st88-wrap,.st88-hero,.st88-sec,.sp-l,.sp-r,.pcol,.usp-l,.usp-r,.ed-grid889,.more-grid889,.chat88-wrap,.mp88-wrap,.tiles,.cg-list,.ts-grid,.f872-kpis,.sp-rep-kpi,.ftiles,.finf,.stats,.st88-grid4,.st88-grid2,.cm-list,.intro55-body,.intro55-cards,.gate-mid-wrap,.wel-modes,div.qcard:not(.card),.ov-grid,.ov-col,.dx-grid,.opts,.kid-sw-wrap,.kid-body-grid,.kid-wt-col,.kid-vx-col,.ft-below,.tl-split-wrap,.tl-main,.gl-grid2,.gl-idx4,.ov-2col,.cal-sec,.bk-pg,.oth-pg,.pairs-pg"+",.pcols,.usp-88,.usp-l>div,.usp-r>div,.nx-split,.nx-l,.nx-r,.nx-body,#home-rows,#survey,.nx-doc,.nx-doc section,.nx-doc ul,.nx-doc ol,.g-table,#pn-rows,.nx-qh,.nx-why,.cal6-strip,.cal-grid,.nx-ths,.btn-side,.st88-animals,.st88-pills,.nx-bdg,.nx-mx,.side-parts";
const WV_FRAME=".sv-rowsb,.card.flush,.card.fpl,.sub-card,.clist-card,.f872-list,.hl-card,.prows,.bk-card,.sc-card,.t3-card.flush,.t30c,.t30list,.faq874-card,.ov-ch-card,.gts,.form.pv-form,.form.cm-ro-card,.form.cm-slice,.form.cm-tbl-card,.ht874-steps"+",.agroup,.cs-list";
const WV_CARD=".sv-ans,.sv-eq,.sv-q,.ed-grp,.gl-card,.hero-duty,.idc,.usp-side-card,.pn-cat-card,.nx-empty,.nap-card,.rs-wrap,.form,.gate-card,.tc-card";
const WV_SOLID=".card,.t3-card,.vlist,.sp-rep-steps,.idc,.inb88-box,.cg874-card,.ht874-prog,.usp-side-card,.usp-chat-info,.tile,.kb,.ftl,.st,.lv,.gr,.intro55-c,.wel-mode,.hero-duty,.cal-card,.gl-card,.gl-strip,.gl-san-card,.gl-ill-card,.gl-idx-card,.ov-flat,.card.sm,.rev-chk,.sbar-row,.hs-head-row";
const WV_EASE="cubic-bezier(0.16, 1, 0.3, 1)";
const wvIsContents=e=>{try{return getComputedStyle(e).display==="contents"}catch(_){return false}};
const wvVis=e=>!e.hidden&&(e.offsetParent!==null||e.getClientRects().length>0||wvIsContents(e));
const wvIsTrans=bg=>!bg||bg==="transparent"||bg==="rgba(0, 0, 0, 0)";
function wvOpaqueBc(bc,bg){
  const p=s=>{
    const str=String(s||""),m=str.match(/[\d.]+/g);
    if(!m||m.length<3)return null;
    const sc=/^color\(/i.test(str)?255:1;
    return [+m[0]*sc,+m[1]*sc,+m[2]*sc,m.length>=4?+m[3]:1];
  };
  const c=p(bc),b=p(bg);
  if(!c||!b||c[3]>=0.999)return bc||"";
  const a=c[3];
  return `rgb(${Math.round(c[0]*a+b[0]*(1-a))}, ${Math.round(c[1]*a+b[1]*(1-a))}, ${Math.round(c[2]*a+b[2]*(1-a))})`;
}
function wvFrameUnits(box){
  /* 8.9.6 V2: expand framed multi-row cards (Data Tables, 2 Pick, 3 Score, 4 NCP, Graphs, Team, Questions, Guides) into visible rows (ZERO <td> layers!) */
  const u=[];
  const pushKids=node=>{
    [...node.children].forEach(c=>{
      if(!wvVis(c))return;
      if(c.matches(".tc-pts")||(box.matches(".cm-slice,.cm-tbl-card")&&c.matches(".field,.cm-list"))){pushKids(c);return}
      if(c.matches(".tw")){
        const tb=c.querySelector("table");
        if(tb){
          let firstTr=true;
          tb.querySelectorAll("thead tr, tbody tr, tfoot tr").forEach(tr=>{
            if(!wvVis(tr))return;
            u.push({el:tr,ln:firstTr&&u.length>0});
            firstTr=false;
          });
        }
      }else if(c.tagName==="TABLE"){
        let firstTr=true;
        c.querySelectorAll("thead tr, tbody tr, tfoot tr").forEach(tr=>{
          if(!wvVis(tr))return;
          u.push({el:tr,ln:firstTr&&u.length>0});
          firstTr=false;
        });
      }else{
        u.push({el:c,ln:false});
      }
    });
  };
  pushKids(box);
  return u;
}
function wvCardUnits(box){
  /* 8.9.6 V2: expand padded flex/grid cards (Overview, Vital Statistics .rcard/.rnum, Part E .form, Onboarding .gate-card) into clean inner rows */
  const u=[];
  const pushKids=node=>{
    [...node.children].forEach(c=>{
      if(!wvVis(c))return;
      if(c.matches(".field,.rl,.ps4,.ovg,.cm-list,.lk-join,.tc-pts,.stat4-flat,.cross2x2,.snap-list,.vx-list")){pushKids(c);return}
      if(c.tagName==="TABLE"){
        c.querySelectorAll("thead tr, tbody tr, tfoot tr").forEach(tr=>{if(wvVis(tr))u.push({el:tr})});
        return;
      }
      if(c.matches(".tw")){
        const tb=c.querySelector("table");
        if(tb){tb.querySelectorAll("thead tr, tbody tr, tfoot tr").forEach(tr=>{if(wvVis(tr))u.push({el:tr})});return}
      }
      u.push({el:c});
    });
  };
  pushKids(box);
  return u;
}
let wvSteady=""; /* what stays still while the rest moves: the tabs or the search bar that were tapped */
function wvExpand(el,out,frames,railSteady,clips){
  if(!wvVis(el)||wvSteady&&el.matches(wvSteady))return;
  if(el.matches(".nx-doc>section")){const r=el.getBoundingClientRect();if(r.top>innerHeight+180||r.bottom<-20)return;el.style.contentVisibility="visible"} /* a long guide: only the parts on the screen are measured */
  if(wvIsContents(el)){[...el.children].forEach(c=>wvExpand(c,out,frames,railSteady,clips));return}
  if(isSplit()&&el.matches(".sp,.usp-88,.pcols")){
    const kids=[...el.children];
    const lp=kids.find(k=>k.matches(".sp-l,.usp-l"))||(el.matches(".pcols")?kids[0]:null);
    kids.forEach(k=>{if(railSteady&&k===lp)return;wvExpand(k,out,frames,false,clips)});
    return;
  }
  if(el.matches(WV_FRAME)){
    const u=wvFrameUnits(el);
    if(u.length>=2){
      if(frames)frames.push({box:el,units:u});
      u.forEach(x=>out.push({el:x.el,frame:el}));
      return;
    }
  }
  if(el.matches(WV_CARD)){
    const u=wvCardUnits(el);
    if(u.length>=2){
      if(clips)clips.push({box:el,units:u});
      u.forEach(x=>out.push({el:x.el,host:el}));
      return;
    }
  }
  if(el.tagName==="TABLE"){
    const rows=[...el.querySelectorAll("thead tr, tbody tr, tfoot tr")].filter(wvVis);
    if(rows.length>=2){rows.forEach(tr=>out.push({el:tr}));return}
  }
  if(el.matches(WV_SOLID)){out.push({el});return}
  if(el.matches(".fhead")){[...el.children].forEach(c=>{if(!c.matches(".fst"))wvExpand(c,out,frames,false,clips)});return}
  if(el.matches(WV_WRAP)){[...el.children].forEach(c=>wvExpand(c,out,frames,false,clips));return}
  out.push({el});
}
/* the values a waving row is drawn with sit on the row itself and are not passed down (study.css): on the card they made everything inside it restyle, at the start and again at the end */
const WV_BOX=["--wv-r","--wv-bc","--wv-bg","--wv-pl","--wv-pr","--wv-pt","--wv-pb"];
function wvCleanOneFrame(f){
  if(!f||f._done)return;
  f._done=true;
  try{
    f.box.classList.remove("waving");
  }catch(_){}
  f.units.forEach(x=>{
    try{
      x.el.classList.remove("wv-u","wv-t","wv-b","wv-ln","wv-bg","wv-pad","wv-ibt","wv-ibb","wv-mh");
      [...WV_BOX,"--wv-pl0","--wv-pr0","--wv-pt0","--wv-pb0","--wv-btc","--wv-bbc","--wv-mh"].forEach(k=>x.el.style.removeProperty(k));
    }catch(_){}
  });
}
function wvCleanOneClip(c){
  if(!c||c._done)return;
  c._done=true;
  try{c.box.classList.remove("wv-clip")}catch(_){}
}
function wvClean(){
  wvF.forEach(wvCleanOneFrame);
  wvC.forEach(wvCleanOneClip);
  wvF=[];wvC=[];
}
function waveStop(){waveA.forEach(a=>{try{a.cancel()}catch(e){}});waveA=[];clearTimeout(wvT);wvClean()}
function wvRun(gs,frames,nocap,clips){
  /* 8.9.6 V2 Zero-Pop Per-Card Block-Slice Wave:
     1) Batched READ (rect + exact radius + padding + native bg) BEFORE any class/WAAPI WRITE -> 0 forced reflow!
     2) Whole-Card Integrity: if any row of a framed card is visible, keep all rows of that card together (0 mid-card cutoffs!)
     3) Per-Card 0ms Instant Cleanup via lastAnim.finished -> 0 delayed pop on 2 Pick / Team / Score / Tables! */
  if(!gs.length)return;
  const mv=true,vh=window.innerHeight||900;
  /* Pass 1: Pure READ */
  const rectMap=new Map();
  const vis=[],visSet=new Set(),hitFrames=new Set();
  for(const item of gs){
    const el=item.el;
    if(!el||!el.animate||rectMap.has(el))continue;
    const rc=el.getBoundingClientRect();
    if(rc.width<=0||rc.height<=0)continue;
    rectMap.set(el,rc);
    if(rc.top<=vh+180&&rc.bottom>=-20){
      visSet.add(el);
      vis.push({el,top:rc.top,left:rc.left,host:item.host||null,frame:item.frame||null});
      if(item.frame)hitFrames.add(item.frame);
    }
  }
  /* Whole-card integrity: never leave trailing rows of a partially-visible framed card un-animated! */
  if(hitFrames.size&&Array.isArray(frames)){
    frames.forEach(f=>{
      if(!hitFrames.has(f.box))return;
      f.units.forEach(x=>{
        if(visSet.has(x.el))return;
        const rc=rectMap.get(x.el);
        if(!rc||rc.bottom<-20)return;
        visSet.add(x.el);
        vis.push({el:x.el,top:rc.top,left:rc.left,host:null,frame:f.box});
      });
    });
  }
  if(!vis.length)return;
  vis.sort((a,b)=>{
    const ba=Math.round(a.top/16),bb=Math.round(b.top/16);
    if(ba!==bb)return ba-bb;
    return a.left-b.left;
  });
  const list=nocap?vis:vis.slice(0,WV_MAX);
  const activeSet=new Set(list.map(x=>x.el));
  const firstBand=Math.round(list[0].top/16);

  /* Pass 1b: Pure READ of exact resting geometry for active frames (bit-identical borders, inset dividers, 0 gap pops!) */
  const frameSpecs=[],demotedClips=[];
  if(Array.isArray(frames)&&frames.length){
    frames.forEach(f=>{
      const hit=f.units.filter(x=>activeSet.has(x.el));
      if(hit.length<2)return;
      const cs=getComputedStyle(f.box);
      const rg=parseFloat(cs.rowGap)||0;
      const btw=parseFloat(cs.borderTopWidth)||0;
      if(rg>0.5||btw<=0){demotedClips.push(f);return}
      const r=Math.max(0,parseFloat(cs.borderTopLeftRadius)||20);
      const bg=cs.backgroundColor||"";
      const bc=wvOpaqueBc(cs.borderTopColor||"",bg);
      const pl=Math.round(parseFloat(cs.paddingLeft)||0);
      const pr=Math.round(parseFloat(cs.paddingRight)||0);
      const pt=Math.round(parseFloat(cs.paddingTop)||0);
      const pb=Math.round(parseFloat(cs.paddingBottom)||0);
      const hasPad=pl>0||pr>0||pt>0||pb>0;
      const brc=f.box.getBoundingClientRect();
      let hasGap=false;
      const uSpecs=f.units.map((x,idx)=>{
        const isTr=x.el.tagName==="TR";
        const ucs=!isTr?getComputedStyle(x.el):null;
        const isFirstU=idx===0,isLastU=idx===f.units.length-1;
        if(!isTr&&ucs){
          const mt=parseFloat(ucs.marginTop)||0,mb=parseFloat(ucs.marginBottom)||0;
          if((!isFirstU&&mt>0.5)||(!isLastU&&mb>0.5))hasGap=true;
          const urc=rectMap.get(x.el);
          if(urc&&Math.abs((urc.left-(brc.left+btw+pl)))>2.5)hasGap=true;
        }
        const btW=!isTr&&ucs?(parseFloat(ucs.borderTopWidth)||0):0;
        const bbW=!isTr&&ucs?(parseFloat(ucs.borderBottomWidth)||0):0;
        const noImg=!isTr&&ucs&&ucs.backgroundImage==="none";
        const ibt=!isTr&&!isFirstU&&btW>0&&noImg;
        const ibb=!isTr&&!isLastU&&bbW>0&&noImg;
        const mh0=!isTr&&ucs?(parseFloat(ucs.minHeight)||0):0;
        const dTop=isFirstU?1+(hasPad?pt:0):0;
        const dBot=isLastU?1+(hasPad?pb:0):0;
        const mh=mh0>0&&(dTop>0||dBot>0)?Math.round(mh0+dTop+dBot):0;
        const usePad=(hasPad||(isFirstU&&btW>0)||(isLastU&&bbW>0))&&!isTr;
        return {
          u:x,idx,isTr,
          needBg:!isTr&&wvIsTrans(ucs.backgroundColor),
          pad:usePad,
          pl0:usePad?Math.round(parseFloat(ucs.paddingLeft)||0):0,
          pr0:usePad?Math.round(parseFloat(ucs.paddingRight)||0):0,
          pt0:!isTr&&(ibt||isFirstU)?Math.round((parseFloat(ucs.paddingTop)||0)+(isFirstU?btW:0)):0,
          pb0:!isTr&&(ibb||isLastU)?Math.round((parseFloat(ucs.paddingBottom)||0)+(isLastU?bbW:0)):0,
          ibt,ibb,
          btc:ibt?ucs.borderTopColor:"",
          bbc:ibb?ucs.borderBottomColor:"",
          mh
        };
      });
      if(hasGap||uSpecs.some(u=>u.isTr)){demotedClips.push(f);return} /* a card with a table keeps its own frame: build.py leaves out v87's rules for table rows */
      frameSpecs.push({f,r,bc,bg,pl,pr,pt,pb,hasPad,uSpecs});
    });
  }

  /* Pass 2: Pure WRITE (.waving hosts, .wv-clip padded card hosts, + GPU WAAPI) */
  const activeFrames=[],frameByBox=new Map();
  frameSpecs.forEach(sp=>{
    const {f,r,bc,bg,pl,pr,pt,pb,hasPad,uSpecs}=sp;
    f._done=false;
    const vars=[["--wv-r",r+"px"]];
    if(bc)vars.push(["--wv-bc",bc]);
    if(bg&&!wvIsTrans(bg))vars.push(["--wv-bg",bg]);
    if(hasPad)vars.push(["--wv-pl",pl+"px"],["--wv-pr",pr+"px"],["--wv-pt",pt+"px"],["--wv-pb",pb+"px"]);
    f.box.classList.add("waving");
    uSpecs.forEach(us=>{
      const el=us.u.el;
      vars.forEach(([k,v])=>el.style.setProperty(k,v));
      el.classList.add("wv-u");
      if(us.idx===0)el.classList.add("wv-t");
      if(us.idx===uSpecs.length-1)el.classList.add("wv-b");
      if(us.u.ln)el.classList.add("wv-ln");
      if(us.needBg)el.classList.add("wv-bg");
      if(us.ibt){el.classList.add("wv-ibt");el.style.setProperty("--wv-pt0",us.pt0+"px");if(us.btc)el.style.setProperty("--wv-btc",us.btc)}
      if(us.ibb){el.classList.add("wv-ibb");el.style.setProperty("--wv-pb0",us.pb0+"px");if(us.bbc)el.style.setProperty("--wv-bbc",us.bbc)}
      if(us.mh){el.classList.add("wv-mh");el.style.setProperty("--wv-mh",us.mh+"px")}
      if(us.pad){
        el.classList.add("wv-pad");
        el.style.setProperty("--wv-pl0",us.pl0+"px");
        el.style.setProperty("--wv-pr0",us.pr0+"px");
        if(us.idx===0)el.style.setProperty("--wv-pt0",us.pt0+"px");
        if(us.idx===uSpecs.length-1)el.style.setProperty("--wv-pb0",us.pb0+"px");
      }
    });
    activeFrames.push(f);
    frameByBox.set(f.box,f);
  });
  const activeClips=[],clipByBox=new Map();
  const hostMinDly=new Map();
  const allClips=[...(Array.isArray(clips)?clips:[]),...demotedClips];
  allClips.forEach(c=>{
    const hit=c.units.filter(x=>activeSet.has(x.el));
    if(hit.length>=2){
      c._done=false;
      c.box.classList.add("wv-clip");
      activeClips.push(c);
      clipByBox.set(c.box,c);
    }
  });
  wvF=activeFrames;wvC=activeClips;

  let maxEnd=0;
  const frameLastAnim=new Map(),clipLastAnim=new Map();
  const step=list.length>1?Math.min(22,260/Math.pow(list.length-1,0.9)):22;
  list.forEach((m,i)=>{
    const isFirst=mv&&Math.round(m.top/16)===firstBand&&m.el.tagName!=="TR"&&!m.el.classList.contains("wv-u");
    const dly=Math.round(18+Math.pow(i,0.9)*step);
    const dur=isFirst?380:340;
    const end=dly+dur;
    if(end>maxEnd)maxEnd=end;
    const clipHost=m.host||(m.frame&&clipByBox.has(m.frame)?m.frame:null);
    if(clipHost&&(!hostMinDly.has(clipHost)||dly<hostMinDly.get(clipHost)))hostMinDly.set(clipHost,dly);
    const kf=!mv
      ?[{opacity:0},{opacity:1}]
      :isFirst
        ?[{opacity:0,transform:"translate3d(30px,0,0)"},{opacity:1,transform:"translate3d(0,0,0)"}]
        :[{opacity:0,transform:"translate3d(26px,0,0)"},{opacity:1,transform:"translate3d(0,0,0)"}];
    const a=m.el.animate(kf,{duration:dur,delay:dly,easing:WV_EASE,fill:"backwards"});
    a.playbackRate=rate;waveA.push(a);
    if(m.frame&&frameByBox.has(m.frame)){
      const prev=frameLastAnim.get(m.frame);
      if(!prev||end>=prev.end)frameLastAnim.set(m.frame,{end,a});
    }
    if(clipHost&&clipByBox.has(clipHost)){
      const prev=clipLastAnim.get(clipHost);
      if(!prev||end>=prev.end)clipLastAnim.set(clipHost,{end,a});
    }
  });
  activeClips.forEach(c=>{
    const hd=hostMinDly.get(c.box);
    if(hd!=null&&c.box.animate){
      const ha=c.box.animate(mv?[{opacity:0,transform:"translate3d(14px,0,0)"},{opacity:1,transform:"translate3d(0,0,0)"}]:[{opacity:0},{opacity:1}],{duration:220,delay:hd,easing:WV_EASE,fill:"backwards"});
      ha.playbackRate=rate;waveA.push(ha);
    }
  });
  /* Per-card 0ms instant cleanup right when each card's own final row settles! */
  frameLastAnim.forEach(({a},box)=>{
    const f=frameByBox.get(box);
    if(f&&a&&a.finished)a.finished.then(()=>wvCleanOneFrame(f),()=>{});
  });
  clipLastAnim.forEach(({a},box)=>{
    const c=clipByBox.get(box);
    if(c&&a&&a.finished)a.finished.then(()=>wvCleanOneClip(c),()=>{});
  });
  if(activeFrames.length||activeClips.length){
    wvT=setTimeout(wvClean,Math.round((maxEnd+80)/(rate||1)));
  }
}
const waveEl=(root,steady)=>{if(root)waveRun(root,steady)};
document.addEventListener("click",e=>{const s=e.target.closest&&e.target.closest("summary");if(s&&s.parentElement&&s.parentElement.tagName==="DETAILS"&&!s.parentElement.open){const d=s.parentElement;setTimeout(()=>waveEl(d),0)}},true);

function wfCascade(root){
  if(!root||!animOn())return;
  const WRAP=".acard-gap,.bk-cards,.st88-sc-wrap,.st88-sc-sticky,.st88-sc-scroll,.bgrid,.agroup,#ps-req-sheet,.inb88-list,.cm-list,.opts,.sheet-top,.sheet-body,.cs-list,.tpl,.nx-rev,.nx-bdg,.cal-chg-list,.sv-steps,.nx-qh,.nx-why,.gl-san-list,.sheet-body>.acard-gap>section";
  const boxes=[];
  const collect=el=>{
    if(!el||el.hidden||boxes.length>=20||el.matches(".sheet-grab"))return;
    if(el.matches&&el.matches(WRAP)&&el.children.length){[...el.children].forEach(collect);return}
    boxes.push(el);
  };
  [...root.children].forEach(collect);
  boxes.forEach(b=>b.classList.remove("wf-go"));
  void root.offsetWidth;
  const r=rate||1;
  boxes.forEach((c,i)=>{
    c.style.animationDelay=Math.round((Math.min(i*16,110))/r)+"ms";
    c.classList.add("wf-go");
  });
}

/* ---------- wheels: touch scroll, mouse wheel and keyboard ---------- */
const wheelHTML=(id,label,opts,cur)=>`<div class="wc" id="${id}" role="listbox" tabindex="0" aria-label="${label}"><i class="wp" aria-hidden="true"></i>${opts.map(([v,l])=>{const on=String(v)===String(cur);return `<i class="${on?"wn":"wf"}" role="option" data-v="${esc(v)}" aria-selected="${on}">${esc(l)}</i>`}).join("")}<i class="wp" aria-hidden="true"></i></div>`;
function bindWheel(w,onPick){
  if(!w)return;
  const os=()=>[...w.querySelectorAll('[role="option"]')],sel=()=>os().findIndex(o=>o.getAttribute("aria-selected")==="true"),H=()=>(w.querySelector('[role="option"]')||{}).offsetHeight||34;
  let t=null,ready=false; /* nothing is picked by the first positioning, only by the person */
  const pick=(k,scroll)=>{const a=os();k=Math.max(0,Math.min(a.length-1,k));const was=sel();a.forEach((o,j)=>{o.setAttribute("aria-selected",String(j===k));o.className=j===k?"wn":"wf"});if(scroll)w.scrollTop=k*H();if(k!==was)onPick(a[k].dataset.v)};
  w.addEventListener("scroll",()=>{if(!ready||!w.isConnected)return;clearTimeout(t);t=setTimeout(()=>{if(!w.isConnected)return;pick(Math.round(w.scrollTop/H()),false)},90)},{passive:true});
  w.addEventListener("click",e=>{const o=e.target.closest('[role="option"]');if(o)pick(os().indexOf(o),true)});
  w.addEventListener("keydown",e=>{const k=sel(),m={ArrowDown:k+1,ArrowUp:k-1,PageDown:k+3,PageUp:k-3,Home:0,End:os().length-1}[e.key];if(m==null)return;e.preventDefault();pick(m,true)});
  requestAnimationFrame(()=>{if(!w.isConnected)return;w.scrollTop=Math.max(0,sel())*H();setTimeout(()=>{if(w.isConnected)ready=true},120)});
}


/* 4.4: the photo is chosen, then cropped in a round-mask sheet (drag, pinch or slider to zoom 1x to 4x). The circle's square is drawn to 160 px and kept as a small JPEG so the phone's storage is not used up */
function loadPic(file){
  const cv=(src,w,h)=>{const k=Math.min(1,2048/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext("2d").drawImage(src,0,0,c.width,c.height);return c}; /* a working copy, at most 2048 px, with the EXIF turn already applied */
  const viaImg=()=>new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{if(!im.naturalWidth)throw new Error("empty");res(cv(im,im.naturalWidth,im.naturalHeight))}catch(e){rej(e)}finally{URL.revokeObjectURL(u)}};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("image"))};im.src=u});
  if(!window.createImageBitmap)return viaImg();
  return createImageBitmap(file,{imageOrientation:"from-image"}).then(b=>{try{return cv(b,b.width,b.height)}finally{if(b.close)b.close()}}).catch(viaImg);
}
function photoFrom(file){
  return loadPic(file).then(src=>new Promise(res=>{
    const D=184,H=230,iw=src.width,ih=src.height;
    const sh=openSheet("",`<div class="cr-head"><h2>${"Crop photo"}</h2><span class="cr-z" id="cr-z" aria-live="polite">1.0x</span></div><div class="cr-box" id="cr-box"><div class="cr-pic" id="cr-pic"></div><div class="cr-mask" aria-hidden="true"></div></div><input type="range" class="cr-sl" id="cr-sl" min="1" max="4" step="0.01" value="1" aria-label="Zoom"><p class="cr-hint">${"Drag to move. Pinch to zoom."}</p><div class="btnrow"><button type="button" class="btn ghost cr-b" id="cr-no">${"Cancel"}</button><button type="button" class="btn cr-b" id="cr-ok">${"Use photo"}</button></div>`);
    const box=sh.querySelector("#cr-box"),pic=sh.querySelector("#cr-pic"),sl=sh.querySelector("#cr-sl"),zl=sh.querySelector("#cr-z");
    pic.style.cssText=`width:${iw}px;height:${ih}px`;src.style.cssText="display:block;width:100%;height:100%";pic.appendChild(src);
    const W=()=>box.clientWidth||300,s0=Math.max(D/iw,D/ih);
    let z=1,cx=iw/2,cy=ih/2; /* cx, cy: the point of the picture (in its own pixels) under the circle's centre */
    const clamp=()=>{const r=D/2/(s0*z);cx=Math.min(iw-r,Math.max(r,cx));cy=Math.min(ih-r,Math.max(r,cy))};
    const draw=()=>{clamp();const k=s0*z,tx=W()/2-cx*k,ty=H/2-cy*k;pic.style.transform=`translate(${tx}px,${ty}px) scale(${k})`;sl.value=z;zl.textContent=z.toFixed(1)+"x"};
    const setZ=v=>{z=Math.min(4,Math.max(1,v))};
    let done=false;const fin=v=>{if(done)return;done=true;res(v)};
    sheetBack=()=>fin(null); /* Back, a pull down or a tap outside keeps the old photo */
    const P=new Map();let pd=0,pm=null;
    const mid=()=>{const a=[...P.values()];return a.length>1?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2}:{x:a[0].x,y:a[0].y}};
    box.addEventListener("pointerdown",e=>{if(P.size>=2)return;e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(x){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===2){const a=[...P.values()];pd=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1}pm=mid()});
    box.addEventListener("pointermove",e=>{
      const q=P.get(e.pointerId);if(!q)return;q.x=e.clientX;q.y=e.clientY;
      const m=mid(),k=s0*z;cx-=(m.x-pm.x)/k;cy-=(m.y-pm.y)/k;pm=m;
      if(P.size===2){const a=[...P.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1;setZ(z*d/pd);pd=d}
      draw();
    });
    const up=e=>{if(!P.delete(e.pointerId))return;try{box.releasePointerCapture(e.pointerId)}catch(x){}pm=P.size?mid():null;if(P.size<2)pd=0};
    box.addEventListener("pointerup",up);box.addEventListener("pointercancel",up);box.addEventListener("lostpointercapture",up);
    box.addEventListener("wheel",e=>{e.preventDefault();setZ(z*Math.exp(-e.deltaY*.002));draw()},{passive:false});
    sl.addEventListener("input",()=>{setZ(+sl.value);draw()});
    sh.querySelector("#cr-no").addEventListener("click",()=>closeSheet());
    sh.querySelector("#cr-ok").addEventListener("click",()=>{
      try{
        const r=D/(s0*z),c=document.createElement("canvas");c.width=c.height=160;const x=c.getContext("2d");
        x.fillStyle="#fff";x.fillRect(0,0,160,160);x.drawImage(src,cx-r/2,cy-r/2,r,r,0,0,160,160);
        const d=c.toDataURL("image/jpeg",.85);if(!/^data:image\/jpeg/.test(d))throw new Error("jpeg");
        sheetBack=null;fin(d);closeSheet();
      }catch(e){sheetBack=null;fin(null);closeSheet();toast("Could not use that photo. Try another one.","bad")}
    });
    draw();
  }));
}

/* one entrance for a page: the block comes in, then its rows of text, as in PatoCOPAR. root: only this part. steady: what does not move */
function waveRun(root,steady){
  waveStop();if(!animOn())return;
  const gs=[],frames=[],clips=[],go=r=>[...r.children].forEach(c=>wvExpand(c,gs,frames,false,clips));
  wvSteady=steady||"";go(root||V());wvSteady="";
  wvRun(gs,frames,false,clips);
}
