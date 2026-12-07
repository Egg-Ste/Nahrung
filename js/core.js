/* Mission Pausenbrot – Kern: Codewörter, Stunden, Bausteine, Heftseiten */
(function(){
'use strict';
const MP = window.MP = {};

/* ===== Einstellungen für die Lehrkraft ===== */
MP.cfg = {
  PIN: '6202',              // PIN für den Bereich „Für Lehrkräfte“
  OFFEN_BIS: 0,             // alle Stunden bis zu dieser Nummer sind ohne Codewort offen (0 = alle gesperrt)
  FREISCHALTUNG_STUNDEN: 0, // 0 = Freischaltung bleibt auf dem iPad; z. B. 2 = nach 2 Stunden wieder gesperrt (wenn Klassen iPads teilen)
  KLASSEN: ['Gruppe 1','Gruppe 2'], // Namen der Lerngruppen für die Baum-Tafel
  TAFEL_URL: 'https://ogqvuqzimfizmaoruseo.supabase.co',          // Baum-Tafel: Project URL aus Supabase, z. B. 'https://abcd1234.supabase.co' (leer = Tafel aus)
  TAFEL_KEY: 'sb_publishable_NHqQOfhovONGW3fdkDpCEA_58PNPLDe'           // Baum-Tafel: „publishable“ bzw. „anon public“ Key aus Supabase
};
/* ========================================== */

MP.themen = {
  A:{lab:'Thema A', name:'Nahrung untersuchen', col:'#FFD65C'},
  B:{lab:'Thema B', name:'Gesund essen', col:'#F7A98B'},
  C:{lab:'Thema C', name:'Der Weg der Nahrung', col:'#86D3BB'},
  Z:{lab:'Abschluss', name:'Mission erfüllt', col:'#C9B8F0'}
};
MP.lessons = [];
MP.lesson = d => { MP.lessons[d.n-1] = d; };
MP.scenes = {};

const $ = (s,r=document)=>r.querySelector(s), $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
MP.$=$; MP.$$=$$; MP.esc=esc;
const store = {
  get(k,d){ try{ const r=localStorage.getItem(k); return r?JSON.parse(r):d }catch(e){ return d } },
  set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)) }catch(e){} },
  del(k){ try{ localStorage.removeItem(k) }catch(e){} }
};
MP.store = store;
function rng(seed){ let s=(seed>>>0)||1; return ()=>{ s^=s<<13; s>>>=0; s^=s>>17; s^=s<<5; s>>>=0; return s/4294967296 } }
function hash(str){ let h=2166136261; for(const ch of String(str)){ h^=ch.charCodeAt(0); h=Math.imul(h,16777619) } return h>>>0 }
function shuffle(arr,seed){ const r=rng(seed), a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a }
MP.shuffle=shuffle; MP.hash=hash;

/* ---------- App-Zustand + Freischaltung ---------- */
const APPKEY='mp3-app';
let A = Object.assign({tab:'start', unlocked:{}, teacher:false}, store.get(APPKEY,{}));
const saveApp = ()=>store.set(APPKEY,A);
MP.isTeacher = ()=>!!A.teacher;
function isOpen(n){
  if(A.teacher || n<=MP.cfg.OFFEN_BIS) return true;
  const t=A.unlocked[n]; if(!t) return false;
  const h=MP.cfg.FREISCHALTUNG_STUNDEN; if(!h) return true;
  return Date.now()-t < h*3600e3;
}
const norm = t => String(t).trim().toUpperCase().replace(/Ä/g,'AE').replace(/Ö/g,'OE').replace(/Ü/g,'UE').replace(/ß/g,'SS').replace(/[^A-Z0-9]/g,'');
const CIPHER = {A:'🍎',B:'🍌',C:'🥕',D:'🥚',E:'🍓',F:'🐟',G:'🥒',H:'🍯',I:'🍦',J:'🧃',K:'🥝',L:'🍋',M:'🥛',N:'🥜',O:'🍩',P:'🍐',Q:'🧀',R:'🍚',S:'🥨',T:'🍅',U:'🍇',V:'🥦',W:'🍉',X:'🥥',Y:'🍪',Z:'🍕'};

/* ---------- Stunden-Zustand ---------- */
const LS={};
function lstate(n){ if(!LS[n]) LS[n]=Object.assign({step:0,b:{}}, store.get('mp3-s'+n,{})); return LS[n]; }
function lsave(n){ store.set('mp3-s'+n, LS[n]); if(MP.onSave) try{ MP.onSave(n) }catch(e){} }
MP.state=lstate; MP.save=lsave;

/* ---------- Bausteine ---------- */
const BLOCKS={};
MP.block = (type,impl)=>{ BLOCKS[type]=impl; };
let CUR=null; // {n, def, st, cleanups}
function mkctx(i,k,cfg){
  const id=(cfg && !Array.isArray(cfg) && cfg.key) || `b${i}_${k}`;
  const st=CUR.st, n=CUR.n;
  return {id, n, lesson:CUR.def, st,
    data:()=> (st.b[id]=st.b[id]||{}),
    get:(key)=> st.b[key]||{},
    save:()=>lsave(n),
    cleanup:fn=>CUR.cleanups.push(fn)};
}
function cleanup(){ if(CUR){ CUR.cleanups.forEach(f=>{try{f()}catch(e){}}); CUR.cleanups=[]; } }
function rerender(el,type,c,ctx){ el.innerHTML=BLOCKS[type].html(c,ctx); }
MP.rerender=rerender;

