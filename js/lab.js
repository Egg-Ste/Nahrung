/* Virtuelles Labor: Pipettieren (Schalen/Reagenzgläser, Wasserbad), Fettfleckprobe, Teststreifen */
(function(){
'use strict';
const {esc}=MP;
const SVGNS='http://www.w3.org/2000/svg';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const T=(g,x,y)=>{ if(g) g.style.transform=`translate(${x}px,${y}px)`; };

/* ---------- Laborbuch ---------- */
function bookHTML(c,d){
  const L=c.targets;
  return `<div class="lbook card"><h3>📓 Laborbuch</h3><p class="note">Hier erscheint deine Beobachtung. Entscheide dann selbst, was sie bedeutet.</p><div class="scroll"><table><thead><tr><th>Probe</th><th>Beobachtung</th><th>Deutung</th></tr></thead><tbody>${L.map((t,i)=>{const r=d.res[i];
    return `<tr><td><b>${t.e||''} ${esc(t.n)}</b></td><td>${r?esc(r.obs):'<span class="note">noch nicht untersucht</span>'}</td><td>${r?c.deut.map((o,j)=>{const right=r.pos?0:1; let cl=''; if(r.deut!==undefined){ if(j===right&&r.deut===j)cl='right'; else if(r.deut===j)cl='wrong'; } return `<button class="choice sm ${cl}" data-deut="${i}:${j}" ${r.deut!==undefined?'disabled':''}>${o}</button>`}).join(''):''}</td></tr>`}).join('')}</tbody></table></div>
  ${(()=>{const done=L.filter((t,i)=>d.res[i]&&d.res[i].deut!==undefined), ok=done.filter((t,i)=>{const k=L.indexOf(t);return d.res[k].deut===(d.res[k].pos?0:1)}).length; return done.length===L.length?`<div class="feedback ${ok===L.length?'ok':'no'}">${ok===L.length?'🎉 Alle Deutungen stimmen – gute Forschungsarbeit!':`${ok} von ${L.length} Deutungen stimmen. Schau dir die roten noch einmal an.`}</div>`:''})()}
  <p><button class="btn alt sm" data-labreset>🔄 Labor neu starten</button></p></div>`;
}
function bindBook(el,c,ctx,remount){
  el._remount=remount; if(el._bookBound) return; el._bookBound=true;
  el.addEventListener('click',e=>{ const b=e.target.closest('[data-deut]'); const d=ctx.data();
    if(b){ const [i,j]=b.dataset.deut.split(':').map(Number); if(d.res[i]) d.res[i].deut=j; ctx.save(); el.querySelector('.lbook').outerHTML=bookHTML(c,d); return; }
    if(e.target.closest('[data-labreset]')){ d.res={}; ctx.save(); el._remount(); } });
}
function shell(c,svg){ return `${c.title?`<h3>🔬 ${c.title}</h3>`:''}<div class="lab">${svg}<div class="lab-hud"><div class="lab-step" data-step></div><div class="lab-badges" data-badges></div><div class="row" data-acts></div></div></div>`; }

/* ---------- Zeichnungen ---------- */
const gog=`<g data-act="gog" id="gog"><rect x="858" y="16" width="126" height="78" rx="16" fill="#fff" stroke="#d6dde2" stroke-width="2"/><path d="M878 48 q16 -20 38 0 q5 6 10 0 q22 -20 38 0 v13 q-19 15 -38 0 q-5 -5 -10 0 q-19 15 -38 0z" fill="#a8dcf7" stroke="#2f7fb6" stroke-width="3"/><text x="921" y="86" text-anchor="middle" font-size="13" font-weight="800" fill="#333">Schutzbrille</text></g>`;
function bottle(i,x,r){ return `<g data-act="bottle" data-r="${i}"><rect x="${x-58}" y="250" width="116" height="225" fill="transparent"/>
  <rect x="${x-50}" y="300" width="100" height="170" rx="18" fill="${r.glass||'#7a5230'}" opacity=".92"/><rect x="${x-43}" y="346" width="86" height="118" rx="12" fill="${r.col}" opacity=".9"/>
  <rect x="${x-17}" y="266" width="34" height="38" fill="${r.glass||'#7a5230'}"/><rect x="${x-40}" y="362" width="80" height="50" rx="6" fill="#fffdf6"/>
  <text x="${x}" y="381" text-anchor="middle" font-size="12.5" font-weight="800" fill="#333">${esc(r.l1||r.short||'')}</text><text x="${x}" y="398" text-anchor="middle" font-size="12" fill="#333">${esc(r.l2||'')}</text></g>
  <g class="lb-tr" id="cap${i}" data-act="cap" data-r="${i}" style="transform:translate(0px,0px)"><rect x="${x-36}" y="226" width="72" height="54" fill="transparent"/><rect x="${x-24}" y="238" width="48" height="32" rx="6" fill="${r.cap||'#2b2b2b'}"/><rect x="${x-24}" y="246" width="48" height="4" fill="rgba(255,255,255,.35)"/><rect x="${x-24}" y="256" width="48" height="4" fill="rgba(255,255,255,.2)"/></g>`; }
function holder(x){ return `<rect x="${x-16}" y="440" width="32" height="34" rx="4" fill="#9aa7ad"/><rect x="${x-22}" y="468" width="44" height="6" rx="2" fill="#7e8a90"/>`; }
function pipette(i,r,x,y){ return `<g class="lb-tr" id="pip${i}" data-act="pip" data-r="${i}" style="transform:translate(${x}px,${y}px)">
  <rect x="-24" y="-215" width="48" height="225" fill="transparent"/>
  <path d="M-6,-150 L6,-150 L6,-22 L1.6,0 L-1.6,0 L-6,-22 Z" fill="rgba(225,238,246,.9)" stroke="#8fa7b5" stroke-width="2"/>
  <rect class="pliq" x="-4.4" y="-120" width="8.8" height="100" fill="${r.col}" style="transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);transition:transform .6s"/>
  <ellipse class="bulb" cx="0" cy="-170" rx="14" ry="23" fill="${r.bulb||'#d23c2c'}" style="transform-box:fill-box;transform-origin:50% 100%"/>
  <text x="0" y="-198" text-anchor="middle" font-size="11" font-weight="800" fill="#333">${esc(r.short||'')}</text></g>`; }
function dish(i,[x,y],t){ return `<g data-act="tgt" data-i="${i}"><rect x="${x-62}" y="${y-60}" width="124" height="112" fill="transparent"/>
  <ellipse cx="${x}" cy="${y+4}" rx="60" ry="19" fill="#d7dfe3"/><ellipse cx="${x}" cy="${y}" rx="58" ry="18" fill="#fff" stroke="#cfd8dc" stroke-width="2"/>
  <text x="${x}" y="${y-4}" text-anchor="middle" font-size="40">${t.e||''}</text>
  <circle class="spot" cx="${x}" cy="${y-16}" r="15" fill="#a0612b" style="transform-box:fill-box;transform-origin:center;transform:scale(0);transition:transform .35s, fill 1.4s .5s"/>
  <text x="${x}" y="${y+40}" text-anchor="middle" font-size="14" font-weight="800" fill="#333">${esc(t.n)}</text></g>`; }
function tubeG(i,[x,ty],t){ return `<g data-act="tgt" data-i="${i}"><rect x="${x-26}" y="${ty-30}" width="52" height="200" fill="transparent"/>
  <rect x="${x-17}" y="${ty}" width="34" height="150" rx="17" fill="rgba(235,245,250,.55)" stroke="#8fa7b5" stroke-width="2"/>
  <rect class="tliq" x="${x-13}" y="${ty+106}" width="26" height="40" rx="12" fill="${t.base||'#eef5f8'}" style="transition:fill 1.8s"/>
  <rect x="${x-17}" y="${ty}" width="34" height="150" rx="17" fill="none" stroke="#8fa7b5" stroke-width="2"/></g>`; }

/* ================= Pipettier-Labor ================= */
function pipLab(el,c,ctx){
  const d=ctx.data(); d.res=d.res||{};
  const R=c.reagents, L=c.targets, tube=c.type==='tube', nR=R.length;
  const bx=R.map((r,i)=>80+i*150), rest=R.map((r,i)=>[bx[i]+74,470]);
  const x0=bx[nR-1]+150, x1=c.heat?900:985;
  const ty=c.heat?230:300;
  let P;
  if(tube){ const n=L.length, st=Math.min(86,(x1-x0)/n), s0=x0+((x1-x0)-st*(n-1))/2; P=L.map((t,i)=>[s0+i*st,ty]); }
  else { const per=Math.min(4,L.length), rows=Math.ceil(L.length/per), w=(x1-x0)/per;
    P=L.map((t,i)=>{ const r=Math.floor(i/per), k=i%per, inRow=Math.min(per,L.length-r*per), off=(per-inRow)*w/2; return [x0+off+w*(k+.5), rows===1?400:(r===0?290:432)]; }); }
  const heatSVG=c.heat?`<rect x="${x0-34}" y="${ty+190}" width="${x1-x0+68}" height="24" rx="6" fill="#3c4246"/><circle id="hled" cx="${x1+20}" cy="${ty+202}" r="6" fill="#666"/>
    <rect x="${x0-28}" y="${ty+40}" width="${x1-x0+56}" height="150" rx="10" fill="rgba(230,244,250,.45)" stroke="#8fa7b5" stroke-width="3"/>
    <rect id="bath" x="${x0-24}" y="${ty+78}" width="${x1-x0+48}" height="108" rx="8" fill="#cfe8f7" style="transition:fill 2s"/>
    <g><rect x="${x1+2}" y="${ty-40}" width="12" height="190" rx="6" fill="#fff" stroke="#999"/><rect id="therm" x="${x1+5}" y="${ty+120}" width="6" height="26" fill="#d33" style="transition:all 2s"/><text id="ttext" x="${x1-16}" y="${ty-48}" font-size="15" font-weight="800" fill="#333">20 °C</text></g>
    <g transform="translate(${x1-70},${ty-150})"><circle r="34" fill="#fff" stroke="#333" stroke-width="4"/><line id="clk" x1="0" y1="0" x2="0" y2="-26" stroke="#d33" stroke-width="4" stroke-linecap="round" style="transform-origin:0 0;transition:transform 3.6s linear"/><circle r="4" fill="#333"/><text id="ctext" y="56" text-anchor="middle" font-size="14" font-weight="800" fill="#333">0 min</text></g>`:'';
  const rack=tube?`<rect x="${x0-14}" y="${ty+98}" width="${x1-x0+28}" height="12" rx="3" fill="#b98a5a"/>`:'';
  const svg=`<svg viewBox="0 0 1000 560" role="img" aria-label="${esc(c.title||'Labor')}">${c.goggles?gog:''}${heatSVG}
    ${R.map((r,i)=>holder(rest[i][0])+bottle(i,bx[i],r)).join('')}
    <g id="rack" class="lb-tr" style="transform:translate(0px,0px)">${tube?L.map((t,i)=>tubeG(i,P[i],t)).join('')+rack:''}</g>
    ${tube?'':L.map((t,i)=>dish(i,P[i],t)).join('')}<g id="drops"></g>
    ${R.map((r,i)=>pipette(i,r,rest[i][0],rest[i][1])).join('')}</svg>`;
  el.innerHTML=shell(c,svg)+bookHTML(c,d);
  const $=s=>el.querySelector(s);
  const s={gog:!c.goggles, open:{}, held:null, fill:0, at:null, add:L.map(()=>({})), heater:false, hot:false, inBath:false, heated:false, busy:false};
  const need=r=>R[r].need||3;
  const tgtCol=(i)=>{ const res=c.react(L[i],s.add[i],s.heated); return res&&res.col; };
  // bereits untersuchte Proben wiederherstellen
  L.forEach((t,i)=>{ const r=d.res[i]; if(r&&r.col) paint(i,r.col,true); });
  function paint(i,col,instant){ const g=el.querySelector(`[data-act="tgt"][data-i="${i}"]`); if(!g||!col)return;
    if(tube){ const lq=g.querySelector('.tliq'); if(instant) lq.style.transition='none'; lq.setAttribute('y',P[i][1]+70); lq.setAttribute('height',76); lq.style.fill=col; if(instant) setTimeout(()=>lq.style.transition='fill 1.8s',50); }
    else { const sp=g.querySelector('.spot'); if(instant) sp.style.transition='none'; sp.style.transform='scale(1)'; sp.style.fill=col; if(instant) setTimeout(()=>sp.style.transition='transform .35s, fill 1.4s .5s',50); } }
  function msg(t){ $('[data-step]').innerHTML=t; }
  function hud(extra){
    const anyDone=L.every((t,i)=>d.res[i]);
    let t;
    if(!s.gog) t='① Setze zuerst die <b>Schutzbrille</b> auf (tippe auf die Brille oben rechts).';
    else if(s.held===null && !Object.values(s.open).some(Boolean)) t=`② Schraube die Flasche <b>${esc(R[0].short)}</b> auf: Tippe auf den Deckel.`;
    else if(s.held===null) t='③ Nimm die passende <b>Pipette</b> aus dem Halter (tippe auf die Pipette).';
    else if(s.fill===0) t=`④ Tauche die Pipette in die Flasche <b>${esc(R[s.held].short)}</b> und sauge Lösung auf: Tippe auf die Flasche.`;
    else if(s.at===null) t=`⑤ Tippe auf ${tube?'ein Reagenzglas':'eine Probe'}, um die Pipette darüber zu halten.`;
    else { const n=s.add[s.at][R[s.held].id]||0; t=`⑥ Drück auf die Pipette (Gummiball), um zu tropfen: <b>${n} von ${need(s.held)}</b> Tropfen auf „${esc(L[s.at].n)}“.`; }
    if(c.heat && s.gog){ const added=s.add.some(a=>Object.keys(a).length);
      if(added && !s.heated && s.held!==null && s.at!==null && s.at!=='bottle'){ t+=' <br>Wenn alle Gläser fertig sind: <b>Pipette zurücklegen</b> (Knopf unten).'; }
      if(added && !s.heated && s.held===null){ t=!s.heater?'⑦ Schalte die <b>Heizplatte</b> ein (Knopf unten).':!s.hot?'Das Wasser wird warm …':!s.inBath?'⑧ Stelle die Reagenzgläser ins <b>Wasserbad</b> (Knopf unten).':'Warten …'; }
      if(s.heated) t='✓ Das Wasserbad hat gewirkt. Trage deine Deutung im Laborbuch ein.'; }
    if(!c.heat && anyDone) t=Object.values(s.open).some(Boolean)?'✓ Alle Proben untersucht! Lege die Pipette zurück und <b>schraube die Flasche wieder zu</b>.':'✓ Fertig! Flasche ist zu. Trage deine Deutung im Laborbuch ein.';
    msg((extra?`<span style="color:#C83A2B">${extra}</span><br>`:'')+t);
    $('[data-badges]').innerHTML=`${c.goggles?`<span class="${s.gog?'on':''}">🥽 Brille ${s.gog?'auf':'fehlt'}</span>`:''}<span class="${s.held!==null?'on':''}">💧 Pipette: ${s.held!==null?s.fill+' Tropfen':'im Halter'}</span>${c.heat?`<span class="${s.hot?'on':''}">🌡️ ${s.hot?c.heat.temp:20} °C</span>`:''}`;
    const added=s.add.some(a=>Object.keys(a).length);
    $('[data-acts]').innerHTML=(s.held!==null?'<button class="btn alt sm" data-back>↩️ Pipette zurücklegen</button>':'')+(c.heat?`<button class="btn sm" data-heat ${!s.gog||s.heater?'disabled':''}>🔥 Heizplatte einschalten</button><button class="btn sm" data-bath ${!s.hot||s.inBath||!added||s.held!==null?'disabled':''}>⬇️ Reagenzgläser ins Wasserbad</button>`:'');
  }
  const pip=i=>$('#pip'+i);
  function moveTo(i,x,y){ T(pip(i),x,y); }
  function setFill(i,n){ const lq=pip(i).querySelector('.pliq'); lq.style.transform=`scaleY(${Math.max(0,n)/(c.cap||6)})`; }
  async function drop(x,y0,y1,col){ const g=$('#drops'); const cEl=document.createElementNS(SVGNS,'circle'); cEl.setAttribute('cx',x); cEl.setAttribute('cy',y0); cEl.setAttribute('r',5); cEl.setAttribute('fill',col); g.appendChild(cEl);
    if(reduce()){ cEl.remove(); return; } const t0=performance.now(); await new Promise(res=>{ const f=t=>{ const k=Math.min(1,(t-t0)/280); cEl.setAttribute('cy',y0+(y1-y0)*k*k); if(k<1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }); cEl.remove(); }
  function record(i){ if(d.res[i]) return; const r=c.react(L[i],s.add[i],s.heated); if(!r) return; d.res[i]={obs:r.obs,pos:!!r.pos,col:r.col}; ctx.save(); el.querySelector('.lbook').outerHTML=bookHTML(c,d); }
  async function act(a,ri,ti){
    if(s.busy) return;
    if(a==='gog'){ s.gog=true; const g=$('#gog'); if(g) g.style.display='none'; hud(); return; }
    if(!s.gog){ hud('Ohne Schutzbrille geht es im Labor nicht los!'); return; }
    if(a==='cap'){ if(s.held===ri && s.at==='bottle'){ hud('Die Pipette steckt noch in der Flasche.'); return; }
      s.open[ri]=!s.open[ri]; T($('#cap'+ri), s.open[ri]?-62:0, s.open[ri]?210:0); hud(); return; }
    if(a==='pip'){
      if(s.held===ri && s.at!==null && s.at!=='bottle'){ // tropfen
        const r=R[ri], key=r.id, t=s.at, cnt=s.add[t][key]||0;
        if(s.fill<=0){ hud('Die Pipette ist leer. Fülle sie in der Flasche wieder auf.'); return; }
        if(cnt>=need(ri)){ hud(`Genug! ${need(ri)} Tropfen reichen.`); return; }
        s.busy=true; const b=pip(ri).querySelector('.bulb'); b.classList.remove('sq'); void b.getBBox(); b.classList.add('sq');
        const [x,y]=P[t]; const yT=tube?y-14:y-70, yE=tube?y+108:y-16;
        await drop(x,yT,yE,r.col); s.fill--; setFill(ri,s.fill); s.add[t][key]=cnt+1;
        const col=tgtCol(t); if(col) paint(t,col);
        if(!c.heat){ const ready=c.ready?c.ready(L[t],s.add[t]):(s.add[t][key]>=need(ri)); if(ready) setTimeout(()=>record(t),1600); }
        s.busy=false; hud(); return; }
      if(s.held!==null && s.held!==ri){ moveTo(s.held,rest[s.held][0],rest[s.held][1]); setFill(s.held,0); }
      if(s.held===ri){ moveTo(ri,rest[ri][0],rest[ri][1]); s.held=null; s.fill=0; s.at=null; setFill(ri,0); hud('Pipette zurück in den Halter gestellt.'); return; }
      s.held=ri; s.fill=0; s.at=null; setFill(ri,0); moveTo(ri,rest[ri][0],330); hud(); return; }
    if(a==='bottle'){
      if(s.held===null){ hud(s.open[ri]?'Nimm zuerst die Pipette aus dem Halter.':'Die Flasche ist noch zu. Tippe auf den Deckel.'); return; }
      if(s.held!==ri){ hud('Achtung: Das ist die falsche Flasche! Jede Flasche hat ihre eigene Pipette – sonst wird die Lösung verunreinigt.'); return; }
      if(!s.open[ri]){ hud('Die Flasche ist noch zu. Tippe zuerst auf den Deckel.'); return; }
      s.busy=true; s.at='bottle'; moveTo(ri,bx[ri],446); await sleep(reduce()?0:700); const b=pip(ri).querySelector('.bulb'); b.classList.remove('sq'); void b.getBBox(); b.classList.add('sq');
      s.fill=c.cap||6; setFill(ri,s.fill); await sleep(reduce()?0:650); moveTo(ri,bx[ri],230); s.at=null; s.busy=false; hud(); return; }
    if(a==='tgt'){
      if(s.held===null){ hud('Nimm zuerst eine Pipette und fülle sie in der Flasche.'); return; }
      if(s.fill<=0){ hud('Die Pipette ist leer. Fülle sie in der Flasche wieder auf.'); return; }
      if(s.inBath){ hud('Die Reagenzgläser stehen schon im Wasserbad.'); return; }
      s.at=ti; const [x,y]=P[ti]; moveTo(ri===undefined?s.held:s.held, x, tube?y-14:y-70); hud(); return; }
  }
  el.querySelector('svg').addEventListener('click',e=>{ const g=e.target.closest('[data-act]'); if(!g)return; act(g.dataset.act, g.dataset.r!==undefined?+g.dataset.r:undefined, g.dataset.i!==undefined?+g.dataset.i:undefined); });
  el.querySelector('[data-acts]').addEventListener('click',async e=>{
    if(e.target.closest('[data-back]')){ if(s.busy||s.held===null) return; const h=s.held; moveTo(h,rest[h][0],rest[h][1]); setFill(h,0); s.held=null; s.fill=0; s.at=null; hud('Pipette zurück im Halter.'); return; }
    if(e.target.closest('[data-heat]')){ s.heater=true; $('#hled').setAttribute('fill','#ff3b1f'); $('#bath').style.fill='#f8d8c4'; const th=$('#therm'); th.setAttribute('y',ty-30); th.setAttribute('height',176); hud(); await sleep(reduce()?0:2000); s.hot=true; $('#ttext').textContent=c.heat.temp+' °C'; hud(); return; }
    if(e.target.closest('[data-bath]')){ s.inBath=true; hud(); T($('#rack'),0,52); await sleep(reduce()?0:900); $('#clk').style.transform='rotate(360deg)'; const ct=$('#ctext'); for(let m=1;m<=c.heat.min;m++){ await sleep(reduce()?0:3600/c.heat.min); ct.textContent=m+' min'; }
      s.heated=true; L.forEach((t,i)=>{ if(Object.keys(s.add[i]).length){ const col=tgtCol(i); if(col) paint(i,col); } }); await sleep(reduce()?0:1900);
      L.forEach((t,i)=>{ const ok=c.ready?c.ready(t,s.add[i],true):Object.keys(s.add[i]).length>0; if(ok) record(i); }); hud(); }
  });
  bindBook(el,c,ctx,()=>pipLab(el,c,ctx));
  hud();
}

/* ================= Fettfleckprobe ================= */
function paperLab(el,c,ctx){
  const d=ctx.data(); d.res=d.res||{}; const L=c.targets;
  const per=Math.min(4,L.length), rows=Math.ceil(L.length/per);
  const C=L.map((t,i)=>{ const r=Math.floor(i/per),k=i%per; return [420+k*150, rows===1?170:(r===0?100:240)]; });
  const B=L.map((t,i)=>[360+i*(600/Math.max(1,L.length-1||1)), 452]);
  if(L.length===1) B[0]=[650,452];
  const svg=`<svg viewBox="0 0 1000 560" role="img" aria-label="Fettfleckprobe">
    <rect id="paper" x="330" y="22" width="640" height="320" rx="6" fill="#ffffff" stroke="#cfd6da" stroke-width="2" style="transition:fill 1s"/>
    ${L.map((t,i)=>`<g data-act="circ" data-i="${i}"><circle cx="${C[i][0]}" cy="${C[i][1]}" r="50" fill="transparent"/><circle cx="${C[i][0]}" cy="${C[i][1]}" r="44" fill="none" stroke="#777" stroke-width="2" stroke-dasharray="5 5"/><circle class="spot" cx="${C[i][0]}" cy="${C[i][1]}" r="30" fill="rgba(110,120,130,.45)" style="opacity:0;transition:opacity 1.6s, fill 1.2s"/><text x="${C[i][0]}" y="${C[i][1]+64}" text-anchor="middle" font-size="16" fill="#555" font-family="Patrick Hand, cursive">${esc(t.n)}</text></g>`).join('')}
    ${L.map((t,i)=>`<g data-act="bowl" data-i="${i}" class="bowl"><rect x="${B[i][0]-40}" y="${B[i][1]-50}" width="80" height="96" fill="transparent"/><ellipse cx="${B[i][0]}" cy="${B[i][1]+8}" rx="36" ry="13" fill="#e2e8eb" stroke="#c3cdd2" stroke-width="2"/><text x="${B[i][0]}" y="${B[i][1]}" text-anchor="middle" font-size="34">${t.e||''}</text><text x="${B[i][0]}" y="${B[i][1]+36}" text-anchor="middle" font-size="12" font-weight="800" fill="#333">${esc(t.n)}</text></g>`).join('')}
    <g data-act="dry"><rect x="40" y="40" width="230" height="120" rx="18" fill="#fff" stroke="#d6dde2" stroke-width="2"/><text x="100" y="118" font-size="62">💨</text><text x="190" y="92" font-size="18" font-weight="800" fill="#333" text-anchor="middle">Föhn</text><text x="190" y="116" font-size="13" fill="#555" text-anchor="middle">trocknen</text><g id="air" opacity="0"><path d="M280 80 q20 -10 40 0 t40 0" stroke="#7ab" stroke-width="4" fill="none"/><path d="M280 110 q20 -10 40 0 t40 0" stroke="#7ab" stroke-width="4" fill="none"/></g></g>
    <g data-act="lamp"><rect x="40" y="190" width="230" height="120" rx="18" fill="#fff" stroke="#d6dde2" stroke-width="2"/><text x="96" y="270" font-size="62">💡</text><text x="190" y="242" font-size="18" font-weight="800" fill="#333" text-anchor="middle">Lampe</text><text x="190" y="266" font-size="13" fill="#555" text-anchor="middle">gegen das Licht</text></g>
    <g id="spatel" style="opacity:0"><rect x="60" y="350" width="170" height="70" rx="16" fill="#fff" stroke="#d6dde2" stroke-width="2"/><text x="80" y="396" font-size="15" font-weight="800" fill="#333">Spatel:</text><text id="spe" x="170" y="400" font-size="34">·</text></g>
  </svg>`;
  el.innerHTML=shell(c,svg)+bookHTML(c,d);
  const $=q=>el.querySelector(q);
  const s={held:null,wet:{},dry:{},lit:false,busy:false};
  const spot=i=>el.querySelector(`[data-act="circ"][data-i="${i}"] .spot`);
  L.forEach((t,i)=>{ if(d.res[i]){ s.dry[i]=1; const sp=spot(i); sp.style.transition='none'; if(t.fat){ sp.style.opacity=1; sp.style.fill='rgba(255,244,200,.95)'; } } });
  function hud(extra){ let t;
    const nWet=Object.keys(s.wet).length, nDry=Object.keys(s.dry).length;
    if(s.held!==null) t=`② Reibe die Probe auf den Kreis „${esc(L[s.held].n)}“: Tippe auf den passenden Kreis.`;
    else if(nWet+nDry<L.length) t='① Nimm mit dem Spatel eine Probe: Tippe auf eine Schale unten.';
    else if(nWet) t='③ Alle Proben sind auf dem Papier. Trockne das Papier mit dem <b>Föhn</b>.';
    else if(!s.lit) t='④ Halte das Papier <b>gegen das Licht</b> (tippe auf die Lampe) und beobachte genau.';
    else t='✓ Schau dir die Flecken an und trage deine Deutung im Laborbuch ein.';
    $('[data-step]').innerHTML=(extra?`<span style="color:#C83A2B">${extra}</span><br>`:'')+t;
    $('[data-badges]').innerHTML=`<span class="${nWet+nDry===L.length?'on':''}">📄 ${nWet+nDry} von ${L.length} aufgetragen</span><span class="${nDry&&!nWet?'on':''}">💨 ${nWet?'noch feucht':nDry?'trocken':'–'}</span><span class="${s.lit?'on':''}">💡 ${s.lit?'Licht an':'Licht aus'}</span>`; }
  async function act(a,i){ if(s.busy) return;
    if(a==='bowl'){ s.held=i; $('#spatel').style.opacity=1; $('#spe').textContent=L[i].e||'•'; el.querySelectorAll('.bowl').forEach((b,k)=>b.style.opacity=k===i?1:.55); hud(); return; }
    if(a==='circ'){ if(s.held===null){ hud('Nimm zuerst mit dem Spatel eine Probe aus einer Schale.'); return; }
      if(i!==s.held){ hud('Falscher Kreis! Schau auf die Beschriftung.'); return; }
      s.busy=true; const sp=spot(i); sp.style.transition='opacity .4s'; sp.style.fill='rgba(110,120,130,.45)'; sp.style.opacity=1;
      const g=el.querySelector(`[data-act="circ"][data-i="${i}"]`); if(!reduce()){ for(const dx of [6,-6,5,-5,0]){ g.style.transform=`translate(${dx}px,0)`; await sleep(70); } }
      s.wet[i]=1; delete s.dry[i]; s.held=null; s.lit=false; $('#paper').style.fill='#ffffff'; $('#spatel').style.opacity=0; el.querySelectorAll('.bowl').forEach(b=>b.style.opacity=1); s.busy=false; hud(); return; }
    if(a==='dry'){ if(!Object.keys(s.wet).length){ hud('Es ist nichts feucht – trage zuerst Proben auf.'); return; }
      s.busy=true; $('#air').setAttribute('opacity',1); await sleep(reduce()?0:1500); $('#air').setAttribute('opacity',0);
      Object.keys(s.wet).forEach(k=>{ const sp=spot(k); sp.style.transition='opacity 1.6s, fill 1.2s'; if(L[k].fat){ sp.style.fill='rgba(255,244,200,.95)'; } else sp.style.opacity=0; s.dry[k]=1; delete s.wet[k]; });
      s.busy=false; hud(); return; }
    if(a==='lamp'){ if(Object.keys(s.wet).length){ hud('Das Papier ist noch feucht. Erst föhnen!'); return; } if(!Object.keys(s.dry).length){ hud('Auf dem Papier ist noch nichts.'); return; }
      s.lit=!s.lit; $('#paper').style.fill=s.lit?'#e4e4dc':'#ffffff';
      Object.keys(s.dry).forEach(k=>{ const sp=spot(k); if(L[k].fat) sp.style.fill=s.lit?'rgba(255,253,235,1)':'rgba(255,244,200,.95)'; });
      if(s.lit){ Object.keys(s.dry).forEach(k=>{ if(!d.res[k]){ d.res[k]={obs:L[k].fat?'Durchscheinender Fleck bleibt':'Kein Fleck mehr zu sehen',pos:!!L[k].fat}; } }); ctx.save(); el.querySelector('.lbook').outerHTML=bookHTML(c,d); }
      hud(); return; } }
  el.querySelector('svg').addEventListener('click',e=>{ const g=e.target.closest('[data-act]'); if(!g)return; act(g.dataset.act, g.dataset.i!==undefined?+g.dataset.i:undefined); });
  bindBook(el,c,ctx,()=>paperLab(el,c,ctx)); hud();
}

/* ================= Teststreifen ================= */
function stripLab(el,c,ctx){
  const d=ctx.data(); d.res=d.res||{}; const L=c.targets;
  const x0=330,x1=980, st=(x1-x0)/L.length, CX=L.map((t,i)=>x0+st*(i+.5));
  const svg=`<svg viewBox="0 0 1000 560" role="img" aria-label="Teststreifen">
    <g data-act="box"><rect x="60" y="250" width="150" height="220" rx="14" fill="#f4f6f8" stroke="#9aa7ad" stroke-width="3"/><rect x="74" y="300" width="122" height="120" rx="8" fill="#fff"/><text x="135" y="324" text-anchor="middle" font-size="15" font-weight="800" fill="#333">${esc(c.boxLabel||'Protein-Test')}</text>
      <rect x="86" y="340" width="40" height="28" fill="${c.neg}" stroke="#999"/><rect x="144" y="340" width="40" height="28" fill="${c.pos}" stroke="#999"/><text x="106" y="388" text-anchor="middle" font-size="12" fill="#333">kein</text><text x="164" y="388" text-anchor="middle" font-size="12" fill="#333">${esc(c.posLabel||'Eiweiß')}</text>
      <rect x="60" y="180" width="150" height="80" fill="transparent"/></g>
    <g id="lid" class="lb-tr" data-act="lid" style="transform:translate(0px,0px)"><rect x="50" y="226" width="170" height="40" rx="10" fill="#3a7bd5"/><rect x="50" y="216" width="170" height="60" fill="transparent"/></g>
    ${L.map((t,i)=>`<g data-act="cup" data-i="${i}"><rect x="${CX[i]-50}" y="250" width="100" height="225" fill="transparent"/><path d="M${CX[i]-40} 340 L${CX[i]-36} 470 L${CX[i]+36} 470 L${CX[i]+40} 340" fill="rgba(235,245,250,.5)" stroke="#8fa7b5" stroke-width="3"/><rect x="${CX[i]-35}" y="${400}" width="70" height="66" fill="${t.col||'#eef5f8'}"/><text x="${CX[i]}" y="330" text-anchor="middle" font-size="30">${t.e||''}</text><text x="${CX[i]}" y="500" text-anchor="middle" font-size="14" font-weight="800" fill="#333">${esc(t.n)}</text><g class="res" style="opacity:0"><rect x="${CX[i]-7}" y="200" width="14" height="70" fill="#fff" stroke="#bbb"/><rect class="pad" x="${CX[i]-7}" y="252" width="14" height="16" fill="${c.neg}"/></g></g>`).join('')}
    <g id="strip" class="lb-tr" style="transform:translate(135px,150px);opacity:0"><rect x="-8" y="-60" width="16" height="130" fill="#fff" stroke="#aaa"/><rect id="pad" x="-8" y="50" width="16" height="18" fill="${c.neg}" style="transition:fill 1.2s"/></g>
  </svg>`;
  el.innerHTML=shell(c,svg)+bookHTML(c,d);
  const $=q=>el.querySelector(q);
  const s={open:false,strip:false,busy:false};
  L.forEach((t,i)=>{ if(d.res[i]){ const g=el.querySelector(`[data-act="cup"][data-i="${i}"] .res`); g.style.opacity=1; g.querySelector('.pad').setAttribute('fill',t.prot?c.pos:c.neg); } });
  function hud(extra){ let t;
    if(!s.open) t='① Öffne die <b>Teststreifen-Dose</b>: Tippe auf den blauen Deckel.';
    else if(!s.strip) t=L.every((x,i)=>d.res[i])?'✓ Alle Proben getestet. Schließe die Dose und trage deine Deutung ein.':'② Nimm einen neuen <b>Teststreifen</b> aus der Dose (tippe auf die Dose).';
    else t='③ Tauche den Streifen kurz in eine Probe: Tippe auf ein Becherglas.';
    $('[data-step]').innerHTML=(extra?`<span style="color:#C83A2B">${extra}</span><br>`:'')+t;
    $('[data-badges]').innerHTML=`<span class="${s.open?'on':''}">🧪 Dose ${s.open?'offen':'zu'}</span><span class="${s.strip?'on':''}">📏 ${s.strip?'Streifen in der Hand':'kein Streifen'}</span>`; }
  async function act(a,i){ if(s.busy) return;
    if(a==='lid'){ s.open=!s.open; T($('#lid'),s.open?-30:0,s.open?240:0); hud(); return; }
    if(a==='box'){ if(!s.open){ hud('Die Dose ist noch zu.'); return; } if(s.strip){ hud('Du hast schon einen Streifen in der Hand.'); return; }
      s.strip=true; const g=$('#strip'); g.style.transition='none'; T(g,135,150); $('#pad').setAttribute('fill',c.neg); g.style.opacity=1; void g.getBBox(); g.style.transition=''; hud(); return; }
    if(a==='cup'){ if(!s.strip){ hud('Nimm zuerst einen Teststreifen aus der Dose.'); return; }
      if(d.res[i]){ hud('Diese Probe hast du schon getestet.'); return; }
      s.busy=true; const g=$('#strip'); T(g,CX[i],250); await sleep(reduce()?0:750); T(g,CX[i],370); await sleep(reduce()?0:700); T(g,CX[i],200); await sleep(reduce()?0:600);
      for(let k=30;k>=0;k-=5){ $('[data-step]').innerHTML=`⏳ ${k} Sekunden warten …`; await sleep(reduce()?0:260); }
      $('#pad').setAttribute('fill',L[i].prot?c.pos:c.neg); await sleep(reduce()?0:1300);
      g.style.opacity=0; const rg=el.querySelector(`[data-act="cup"][data-i="${i}"] .res`); rg.style.opacity=1; rg.querySelector('.pad').setAttribute('fill',L[i].prot?c.pos:c.neg);
      d.res[i]={obs:L[i].prot?(c.posObs||'Testfeld färbt sich grün'):(c.negObs||'Testfeld bleibt gelb'),pos:!!L[i].prot}; ctx.save(); el.querySelector('.lbook').outerHTML=bookHTML(c,d);
      s.strip=false; s.busy=false; hud(); return; } }
  el.querySelector('svg').addEventListener('click',e=>{ const g=e.target.closest('[data-act]'); if(!g)return; act(g.dataset.act, g.dataset.i!==undefined?+g.dataset.i:undefined); });
  bindBook(el,c,ctx,()=>stripLab(el,c,ctx)); hud();
}

MP.block('lab',{
  html:()=>'<div class="labmount"></div>',
  mount:(el,c,ctx)=>{ const m=el.querySelector('.labmount'); (c.mode==='paper'?paperLab:c.mode==='strip'?stripLab:pipLab)(m,c,ctx); }
});
})();
