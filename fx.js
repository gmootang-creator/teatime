/* Teatime effects: sparkle bursts, magic chimes, shakes and phone buzzes.
   Hooks the page's own sounds (window.__sfx), so every game gets them with no rule changes. */
(function(){
  const S=window.__sfx, tone=window.__tone; if(!S||!tone) return;
  const cv=document.createElement("canvas"); cv.id="ttFx";
  cv.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9998";
  document.body.appendChild(cv); const g=cv.getContext("2d"); let P=[], R=[], run=false, dpr=1;
  function size(){ dpr=Math.min(2,window.devicePixelRatio||1); cv.width=innerWidth*dpr; cv.height=innerHeight*dpr; }
  size(); addEventListener("resize",size);
  const COL=["#f4c45c","#ffe9a8","#fbf6ea","#e6b450","#ffffff","#d2785a","#86bba3"];
  let last=null;
  addEventListener("pointerdown",e=>{ const t=e.target; if(!t||!t.closest) return;
    last=t.closest(".card,.tile,.mc,.pit,.cell,.slot,.stall,.tok,.lan,[data-i],button")||t; },true);
  function centre(el){ if(!el||!el.getBoundingClientRect) return null; const r=el.getBoundingClientRect();
    if(!r.width) return null; return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}; }
  function burst(c,n,big){
    if(!c) return; const rad=Math.max(c.w,c.h)*.5;
    R.push({x:c.x,y:c.y,r:rad*.6,max:rad*(big?2.2:1.5),a:1});
    for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, s=(big?5:3.2)*(0.5+Math.random());
      P.push({x:c.x+Math.cos(a)*rad*.35,y:c.y+Math.sin(a)*rad*.35,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1.2,
        life:1,dec:.014+Math.random()*.014,sz:(big?7:5)*(0.6+Math.random()),c:COL[i%COL.length],star:Math.random()<.55,rot:Math.random()*6}); }
    if(!run){ run=true; requestAnimationFrame(step); } }
  function star(x,y,s,rot){ g.save(); g.translate(x,y); g.rotate(rot); g.beginPath();
    for(let i=0;i<8;i++){ const r=i%2?s*.38:s; g.lineTo(Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r); } g.closePath(); g.fill(); g.restore(); }
  function step(){
    g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,innerWidth,innerHeight);
    R=R.filter(o=>o.a>0.02); R.forEach(o=>{ g.strokeStyle=`rgba(244,196,92,${o.a})`; g.lineWidth=4*o.a+1;
      g.shadowColor="rgba(255,220,130,.9)"; g.shadowBlur=18; g.beginPath(); g.arc(o.x,o.y,o.r,0,7); g.stroke();
      o.r+=(o.max-o.r)*.12; o.a*=.9; });
    g.shadowBlur=10;
    P=P.filter(p=>p.life>0); P.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vx*=.96; p.vy=p.vy*.96+.07; p.life-=p.dec; p.rot+=.12;
      g.globalAlpha=Math.max(0,p.life); g.fillStyle=p.c; g.shadowColor=p.c;
      if(p.star) star(p.x,p.y,p.sz,p.rot); else { g.beginPath(); g.arc(p.x,p.y,p.sz*.4,0,7); g.fill(); } });
    g.globalAlpha=1; g.shadowBlur=0;
    if(P.length||R.length) requestAnimationFrame(step); else { run=false; g.clearRect(0,0,innerWidth,innerHeight); } }
  function buzz(p){ if(window.__snd&&!window.__snd()) return; try{ if(navigator.vibrate) navigator.vibrate(p); }catch(e){} }
  function glowEl(el){ if(!el||!el.animate) return; el.animate([{filter:"brightness(1.35) drop-shadow(0 0 14px #f4c45c)"},{filter:"none"}],{duration:650,easing:"ease-out"}); }
  function shake(el){ if(!el||!el.animate) return; el.animate([{translate:"0 0"},{translate:"-9px 0"},{translate:"8px 0"},{translate:"-6px 0"},{translate:"4px 0"},{translate:"0 0"}],{duration:380,easing:"ease-out",composite:"add"}); }
  const magic=()=>{ tone(880,.35,"sine",.06,0,1760); [1319,1568,2093].forEach((f,i)=>tone(f,.45,"triangle",.07,.05+i*.07));
    for(let i=0;i<6;i++) tone(2200+Math.random()*1400,.08,"sine",.035,.12+i*.05); };
  const later=(fn,ms)=>setTimeout(fn,ms);
  const at=()=>{ const el=last; return el; };
  function wrap(k,extra){ if(typeof S[k]!=="function") return; const o=S[k]; S[k]=function(){ const r=o.apply(this,arguments); try{ extra(); }catch(e){} return r; }; }
  wrap("home",()=>{ magic(); buzz([25,40,25]); const el=at(); later(()=>{ burst(centre(el),26); glowEl(el); },140); });
  wrap("match",()=>{ magic(); buzz([25,40,25]); const el=at(); later(()=>{ burst(centre(el),26); glowEl(el);
      document.querySelectorAll(".card.matched,.card.done,.mc.done").forEach((m,i)=>{ if(i<2) burst(centre(m),12); }); },160); });
  wrap("suit",()=>{ buzz([30,40,30,40,60]); burst({x:innerWidth/2,y:innerHeight/2,w:220,h:220},60,true); });
  wrap("place",()=>{ tone(900,.13,"sine",.09,0,2400); tone(1800,.1,"triangle",.04,.02,3200); [2637,3136,3520].forEach((f,i)=>tone(f,.07,"sine",.045,.08+i*.035)); buzz(12); const el=at(); later(()=>burst(centre(el),8),90); });
  wrap("flip",()=>buzz(8));
  wrap("draw",()=>buzz(8));
  const oops=()=>{ tone(392,.1,"triangle",.17,0,370); tone(311,.18,"triangle",.15,.1,294); };
  wrap("nope",()=>{ oops(); buzz([40,30,40]); shake(at()); });
  wrap("soft",()=>{ oops(); buzz([40,30,40]); });
  const bulb=()=>{ tone(1047,.05,"sine",.07); tone(1568,.06,"sine",.08,.04); tone(2093,.5,"sine",.09,.09); tone(3136,.35,"sine",.03,.1); };
  addEventListener("click",e=>{ const b=e.target&&e.target.closest&&e.target.closest("#bHint"); if(!b) return;
    bulb(); buzz(10); glowEl(b); const c=centre(b); if(c) later(()=>burst(c,10),40); },true);
  wrap("win",()=>{ buzz([40,60,40,60,120]); for(let i=0;i<5;i++) later(()=>burst({x:innerWidth*(.15+.7*Math.random()),y:innerHeight*(.2+.5*Math.random()),w:200,h:200},40,true),i*260); });
  window.TTFX={burst,buzz,magic,shake,centre};
})();