/* ---------- Tabs, Start, Sperre ---------- */
function renderTabs(){
  const t=$('#tabs');
  t.innerHTML=`<button data-tab="start" class="${A.tab==='start'?'on':''}">Start</button>`+
    MP.lessons.map(l=>{const o=isOpen(l.n);return `<button data-tab="stunde-${l.n}" class="${A.tab==='stunde-'+l.n?'on':''} ${o?'':'locked'}" title="${esc(l.title)}">${o?'':'🔒 '}Stunde ${l.n}</button>`}).join('');
  const b=$('#tabs .on'); if(b) b.scrollIntoView({inline:'center',block:'nearest'});
}
function heroArt(){ return `<div class="lunch" aria-hidden="true"><div class="lid"></div><div class="tray"><span class="it">🍞</span><span class="it">🧀</span><span class="it">🍎</span><span class="it">🥒</span><span class="it">🥛</span></div></div>`; }
function renderStart(main){
  const open=MP.lessons.filter(l=>isOpen(l.n)).map(l=>l.n);
  const next=open.length?Math.max(...open):1;
  main.innerHTML=`<section class="hero"><div><span class="kicker">Biologie · Klasse 6</span><h1>Mission Pausenbrot</h1>
  <p class="lead">Was steckt in deinem Essen? Was ist gesund? Und was macht dein Körper mit der Nahrung? Jede Stunde knackst du ein neues Codewort und erforschst ein neues Kapitel – mit Labor, Spielen, 3D-Modellen und deiner eigenen Heftseite.</p>
  <button class="btn big" data-tab="stunde-${next}">${open.length?'Weiter zu Stunde '+next:'Stunde 1 entschlüsseln'} →</button></div>${heroArt()}</section>
  <div class="how"><div><b>🔐 Codewort knacken</b>Jede Stunde ist verschlossen. Entschlüssle das Codewort deiner Lehrerin.</div><div><b>🔬 Entdecken & forschen</b>Wissensbausteine, Labor, Spiele und 3D-Modelle.</div><div><b>📒 Heftseite gestalten</b>Am Ende jeder Stunde füllst du deine Heftseite aus und speicherst sie in GoodNotes.</div></div>
  <h2>Eure Mission</h2><div class="themen">${Object.keys(MP.themen).map(k=>{const th=MP.themen[k];const ls=MP.lessons.filter(l=>l.th===k);if(!ls.length)return '';
    return `<section class="thema" style="--tc:${th.col}"><header><small>${th.lab}</small><b>${th.name}</b></header><ul>${ls.map(l=>{const o=isOpen(l.n);return `<li><button class="srow ${o?'':'locked'}" data-tab="stunde-${l.n}"><span class="num">${o?l.n:'🔒'}</span><span><b>${esc(l.title)}</b><span class="st">Stunde ${l.n} · ${o?'offen':'verschlossen'}</span></span></button></li>`}).join('')}</ul></section>`}).join('')}</div>
  ${teacherPanel()}`;
}
function teacherPanel(){
  const inner = A.teacher ? `<p><b>Lehrkraft-Modus aktiv.</b> Auf diesem Gerät sind alle Stunden offen, in jeder Stunde stehen oben Hinweise zu Ablauf und Material, und auf den Heftseiten gibt es „Lösung einsetzen“.</p>
  <h3>Codewörter</h3><div class="scroll"><table class="codes"><thead><tr><th>Std.</th><th>Titel</th><th>Codewort</th><th></th></tr></thead><tbody>${MP.lessons.map(l=>`<tr><td>${l.n}</td><td>${esc(l.title)}</td><td><b>${l.code}</b></td><td><button class="btn alt sm" data-cipher="${l.n}">Geheimschrift zeigen</button></td></tr>`).join('')}</tbody></table></div>
  <p class="note">Vorsicht am Beamer: Diese Tabelle zeigt die Codewörter. „Geheimschrift zeigen“ blendet nur die verschlüsselte Version groß ein – die SuS entschlüsseln sie mit dem Decoder auf ihrem Sperrbildschirm.</p>
  ${MP.tafelPanel?MP.tafelPanel():''}
  <p class="note">Einstellungen ganz oben in <code>js/core.js</code>: <code>OFFEN_BIS</code> (Stunden ohne Codewort) und <code>FREISCHALTUNG_STUNDEN</code> (0 = bleibt offen; z. B. 2 = nach 2 Stunden wieder verschlossen, falls sich Klassen iPads teilen).</p>
  <div class="row"><button class="btn alt" id="t-off">Lehrkraft-Modus beenden</button><button class="btn alt" id="reset-unlock">Freischaltungen auf diesem Gerät löschen</button><button class="btn alt" id="reset-all">Alle Antworten auf diesem Gerät löschen</button></div>`
  : `<p>Lehrkraft-PIN eingeben:</p><div class="row"><input id="pin" class="inp" type="password" inputmode="numeric" autocomplete="off" aria-label="PIN"><button class="btn" id="pin-go">Öffnen</button></div><p id="pin-out" class="note"></p>`;
  return `<details class="card teacher" id="teacher" ${A.teacher?'open':''}><summary>Für Lehrkräfte</summary>${inner}</details>`;
}
function renderLock(main,n){
  const l=MP.lessons[n-1], th=MP.themen[l.th];
  main.innerHTML=`<div class="lockwrap"><div class="card lockcard"><div class="lockicon">🔐</div><span class="kicker" style="background:${th.col}">Stunde ${n} · ${th.lab}: ${th.name}</span><h1>${esc(l.title)}</h1>
  <p>Diese Stunde ist noch verschlossen. <b>Entschlüssle das Codewort</b> und gib es hier ein!</p>
  <div class="row center"><input id="code" class="inp" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Codewort"><button class="btn" id="unlock">Öffnen</button></div>
  <p id="code-out" class="code-out"></p>
  <div class="decoder"><h3>🔎 Geheimschrift-Decoder</h3><p class="note">Jedes Bild steht für einen Buchstaben.</p><div class="dec-grid">${Object.entries(CIPHER).map(([k,v])=>`<div><span>${v}</span><b>${k}</b></div>`).join('')}</div></div></div></div>`;
  const go=()=>{const v=norm($('#code').value);
    if(v && v===norm(l.code)){ A.unlocked[n]=Date.now(); saveApp(); confetti(); show('stunde-'+n); }
    else { $('#code-out').textContent='Das ist nicht das richtige Codewort. Prüfe deine Entschlüsselung!'; const c=$('.lockcard'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }};
  $('#unlock').onclick=go; $('#code').onkeydown=e=>{ if(e.key==='Enter') go(); };
}
function confetti(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const d=document.createElement('div'); d.className='confetti';
  const cols=['#FFD65C','#E9512F','#1F6F5C','#4EA3E0','#E0607E','#6DAE58'];
  for(let i=0;i<60;i++){ const s=document.createElement('i'); s.style.left=Math.random()*100+'%'; s.style.background=cols[i%cols.length]; s.style.animationDelay=Math.random()*.5+'s'; s.style.transform=`rotate(${Math.random()*180}deg)`; d.appendChild(s); }
  document.body.appendChild(d); setTimeout(()=>d.remove(),2400);
}
MP.confetti=confetti;
function showCipher(n){
  const l=MP.lessons[n-1], ov=$('#overlay'); ov.hidden=false;
  ov.innerHTML=`<div class="ov-card"><span class="kicker">Stunde ${n} · Geheimes Codewort</span><div class="cipher">${[...l.code].map(ch=>`<span>${CIPHER[ch]||ch}</span>`).join('')}</div>
  <p><b>Entschlüsselt das Codewort mit dem Decoder auf eurem Sperrbildschirm!</b></p><p class="ov-sol" hidden>${l.code}</p>
  <div class="row center"><button class="btn alt" id="ov-solve">Lösung zeigen</button><button class="btn" id="ov-close">Schließen</button></div></div>`;
}

/* ---------- Stunde ausführen ---------- */
function runLesson(main,n){
  const def=MP.lessons[n-1], st=lstate(n), th=MP.themen[def.th];
  CUR={n,def,st,cleanups:[]};
  main.innerHTML=`<div class="lesson" style="--tc:${th.col}"><div class="lhead"><span class="kicker" style="background:${th.col}">Stunde ${n} · ${th.lab}: ${th.name}</span><h1>${esc(def.title)}</h1></div>
  ${A.teacher&&def.teacher?`<details class="tnote"><summary>👩‍🏫 Für Lehrkräfte: Ablauf und Material</summary>${def.teacher}</details>`:''}
  <nav class="steps" id="steps" aria-label="Schritte"></nav><div class="stepbox" id="stepbox"></div></div>
  <div class="stepnav"><button class="btn alt" id="prev">← Zurück</button><button class="btn" id="next">Weiter →</button></div>`;
  goStep(Math.min(st.step||0, def.steps.length-1), true);
}
function goStep(i, first){
  const {def,st,n}=CUR; i=Math.max(0,Math.min(i,def.steps.length-1)); st.step=i; lsave(n);
  cleanup();
  const step=def.steps[i];
  $('#steps').innerHTML=def.steps.map((s,j)=>`<button data-step="${j}" class="${j===i?'on':j<i?'done':''}">${j+1}. ${esc(s.label)}</button>`).join('');
  const box=$('#stepbox');
  let h='';
  if(i>0 && !step.noFrage && !step.blocks.some(b=>b[0]==='frage')) h+=`<div class="frage mini"><small>Stundenfrage</small><strong>${esc(def.frage)}</strong></div>`;
  if(step.kicker) h+=`<span class="kicker">${step.kicker}</span>`;
  if(step.title) h+=`<h2>${step.title}</h2>`;
  if(step.intro) h+=`<p class="lead">${step.intro}</p>`;
  step.blocks.forEach((b,k)=>{ const [type,cfg]=b; const impl=BLOCKS[type]; if(!impl){console.warn('Baustein fehlt',type);return}
    const ctx=mkctx(i,k,cfg); let inner=''; try{ inner=impl.html(cfg||{},ctx) }catch(e){ console.error(e); inner='<p class="note">Fehler beim Laden dieses Bausteins.</p>' }
    h+=`<div class="blk blk-${type}" data-blk="${i}_${k}">${inner}</div>`; });
  box.innerHTML=h; box.classList.remove('stepbox'); void box.offsetWidth; box.classList.add('stepbox');
  step.blocks.forEach((b,k)=>{ const impl=BLOCKS[b[0]]; if(impl&&impl.mount){ const ctx=mkctx(i,k,b[1]); try{ impl.mount(box.querySelector(`[data-blk="${i}_${k}"]`), b[1]||{}, ctx) }catch(e){ console.error(e) } } });
  $('#prev').style.visibility=i?'visible':'hidden';
  const nx=$('#next'); nx.style.visibility=i<def.steps.length-1?'visible':'hidden';
  const nlab=(def.steps[i+1]||{}).label||''; nx.textContent=nlab==='Heftseite'?'Zur Heftseite →':nlab.includes('Baum')?'Zu meinem Baum 🌳 →':'Weiter →';
  const on=$('#steps .on'); if(on) on.scrollIntoView({inline:'center',block:'nearest'});
  if(!first) window.scrollTo(0,0);
  if(MP.afterStep) try{ MP.afterStep(n,i) }catch(e){}
}
MP.goStep=i=>goStep(i);

function show(tab){
  if(!/^(start|stunde-\d+)$/.test(tab||'')) tab='start';
  const n=tab==='start'?0:+tab.split('-')[1];
  if(n>MP.lessons.length) tab='start';
  cleanup(); CUR=null;
  A.tab=tab; saveApp();
  if(location.hash!=='#'+tab){ try{ history.replaceState(null,'','#'+tab) }catch(e){} }
  const main=$('#main');
  if(tab==='start') renderStart(main);
  else if(!isOpen(n)) renderLock(main,n);
  else runLesson(main,n);
  renderTabs(); window.scrollTo(0,0);
  if(MP.afterShow) try{ MP.afterShow(tab, isOpen(n)?n:0) }catch(e){}
}
MP.show=show;

/* ---------- globale Klicks ---------- */
function onClick(e){
  const t=e.target.closest('button'); if(!t) return;
  if(t.dataset.tab){ show(t.dataset.tab); return; }
  if(t.dataset.step!==undefined && t.parentElement && t.parentElement.id==='steps'){ goStep(+t.dataset.step); return; }
  if(t.id==='prev' && CUR){ goStep(CUR.st.step-1); return; }
  if(t.id==='next' && CUR){ goStep(CUR.st.step+1); return; }
  if(t.dataset.cipher){ showCipher(+t.dataset.cipher); return; }
  if(t.id==='ov-close'){ $('#overlay').hidden=true; $('#overlay').innerHTML=''; return; }
  if(t.id==='ov-solve'){ $('.ov-sol').hidden=false; return; }
  if(t.id==='pin-go'){ if($('#pin').value.trim()===MP.cfg.PIN){ A.teacher=true; saveApp(); show('start'); } else { $('#pin-out').textContent='Falsche PIN.'; } return; }
  if(t.id==='t-off'){ A.teacher=false; saveApp(); show('start'); return; }
  if(t.id==='reset-unlock'){ A.unlocked={}; saveApp(); show('start'); return; }
  if(t.id==='reset-all'){ MP.lessons.forEach(l=>{ store.del('mp3-s'+l.n); delete LS[l.n]; }); if(MP.onResetAll) MP.onResetAll(); show('start'); return; }
}
MP.init=()=>{
  document.addEventListener('click',onClick);
  document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.id==='pin') $('#pin-go').click(); });
  addEventListener('hashchange',()=>{ const h=location.hash.slice(1); if(h&&h!==A.tab) show(h); });
  show(location.hash.slice(1)||A.tab||'start');
};

/* =================== BAUSTEINE =================== */
const val=(c,ctx)=>typeof c==='function'?c(ctx):c;
MP.block('html',{html:(c,ctx)=>val(c,ctx)});
MP.block('custom',{html:(c,ctx)=>c.html(ctx), mount:(el,c,ctx)=>{ if(c.mount) c.mount(el,ctx); }});
MP.block('frage',{html:(c,ctx)=>`<div class="frage"><small>${c.label||'Unsere Stundenfrage'}</small><strong>${esc(c.text||ctx.lesson.frage)}</strong></div>`});
MP.block('auftrag',{html:c=>`<div class="card auftrag"><span class="tag">${c.nr?'Arbeitsauftrag '+c.nr:(c.tag||'Arbeitsauftrag')}</span><p>${c.text}</p></div>`});
MP.block('info',{html:c=>`<div class="card info" style="--ic:${c.col||'var(--tc)'}">${c.t?`<h3>${c.t}</h3>`:''}${c.x}</div>`});

MP.block('wissen',{
  html:(c,ctx)=>{const d=ctx.data(), seen=d.seen||{}, k=Object.keys(seen).length;
    return `${c.title?`<h3>${c.title}</h3>`:''}<p class="wcount">🧩 <span data-wc>${k}</span> von ${c.items.length} Wissensbausteinen entdeckt</p>
    <div class="wgrid">${c.items.map((it,i)=>`<button class="wb ${seen[i]?'open':''}" data-wi="${i}" style="--wc:${it.col||'var(--tc)'}"><span class="wb-ic">${it.ic||'💡'}</span><span class="wb-t">${it.t}</span><span class="wb-x">${it.x}</span><span class="wb-hint">Tippen zum Entdecken</span></button>`).join('')}</div>
    ${k===c.items.length?'<div class="feedback ok">✓ Alle Wissensbausteine entdeckt!</div>':''}`},
  mount:(el,c,ctx)=>{ el.addEventListener('click',e=>{const b=e.target.closest('[data-wi]'); if(!b||b.classList.contains('open'))return; const d=ctx.data(); d.seen=d.seen||{}; d.seen[b.dataset.wi]=1; ctx.save(); b.classList.add('open'); const k=Object.keys(d.seen).length; el.querySelector('[data-wc]').textContent=k; if(k===c.items.length) el.insertAdjacentHTML('beforeend','<div class="feedback ok">✓ Alle Wissensbausteine entdeckt!</div>'); }); }
});

MP.block('text',{
  html:(c,ctx)=>`${c.label?`<h3>${c.label}</h3>`:''}<textarea class="ta" style="min-height:${c.h||110}px" placeholder="${esc(c.ph||'')}">${esc(ctx.data().v||'')}</textarea>`,
  mount:(el,c,ctx)=>{ const t=el.querySelector('textarea'); t.addEventListener('input',()=>{ ctx.data().v=t.value; ctx.save(); }); }
});

MP.block('hilfen',{
  html:(c,ctx)=>{const o=ctx.data().o||0; return `<div class="hilfen">${c.map(([t,x],i)=>`<details class="hilfe ${i>o?'locked':''}" data-h="${i}"><summary>💡 Hilfe ${i+1}: ${t}</summary><div>${x}</div></details>`).join('')}</div>`},
  mount:(el,c,ctx)=>{ el.querySelectorAll('details').forEach(dt=>dt.addEventListener('toggle',()=>{ if(!dt.open)return; const i=+dt.dataset.h, d=ctx.data(); if((d.o||0)<i+1){ d.o=i+1; ctx.save(); const nx=el.querySelector(`[data-h="${i+1}"]`); if(nx) nx.classList.remove('locked'); } })); }
});

MP.block('sprint',{
  html:(c,ctx)=>`<div class="sprint"><h3>🏃 Schon fertig?</h3><p>${c.text}</p>${c.extra||''}${c.noText?'':`<textarea class="ta" style="min-height:${c.h||90}px">${esc(ctx.data().v||'')}</textarea>`}${c.loes?`<details class="loes"><summary>Lösungsvorschlag zeigen</summary><p>${c.loes}</p></details>`:''}</div>`,
  mount:(el,c,ctx)=>{ const t=el.querySelector('textarea'); if(t) t.addEventListener('input',()=>{ ctx.data().v=t.value; ctx.save(); }); }
});

MP.block('quiz',{
  html:(c,ctx)=>{const d=ctx.data(), a=d.a||{}; const n=Object.keys(a).length, ok=c.qs.filter((q,i)=>a[i]===q.a).length;
    return `${c.title?`<h3>${c.title}</h3>`:''}${c.qs.map((q,i)=>{const done=a[i]!==undefined;return `<div class="qcard"><p class="qq">${i+1}. ${q.q}</p><div class="qopts">${q.o.map((o,j)=>{let cl='';if(done){if(j===q.a)cl='right';else if(a[i]===j)cl='wrong'}return `<button class="choice ${cl}" data-q="${i}" data-o="${j}" ${done?'disabled':''}>${o}</button>`}).join('')}</div>${done?`<p class="qwhy ${a[i]===q.a?'ok':'no'}">${a[i]===q.a?'✓ Richtig! ':'✗ Nicht ganz. '}${q.why||''}</p>`:''}</div>`}).join('')}
    ${n===c.qs.length?`<p class="score">⭐ ${ok} von ${c.qs.length} richtig! <button class="btn alt sm" data-qreset>Nochmal</button></p>`:''}`},
  mount:(el,c,ctx)=>{ el.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; const d=ctx.data(); d.a=d.a||{};
    if(b.dataset.qreset!==undefined){ d.a={}; ctx.save(); rerender(el,'quiz',c,ctx); return; }
    if(b.dataset.q!==undefined){ d.a[b.dataset.q]=+b.dataset.o; ctx.save(); rerender(el,'quiz',c,ctx); } }); }
});

MP.block('sort',{
  html:(c,ctx)=>{const d=ctx.data(), pl=d.p||{}, order=shuffle(c.items.map((_,i)=>i),hash(ctx.n+ctx.id));
    const chip=i=>{const it=c.items[i];let cl=d.sel===i?'sel':'';if(d.chk&&pl[i]!==undefined)cl+=pl[i]===it.c?' right':' wrong';return `<button class="chip ${cl}" data-it="${i}">${it.e?`<span class="e">${it.e}</span>`:''}${it.t}</button>`};
    const ok=c.items.filter((it,i)=>pl[i]===it.c).length;
    return `${c.text?`<p>${c.text}</p>`:''}<p class="note">Tippe zuerst eine Karte an, dann den passenden Kasten.</p><div class="pool">${order.filter(i=>pl[i]===undefined).map(chip).join('')||'<span class="note">Alle Karten sind einsortiert.</span>'}</div>
    <div class="bins">${c.cats.map(ct=>`<div class="bin" role="button" tabindex="0" data-cat="${ct.id}" style="--bc:${ct.col||'#ccc'}"><b>${ct.t}</b>${order.filter(i=>pl[i]===ct.id).map(chip).join('')}</div>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn" data-chk>Prüfen</button><button class="btn alt" data-rst>Zurücksetzen</button>${d.chk?`<b>${ok} von ${c.items.length} richtig${ok===c.items.length?' – super!':''}</b>`:''}</div>`},
  mount:(el,c,ctx)=>{ el.addEventListener('click',e=>{ const d=ctx.data(); d.p=d.p||{};
    const it=e.target.closest('[data-it]'), bin=e.target.closest('[data-cat]');
    if(e.target.closest('[data-chk]')){ d.chk=true; ctx.save(); rerender(el,'sort',c,ctx); return; }
    if(e.target.closest('[data-rst]')){ d.p={}; d.chk=false; d.sel=null; ctx.save(); rerender(el,'sort',c,ctx); return; }
    if(it){ e.stopPropagation(); const i=+it.dataset.it; if(d.p[i]!==undefined && d.sel!==i && !it.closest('.pool')){ delete d.p[i]; d.sel=null; } else d.sel=d.sel===i?null:i; d.chk=false; ctx.save(); rerender(el,'sort',c,ctx); return; }
    if(bin && d.sel!=null){ d.p[d.sel]=bin.dataset.cat; d.sel=null; d.chk=false; ctx.save(); rerender(el,'sort',c,ctx); } }); }
});

MP.block('match',{
  html:(c,ctx)=>{const d=ctx.data(), pr=d.p||{}, R=shuffle(c.pairs.map((_,i)=>i),hash('m'+ctx.n+ctx.id));
    const ok=c.pairs.filter((_,i)=>pr[i]===i).length;
    return `${c.text?`<p>${c.text}</p>`:''}<p class="note">Tippe links eine Karte an, dann rechts die passende.</p><div class="match"><div class="col">${c.pairs.map((p,i)=>{let cl=d.sel===i?'sel':'';if(pr[i]!==undefined)cl+=' paired';if(d.chk&&pr[i]!==undefined)cl+=pr[i]===i?' right':' wrong';return `<button class="mi ${cl}" data-l="${i}"><span class="badge">${i+1}</span>${p[0]}</button>`}).join('')}</div>
    <div class="col">${R.map(r=>{const owner=Object.keys(pr).find(k=>pr[k]===r);let cl=owner!==undefined?'paired':'';if(d.chk&&owner!==undefined)cl+=(+owner===r)?' right':' wrong';return `<button class="mi ${cl}" data-r="${r}"><span class="badge">${owner!==undefined?(+owner+1):''}</span>${c.pairs[r][1]}</button>`}).join('')}</div></div>
    <div class="row" style="margin-top:10px"><button class="btn" data-chk>Prüfen</button><button class="btn alt" data-rst>Zurücksetzen</button>${d.chk?`<b>${ok} von ${c.pairs.length} richtig${ok===c.pairs.length?' – super!':''}</b>`:''}</div>`},
  mount:(el,c,ctx)=>{ el.addEventListener('click',e=>{ const d=ctx.data(); d.p=d.p||{}; const b=e.target.closest('button'); if(!b)return;
    if(b.dataset.chk!==undefined){ d.chk=true; }
    else if(b.dataset.rst!==undefined){ d.p={}; d.sel=null; d.chk=false; }
    else if(b.dataset.l!==undefined){ const i=+b.dataset.l; d.sel=d.sel===i?null:i; d.chk=false; }
    else if(b.dataset.r!==undefined){ if(d.sel==null)return; const r=+b.dataset.r; for(const k in d.p) if(d.p[k]===r) delete d.p[k]; d.p[d.sel]=r; d.sel=null; d.chk=false; }
    ctx.save(); rerender(el,'match',c,ctx); }); }
});

MP.block('order',{
  html:(c,ctx)=>{const d=ctx.data(), seq=d.s||[], rest=shuffle(c.items.map((_,i)=>i),hash('o'+ctx.n+ctx.id)).filter(i=>!seq.includes(i));
    const ok=seq.length===c.items.length && seq.every((v,i)=>v===i);
    return `${c.text?`<p>${c.text}</p>`:''}<p class="note">Tippe die Karten in der richtigen Reihenfolge an. Antippen in der Liste nimmt sie wieder heraus.</p>
    <div class="pool">${rest.map(i=>`<button class="chip" data-add="${i}">${c.items[i]}</button>`).join('')||'<span class="note">Alle Karten liegen in deiner Reihenfolge.</span>'}</div>
    <div class="olist">${seq.map((v,p)=>`<button class="oitem ${d.chk?(v===p?'right':'wrong'):''}" data-rm="${p}">${c.items[v]}</button>`).join('')}</div>
    <div class="row"><button class="btn" data-chk ${seq.length<c.items.length?'disabled':''}>Prüfen</button><button class="btn alt" data-rst>Zurücksetzen</button>${d.chk?`<b>${ok?'✓ Richtige Reihenfolge – super!':'Noch nicht ganz. Rot markierte Karten stehen an der falschen Stelle.'}</b>`:''}</div>${d.chk&&ok&&c.after?`<div class="feedback ok">${c.after}</div>`:''}`},
  mount:(el,c,ctx)=>{ el.addEventListener('click',e=>{ const d=ctx.data(); d.s=d.s||[]; const b=e.target.closest('button'); if(!b)return;
    if(b.dataset.add!==undefined) d.s.push(+b.dataset.add);
    else if(b.dataset.rm!==undefined) d.s.splice(+b.dataset.rm,1);
    else if(b.dataset.rst!==undefined) d.s=[];
    else if(b.dataset.chk!==undefined){ d.chk=true; ctx.save(); rerender(el,'order',c,ctx); return; }
    d.chk=false; ctx.save(); rerender(el,'order',c,ctx); }); }
});

MP.block('memory',{
  html:(c,ctx)=>{const d=ctx.data(); if(!d.deck){ d.deck=shuffle(c.pairs.flatMap((p,i)=>[[i,0],[i,1]]),Date.now()&0xffff); d.found=[]; d.up=[]; d.moves=0; }
    const won=d.found.length===c.pairs.length;
    return `${c.text?`<p>${c.text}</p>`:''}<div class="mem">${d.deck.map(([p,s],k)=>{const f=d.found.includes(p), up=d.up.includes(k);return `<button class="mcard ${f?'found':up?'up':''}" data-k="${k}" ${f?'disabled':''}>${f||up?c.pairs[p][s]:'?'}</button>`}).join('')}</div>
    <p class="score">Züge: ${d.moves}${won?' · 🎉 Alle Paare gefunden!':''} <button class="btn alt sm" data-mreset>Neu mischen</button></p>`},
  mount:(el,c,ctx)=>{ let lock=false; el.addEventListener('click',e=>{ const d=ctx.data(); const b=e.target.closest('button'); if(!b||lock)return;
    if(b.dataset.mreset!==undefined){ delete d.deck; ctx.save(); rerender(el,'memory',c,ctx); return; }
    if(b.dataset.k===undefined)return; const k=+b.dataset.k; if(d.up.includes(k))return;
    d.up.push(k); rerender(el,'memory',c,ctx);
    if(d.up.length===2){ d.moves++; const [a,bb]=d.up; if(d.deck[a][0]===d.deck[bb][0]){ d.found.push(d.deck[a][0]); d.up=[]; ctx.save(); rerender(el,'memory',c,ctx); }
      else { lock=true; setTimeout(()=>{ d.up=[]; lock=false; ctx.save(); rerender(el,'memory',c,ctx); },1100); } } }); }
});

MP.block('tf',{
  html:(c,ctx)=>{const d=ctx.data(), a=d.a||{}; const lab=c.labels||['Fakt','Mythos']; const n=Object.keys(a).length, ok=c.items.filter((it,i)=>a[i]===(it[1]?0:1)).length;
    return `${c.text?`<p>${c.text}</p>`:''}${c.items.map((it,i)=>{const done=a[i]!==undefined, right=it[1]?0:1;return `<div class="tfcard"><p>${it[0]}</p><div class="row">${lab.map((l,j)=>`<button class="choice ${done?(j===right?'right':(a[i]===j?'wrong':'')):''}" data-i="${i}" data-j="${j}" ${done?'disabled':''}>${j===0?'✅ ':'❌ '}${l}</button>`).join('')}</div>${done?`<p class="qwhy ${a[i]===right?'ok':'no'}">${a[i]===right?'✓ Richtig! ':'✗ Nicht ganz. '}${it[2]||''}</p>`:''}</div>`}).join('')}
    ${n===c.items.length?`<p class="score">⭐ ${ok} von ${c.items.length} richtig!</p>`:''}`},
  mount:(el,c,ctx)=>{ el.addEventListener('click',e=>{ const b=e.target.closest('[data-i]'); if(!b)return; const d=ctx.data(); d.a=d.a||{}; d.a[b.dataset.i]=+b.dataset.j; ctx.save(); rerender(el,'tf',c,ctx); }); }
});

MP.block('choice',{
  html:(c,ctx)=>{const d=ctx.data(), done=d.a!==undefined;
    return `<div class="qcard"><p class="qq">${c.q}</p><div class="qopts">${c.o.map((o,j)=>{let cl='';if(done){if(c.a===undefined)cl=d.a===j?'sel':'';else if(j===c.a)cl='right';else if(d.a===j)cl='wrong'}return `<button class="choice ${cl}" data-o="${j}" ${done?'disabled':''}>${o}</button>`}).join('')}</div>${done&&c.after?`<div class="feedback ${c.a===undefined||d.a===c.a?'ok':'no'}">${c.a!==undefined?(d.a===c.a?'✓ Richtig! ':'Nicht ganz – '):''}${c.after}</div>`:''}</div>`},
  mount:(el,c,ctx)=>{ el.addEventListener('click',e=>{ const b=e.target.closest('[data-o]'); if(!b)return; ctx.data().a=+b.dataset.o; ctx.save(); rerender(el,'choice',c,ctx); }); }
});

MP.block('reveal',{
  html:(c,ctx)=>ctx.data().on?`<div class="card info" style="--ic:${c.col||'var(--tc)'}">${c.html}</div>`:`<button class="btn ${c.alt?'alt':''}" data-rev>${c.btn||'Aufdecken'}</button>`,
  mount:(el,c,ctx)=>{ el.addEventListener('click',e=>{ if(!e.target.closest('[data-rev]'))return; ctx.data().on=1; ctx.save(); rerender(el,'reveal',c,ctx); }); }
});

MP.block('timer',{
  html:c=>`<div class="card"><h3>⏱️ ${c.label||'Timer'}</h3><div class="timer"><span class="tv">${fmtT(c.sec)}</span><button class="btn" data-ts>Start</button><button class="btn alt" data-tr>Zurück</button><b class="tdone"></b></div></div>`,
  mount:(el,c,ctx)=>{ let left=c.sec, iv=null; const tv=el.querySelector('.tv'), done=el.querySelector('.tdone');
    const stop=()=>{ if(iv){clearInterval(iv);iv=null} };
    el.querySelector('[data-ts]').onclick=()=>{ if(iv)return; done.textContent=''; iv=setInterval(()=>{ left--; tv.textContent=fmtT(left); if(left<=0){ stop(); done.textContent=c.done||'Zeit ist um!'; } },1000); };
    el.querySelector('[data-tr]').onclick=()=>{ stop(); left=c.sec; tv.textContent=fmtT(left); done.textContent=''; };
    ctx.cleanup(stop); }
});
function fmtT(s){ return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }

MP.block('versuch',{
  html:c=>`<div class="card vs" style="--vc:${c.col||'var(--green)'}"><h3>🧪 ${c.title}</h3>${c.safe?`<div class="safety">⚠️ ${c.safe}</div>`:''}${c.mat?`<p><b>Material:</b> ${c.mat}</p>`:''}<p style="margin-bottom:0"><b>Durchführung:</b></p><ol>${c.steps.map(s=>`<li>${s}</li>`).join('')}</ol>${c.after||''}</div>`
});

MP.block('proto',{
  html:(c,ctx)=>{const d=ctx.data(); d.r=d.r||[]; const rows=Math.max(c.rows||5, d.r.length);
    return `<div class="card"><h3>📝 ${c.title||'Versuchsprotokoll'}</h3>${c.frage?`<p><b>Versuchsfrage:</b> ${c.frage}</p>`:''}<div class="scroll"><table class="proto"><thead><tr>${c.cols.map(cl=>`<th>${cl.t}</th>`).join('')}</tr></thead><tbody>${Array.from({length:rows},(_,i)=>`<tr>${c.cols.map((cl,j)=>{const v=(d.r[i]||{})[j]??(j===0&&c.first&&c.first[i]?c.first[i]:'');return `<td>${cl.o?`<select data-c="${i}:${j}">${['',...cl.o].map(o=>`<option ${o===v?'selected':''} value="${esc(o)}">${o||'…'}</option>`).join('')}</select>`:`<input data-c="${i}:${j}" value="${esc(v)}" placeholder="${esc(cl.ph||'')}">`}</td>`}).join('')}</tr>`).join('')}</tbody></table></div><p><button class="btn alt sm" data-addrow>+ Zeile</button></p></div>`},
  mount:(el,c,ctx)=>{ const upd=e=>{ const x=e.target.closest('[data-c]'); if(!x)return; const [i,j]=x.dataset.c.split(':').map(Number); const d=ctx.data(); d.r[i]=d.r[i]||{}; d.r[i][j]=x.value; ctx.save(); };
    el.addEventListener('input',upd); el.addEventListener('change',upd);
    el.addEventListener('click',e=>{ if(!e.target.closest('[data-addrow]'))return; const d=ctx.data(); const rows=Math.max(c.rows||5,d.r.length); d.r[rows]={}; ctx.save(); rerender(el,'proto',c,ctx); }); }
});

MP.block('scene',{
  html:c=>`<div class="scene" style="--h:${c.h||420}px"><canvas aria-label="3D-Modell"></canvas><div class="scene-hud"></div></div><div class="scene-ui"></div><div class="scene-info"></div><p class="note">👆 Mit dem Finger wischen zum Drehen · Antippen zum Erkunden</p>`,
  mount:(el,c,ctx)=>{ const f=MP.scenes[c.name]; if(!f||!window.M3){ el.querySelector('.scene').innerHTML='<p style="padding:20px">3D-Modell nicht verfügbar.</p>'; return; }
    const api=f({canvas:el.querySelector('canvas'),hud:el.querySelector('.scene-hud'),ui:el.querySelector('.scene-ui'),info:el.querySelector('.scene-info'),ctx,cfg:c});
    ctx.cleanup(()=>api&&api.destroy&&api.destroy()); }
});

/* =================== HEFTSEITE =================== */
const HEFTG={};
function heftParse(c,ctx){
  const d=ctx.data(); d.g=d.g||{}; d.f=d.f||{};
  const G=[]; let fi=0;
  const gap=w=>{ const i=G.length; G.push(w); const v=d.g[i]; return `<button class="gap ${v?'filled':''} ${d.chk&&v?(v===w?'ok':'no'):''}" data-g="${i}">${v?esc(v):'&nbsp;'}</button>`; };
  const T=s=>String(s).replace(/\{\{([^}]+)\}\}/g,(m,w)=>gap(w));
  const sec=s=>{ const [t,v]=s; switch(t){
    case 'p': return `<p class="h-p">${T(v)}</p>`;
    case 'box': return `<div class="h-box" style="--bc:${v.col||'#FFD65C'}">${v.t?`<div class="h-bt">${v.ic?v.ic+' ':''}${v.t}</div>`:''}<div>${T(v.x)}</div></div>`;
    case 'row': return `<div class="h-row" style="grid-template-columns:${v.cols||'1fr 1fr'}">${v.items.map(sec).join('')}</div>`;
    case 'svg': return `<figure class="h-fig">${val(v.svg,ctx)}${v.cap?`<figcaption class="h-cap">${v.cap}</figcaption>`:''}</figure>`;
    case 'lsvg': return `<figure class="h-fig">${val(v.svg,ctx)}${v.labels.map(([x,y,w])=>`<div class="h-lab" style="left:${x}%;top:${y}%">${gap(w)}</div>`).join('')}${v.cap?`<figcaption class="h-cap">${v.cap}</figcaption>`:''}</figure>`;
    case 'table': return `<table class="h-table" style="--hc:${v.col||'var(--hc)'}"><thead><tr>${v.head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${v.rows.map(r=>`<tr>${r.map(x=>`<td>${T(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    case 'list': return `<ul class="h-list">${v.map(x=>`<li>${T(x)}</li>`).join('')}</ul>`;
    case 'free': { const k=fi++; return `<div class="h-free" style="height:${v.h||90}px"><span class="h-fl">${v.t}</span><textarea class="h-ft" data-f="${k}">${esc(d.f[k]||'')}</textarea></div>`; }
    case 'dyn': return v(ctx);
    case 'h': return `<h3 style="margin:2px 0 -4px;font-size:19px">${v}</h3>`;
    default: return ''; } };
  const body=c.sections.map(sec).join('');
  HEFTG[ctx.n+'|'+ctx.id]=G;
  return {body,G,d};
}
MP.block('heft',{
  html:(c,ctx)=>{ const L=ctx.lesson, th=MP.themen[L.th]; const {body,G,d}=heftParse(c,ctx);
    const bank=shuffle(G.map((w,i)=>i),hash('bank'+L.n)); const used=new Set(Object.values(d.c||{}));
    const nOk=G.filter((w,i)=>d.g[i]===w).length, nFill=Object.keys(d.g).filter(k=>d.g[k]).length;
    const today=new Date().toLocaleDateString('de-DE');
    return `<div class="heft-tools no-print card info" style="--ic:${th.col}"><h3>📒 Deine Heftseite</h3><p style="margin:0">1. Tippe auf eine <b>Lücke</b> und dann auf das passende <b>Wort</b> unten. &nbsp;2. Schreibe deinen Namen oben auf die Seite. &nbsp;3. <b>Prüfen</b>. &nbsp;4. <b>Speichern</b>: Im Druckmenü auf das Teilen-Symbol tippen und GoodNotes wählen.</p></div>
    <div class="heft-wrap"><div class="heft-page" style="--hc:${c.col||th.col}">
      <div class="h-head"><div class="h-meta"><span>Biologie · Stunde ${L.n} · ${th.lab}: ${th.name}</span><span>Name: <input class="h-name" value="${esc(d.name||'')}" aria-label="Name"></span><span>${today}</span></div>
      <div class="h-title">${c.title}</div><div class="h-frage">❓ ${esc(L.frage)}</div></div>
      <div class="h-body">${body}</div>
      <div class="h-foot"><span>Mission Pausenbrot</span><span>Stunde ${L.n}</span></div>
    </div></div>
    <div class="bank no-print"><span class="bt">Wortspeicher ${nFill}/${G.length} eingesetzt${d.chk?` · <span style="color:var(--ok)">${nOk} richtig</span>`:''}</span>${bank.map(i=>`<button class="wchip ${used.has(i)?'used':''}" data-w="${i}">${esc(G[i])}</button>`).join('')}</div>
    <div class="row no-print"><button class="btn" data-hchk>✓ Prüfen</button><button class="btn" data-hprint>🖨️ Heftseite speichern / drucken</button><button class="btn alt" data-hclr>Lücken leeren</button>${A.teacher?'<button class="btn alt" data-hsol>👩‍🏫 Lösung einsetzen</button>':''}</div>
    ${d.chk?`<div class="feedback ${nOk===G.length?'ok':'no'} no-print">${nOk===G.length?'🎉 Alles richtig! Deine Heftseite ist fertig – speichere sie jetzt in GoodNotes.':`${nOk} von ${G.length} Lücken richtig. Rot markierte Wörter noch einmal tauschen.`}</div>`:''}`; },
  mount:(el,c,ctx)=>{
    const fit=()=>{ const w=el.querySelector('.heft-wrap'), p=el.querySelector('.heft-page'); if(!w||!p)return; const s=Math.min(1,w.clientWidth/794); p.style.transform=`scale(${s})`; w.style.height=(Math.max(1123,p.offsetHeight)*s)+'px'; };
    const ro=new ResizeObserver(fit); ro.observe(el); ctx.cleanup(()=>ro.disconnect());
    const re=()=>{ const y=scrollY; rerender(el,'heft',c,ctx); fit(); scrollTo(0,y); };
    el.addEventListener('click',e=>{ const d=ctx.data(); d.c=d.c||{}; const G=HEFTG[ctx.n+'|'+ctx.id]||[];
      const g=e.target.closest('[data-g]'), w=e.target.closest('[data-w]');
      if(g){ const i=+g.dataset.g; d.sel=(d.sel===i)?null:i; ctx.save(); el.querySelectorAll('.gap.sel').forEach(x=>x.classList.remove('sel')); if(d.sel!=null) g.classList.add('sel'); return; }
      if(w){ const k=+w.dataset.w; let i=d.sel; if(i==null){ i=G.findIndex((_,j)=>!d.g[j]); if(i<0)return; }
        for(const key in d.c){ if(d.c[key]===k){ delete d.c[key]; delete d.g[key]; } }
        d.g[i]=G[k]; d.c[i]=k; d.chk=false;
        let nx=null; for(let j=1;j<=G.length;j++){ const q=(i+j)%G.length; if(!d.g[q]){ nx=q; break; } } d.sel=nx; ctx.save(); re();
        const s=el.querySelector(`[data-g="${d.sel}"]`); if(s) s.classList.add('sel'); return; }
      if(e.target.closest('[data-hchk]')){ d.chk=true; ctx.save(); re(); return; }
      if(e.target.closest('[data-hclr]')){ d.g={}; d.c={}; d.chk=false; d.sel=null; ctx.save(); re(); return; }
      if(e.target.closest('[data-hsol]')){ d.g={}; d.c={}; G.forEach((w,i)=>{ d.g[i]=w; d.c[i]=i; }); d.chk=true; ctx.save(); re(); return; }
      if(e.target.closest('[data-hprint]')){ try{ window.print(); }catch(err){ alertBox(el,'Drucken geht hier nicht – mache stattdessen einen Screenshot.'); } return; }
    });
    el.addEventListener('input',e=>{ const d=ctx.data(); if(e.target.classList.contains('h-name')){ d.name=e.target.value; ctx.save(); } const f=e.target.closest('[data-f]'); if(f){ d.f=d.f||{}; d.f[f.dataset.f]=f.value; ctx.save(); } });
    setTimeout(fit,0); setTimeout(fit,400);
  }
});
function alertBox(el,msg){ el.insertAdjacentHTML('beforeend',`<div class="feedback no no-print">${msg}</div>`); }
MP.heftGaps=(n,id)=>HEFTG[n+'|'+id];
})();
