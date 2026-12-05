/* Thema B: Gesund essen – Stunden 5–9 */
(function(){
'use strict';
const {esc}=MP;
const rr=(el,c,ctx)=>{ const y=scrollY; MP.rerender(el,'custom',c,ctx); scrollTo(0,y); };

/* =================== STUNDE 5: Energie =================== */
const ACT=[{id:'schlafen',e:'😴',n:'Schlafen',i:0,parts:['❤️ Herz','🫁 Atmung','🧠 Gehirn','🌡️ Körperwärme']},
 {id:'lesen',e:'📖',n:'Lesen',i:0.3,parts:['❤️ Herz','🫁 Atmung','🧠 Gehirn (denkt mehr)','🌡️ Körperwärme']},
 {id:'gehen',e:'🚶',n:'Spazieren',i:2.5,parts:['❤️ Herz (schneller)','🫁 Atmung','🧠 Gehirn','💪 Beinmuskeln','🌡️ Körperwärme']},
 {id:'rad',e:'🚲',n:'Radfahren',i:3,parts:['❤️ Herz (schneller)','🫁 Atmung (tiefer)','🧠 Gehirn','💪 viele Muskeln','🌡️ Körperwärme']},
 {id:'fussball',e:'⚽',n:'Fußball',i:6,parts:['❤️ Herz (sehr schnell)','🫁 Atmung (schnell)','🧠 Gehirn','💪 fast alle Muskeln','🌡️ Körperwärme – du schwitzt!']},
 {id:'joggen',e:'🏃',n:'Joggen',i:7,parts:['❤️ Herz (sehr schnell)','🫁 Atmung (schnell)','🧠 Gehirn','💪 fast alle Muskeln','🌡️ Körperwärme – du schwitzt!']}];
const energieCheck={html:ctx=>{ const d=ctx.data(); d.seen=d.seen||{}; const a=ACT.find(x=>x.id===d.a);
  const base=1, max=8, w=v=>Math.round(v/max*100);
  return `<div class="card auftrag"><span class="tag">Dein Auftrag</span><p>Wähle nacheinander verschiedene Tätigkeiten aus. Beobachte: Welche Körperteile arbeiten – und wie viel Energie braucht der Körper?</p></div>
  <div class="row">${ACT.map(x=>`<button class="choice ${d.a===x.id?'sel':''}" data-act="${x.id}"><span style="font-size:26px">${x.e}</span> ${x.n}${d.seen[x.id]?' ✓':''}</button>`).join('')}</div>
  ${a?`<div class="card" style="margin-top:14px"><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:16px;align-items:center">
   <div style="text-align:center;font-size:96px;line-height:1">${a.e}</div>
   <div><h3 style="margin:0 0 6px">${a.n}: Das arbeitet in deinem Körper</h3><div class="row">${a.parts.map(p=>`<span class="chip">${p}</span>`).join('')}</div></div></div>
   <h3 style="margin-top:14px">⚡ Energie-Meter</h3><div class="bar" style="height:44px"><div class="seg" style="width:${w(base)}%;background:#4EA3E0">Grund</div>${a.i?`<div class="seg" style="width:${w(a.i)}%;background:#F39A3D">${a.i>1?'Bewegung':''}</div>`:''}</div>
   <div class="legend"><span><i style="background:#4EA3E0"></i>Energie für Herz, Atmung, Gehirn, Körperwärme</span><span><i style="background:#F39A3D"></i>zusätzliche Energie für Bewegung und Denken</span></div></div>`:''}
  ${Object.keys(d.seen).length>=3?`<div class="card info" style="--ic:#4EA3E0"><h3>💡 Entdeckt!</h3><p style="margin:0">Der blaue Teil ist <b>immer</b> da – sogar im Schlaf. Herz, Atmung, Gehirn und Körperwärme brauchen ständig Energie. Bei Bewegung kommt der orange Teil dazu.</p></div>`:''}`},
 mount:(el,ctx)=>{ el.addEventListener('click',e=>{ const b=e.target.closest('[data-act]'); if(!b)return; const d=ctx.data(); d.a=b.dataset.act; d.seen=d.seen||{}; d.seen[d.a]=1; ctx.save(); rr(el,energieCheck,ctx); }); }};
const DAYS={les:{n:'📖 Lese-Tag',h:{schlafen:9,lesen:13,gehen:2,rad:0,fussball:0}},sport:{n:'⚽ Sport-Tag',h:{schlafen:9,lesen:10,gehen:2,rad:1,fussball:2}}};
const DACT=[['schlafen','😴 Schlafen',0],['lesen','📖 Sitzen (Schule, Lesen, Fernsehen)',0.3],['gehen','🚶 Gehen',2.5],['rad','🚲 Radfahren',3],['fussball','⚽ Sport / Toben',6]];
const energieTag={html:ctx=>{ const d=ctx.data(); d.h=d.h||{schlafen:9,lesen:11,gehen:2,rad:1,fussball:1};
  const sum=h=>Object.values(h).reduce((a,b)=>a+b,0); const leist=h=>DACT.reduce((a,[k,,i])=>a+(h[k]||0)*i,0);
  const MAXT=24+24*2.2; const bar=(n,h)=>{ const g=24/MAXT*100, l=Math.min(100-g,leist(h)/MAXT*100); return `<div class="bar-row"><div class="bar-name">${n}</div><div class="bar" style="height:40px"><div class="seg" style="width:${g}%;background:#4EA3E0">Grundumsatz</div><div class="seg" style="width:${l}%;background:#F39A3D">${l>12?'Leistungsumsatz':''}</div></div></div>`; };
  const s=sum(d.h);
  return `<div class="card"><h3>🗓️ Plane deinen Tag (24 Stunden)</h3>${DACT.map(([k,n])=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span style="font-weight:700">${n}</span><span class="row"><button class="btn alt sm" data-dh="${k}:-1">−</button><b style="min-width:4ch;text-align:center">${d.h[k]} h</b><button class="btn alt sm" data-dh="${k}:1">+</button></span></div>`).join('')}
  <p style="font-weight:800;color:${s===24?'var(--ok)':'var(--bad)'}">Zusammen: ${s} von 24 Stunden ${s===24?'✓':s<24?'– es fehlen noch Stunden':'– das sind zu viele!'}</p></div>
  <div class="card"><h3>⚡ Energiebedarf im Vergleich</h3><div class="bars">${bar('🙋 Mein Tag',d.h)}${bar(DAYS.les.n,DAYS.les.h)}${bar(DAYS.sport.n,DAYS.sport.h)}</div>
  <p class="note">Ungefähre Darstellung ohne Zahlen. Der Grundumsatz ist an allen Tagen gleich groß – nur der Leistungsumsatz ändert sich.</p></div>`},
 mount:(el,ctx)=>{ el.addEventListener('click',e=>{ const b=e.target.closest('[data-dh]'); if(!b)return; const [k,v]=b.dataset.dh.split(':'); const d=ctx.data(); d.h[k]=Math.max(0,Math.min(24,d.h[k]+(+v))); ctx.save(); rr(el,energieTag,ctx); }); }};
const svgEnergy=`<svg viewBox="0 0 360 190" xmlns="http://www.w3.org/2000/svg"><text x="0" y="16" font-size="13" font-weight="800" fill="#333">📖 Lese-Tag</text><rect x="0" y="24" width="130" height="30" fill="#4EA3E0"/><rect x="130" y="24" width="45" height="30" fill="#F39A3D"/>
<text x="0" y="86" font-size="13" font-weight="800" fill="#333">⚽ Sport-Tag</text><rect x="0" y="94" width="130" height="30" fill="#4EA3E0"/><rect x="130" y="94" width="150" height="30" fill="#F39A3D"/>
<text x="65" y="44" text-anchor="middle" font-size="12" font-weight="800">Grundumsatz</text><text x="65" y="114" text-anchor="middle" font-size="12" font-weight="800">Grundumsatz</text><text x="205" y="114" text-anchor="middle" font-size="12" font-weight="800">Leistungsumsatz</text>
<path d="M0 140 h280" stroke="#333" stroke-width="2"/><path d="M280 134 l10 6 l-10 6z" fill="#333"/><text x="140" y="160" text-anchor="middle" font-size="12" fill="#333">Gesamtumsatz (Energiebedarf am Tag)</text><text x="320" y="70" text-anchor="middle" font-size="44">🔋</text></svg>`;

MP.lesson({n:5, th:'B', code:'FAHRRAD', title:'Energie für den Tag', frage:'Wofür braucht unser Körper Energie?',
 teacher:`<ol><li><b>Energie-Check</b> (7 Min.)</li><li><b>Wissensbausteine + Sortieren</b> (12 Min.)</li><li><b>Puls-Experiment</b> (8 Min.): freiwillig, SuS mit gesundheitlichen Einschränkungen zählen bei einer Mitschülerin/einem Mitschüler</li><li><b>Energie-Ranking + Mein Tag</b> (8 Min.)</li><li><b>Heftseite</b> (10 Min.)</li></ol><p>Bewusst ohne Kalorien- oder Gewichtsangaben einzelner Kinder: Es geht um die Begriffe Grund-, Leistungs- und Gesamtumsatz.</p>`,
 steps:[
  {label:'Energie-Check', title:'Der Energie-Check', blocks:[
    ['custom',{key:'echeck',html:energieCheck.html,mount:energieCheck.mount}],
    ['choice',{key:'schlaf',q:'Braucht dein Körper auch im Schlaf Energie?',o:['Nein, dann ruht er komplett.','Ja – für Herz, Atmung, Gehirn und Körperwärme.'],a:1,after:'Dein Körper arbeitet rund um die Uhr. Deshalb braucht er ständig Energie.'}],
    ['frage']
  ]},
  {label:'Wissen', title:'Wissensbausteine: Energie', blocks:[
    ['auftrag',{nr:1,text:'Entdecke die Wissensbausteine. Sortiere danach: Gehört die Tätigkeit zum Grundumsatz oder zum Leistungsumsatz?'}],
    ['wissen',{items:[
      {ic:'🔋',t:'Energie',col:'#F39A3D',x:'Alles, was der Körper tut, braucht Energie – wie ein Auto Treibstoff braucht. Die Energie steckt in der Nahrung, vor allem in <b>Kohlenhydraten</b> und <b>Fetten</b>.'},
      {ic:'😴',t:'Grundumsatz',col:'#4EA3E0',x:'Die Energie, die der Körper in völliger <b>Ruhe</b> braucht: für Herzschlag, Atmung, Gehirn, Verdauung und die Körperwärme.'},
      {ic:'⚽',t:'Leistungsumsatz',col:'#E9512F',x:'Die <b>zusätzliche</b> Energie für Muskelarbeit und Denkarbeit – also für Bewegung, Sport, Lernen und Arbeiten.'},
      {ic:'➕',t:'Gesamtumsatz',col:'#1F6F5C',x:'Grundumsatz + Leistungsumsatz = <b>Gesamtumsatz</b>. Das ist der Energiebedarf an einem Tag.'},
      {ic:'📏',t:'Kilojoule',col:'#9B7FD4',x:'Energie misst man in <b>Kilojoule</b>, abgekürzt kJ. Auf Verpackungen steht, wie viel Energie in 100 g steckt.'},
      {ic:'📈',t:'Wachsen',col:'#6DAE58',x:'Kinder wachsen. Dafür braucht der Körper Baustoffe <b>und</b> Energie. Wer sich viel bewegt, braucht mehr Energie als jemand, der viel sitzt.'}
    ]}],
    ['sort',{cats:[{id:'g',t:'😴 Grundumsatz',col:'#4EA3E0'},{id:'l',t:'⚽ Leistungsumsatz',col:'#F39A3D'}],
      items:[{t:'Herzschlag',e:'❤️',c:'g'},{t:'Atmen im Schlaf',e:'🫁',c:'g'},{t:'Körperwärme halten',e:'🌡️',c:'g'},{t:'Treppensteigen',e:'🪜',c:'l'},{t:'Fußball spielen',e:'⚽',c:'l'},{t:'Fahrrad fahren',e:'🚲',c:'l'},{t:'Rätsel lösen',e:'🧩',c:'l'}]}],
    ['hilfen',[['Frage dich','Passiert das auch, wenn du ganz ruhig im Bett liegst? Dann gehört es zum Grundumsatz.']]]
  ]},
  {label:'Experiment', title:'Das Puls-Experiment', blocks:[
    ['auftrag',{nr:2,text:'Miss deinen Puls in Ruhe, direkt nach 30 Sekunden Hampelmann und nach 2 Minuten Pause. Trage die Werte ein und erkläre das Ergebnis.'}],
    ['versuch',{title:'So misst du deinen Puls',col:'#E0607E',safe:'Mitmachen ist freiwillig. Wem schwindelig wird, setzt sich sofort hin.',
      steps:['Lege Zeige- und Mittelfinger seitlich an deinen Hals oder innen an dein Handgelenk.','Zähle die Schläge 15 Sekunden lang (Timer unten).','Rechne mal 4 – das sind deine Schläge pro Minute.','Mache 30 Sekunden Hampelmann und miss sofort wieder. Miss noch einmal nach 2 Minuten Pause.']}],
    ['timer',{sec:15,label:'15-Sekunden-Timer',done:'Stopp! Jetzt mal 4 rechnen.'}],
    ['proto',{key:'puls',title:'Mein Puls',rows:3,first:['in Ruhe','nach dem Hampelmann','nach 2 Minuten Pause'],cols:[{t:'Zeitpunkt'},{t:'Schläge in 15 Sekunden'},{t:'Schläge pro Minute (× 4)'}]}],
    ['text',{key:'pulsdeut',label:'Erkläre: Warum schlägt dein Herz nach dem Hampelmann schneller?',ph:'Beim Hampelmann arbeiten meine Muskeln …',h:90}],
    ['hilfen',[['Tipp','Die Muskeln brauchen bei Bewegung mehr Energie und mehr Sauerstoff. Wer bringt beides zu den Muskeln?'],['Satzanfang','„Bei Bewegung brauchen meine Muskeln mehr …, deshalb pumpt das Herz …“']]]
  ]},
  {label:'Spiel', title:'Energie-Ranking und Mein Tag', blocks:[
    ['auftrag',{nr:3,text:'Bringe die Tätigkeiten in die richtige Reihenfolge: von wenig Energie zu viel Energie.'}],
    ['order',{items:['😴 Schlafen','📖 Sitzen und Lesen','🚶 Spazierengehen','🚲 gemütlich Radfahren','🏃 Joggen'],after:'Je mehr Muskeln arbeiten und je schneller, desto größer ist der Leistungsumsatz.'}],
    ['auftrag',{nr:4,text:'Plane einen Tag und vergleiche mit dem Lese-Tag und dem Sport-Tag. Was verändert sich, was bleibt gleich?'}],
    ['custom',{key:'tag',html:energieTag.html,mount:energieTag.mount}],
    ['sprint',{text:'Warum braucht ein Kind, das jeden Tag mit dem Rad zur Schule fährt und Fußball spielt, mehr Energie als ein Kind, das gefahren wird und viel fernsieht?',loes:'Der Grundumsatz ist ungefähr gleich. Aber durch Radfahren und Fußball ist der Leistungsumsatz viel größer – also auch der Gesamtumsatz.'}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Energie für den Tag',sections:[
      ['p','Unser Körper braucht ständig {{Energie}} – sogar im Schlaf. Die Energie liefern vor allem Kohlenhydrate und {{Fette}} aus der Nahrung.'],
      ['row',{cols:'1.2fr 1fr',items:[['svg',{svg:svgEnergy,cap:'Grundumsatz + Leistungsumsatz = Gesamtumsatz'}],
        ['box',{t:'Gesamtumsatz',ic:'➕',col:'#1F6F5C',x:'Grundumsatz + Leistungsumsatz = {{Gesamtumsatz}}. Wer sich viel bewegt, braucht {{mehr}} Energie.'}]]}],
      ['row',{items:[['box',{t:'Grundumsatz',ic:'😴',col:'#4EA3E0',x:'Energie, die der Körper in völliger {{Ruhe}} braucht: für Herzschlag, Atmung, Gehirn und {{Körperwärme}}.'}],
        ['box',{t:'Leistungsumsatz',ic:'⚽',col:'#F39A3D',x:'Zusätzliche Energie für {{Bewegung}}, Lernen und Arbeiten.'}]]}],
      ['box',{t:'Einheit',ic:'📏',col:'#9B7FD4',x:'Energie misst man in {{Kilojoule}} (kJ).'}],
      ['h','Mein Puls-Experiment'],
      ['dyn',ctx=>{ const r=(ctx.get('puls').r)||[]; const lab=['in Ruhe','nach dem Hampelmann','nach 2 Minuten Pause']; return `<table class="h-table"><thead><tr><th>Zeitpunkt</th><th>Schläge pro Minute</th></tr></thead><tbody>${lab.map((l,i)=>`<tr><td>${l}</td><td style="font:20px 'Patrick Hand',cursive;color:#1a3d8f">${esc((r[i]||{})[2]||'')}&nbsp;</td></tr>`).join('')}</tbody></table>`; }],
      ['free',{t:'Darum schlägt mein Herz bei Bewegung schneller:',h:80}]
    ]}]
  ]}
 ]});

/* =================== STUNDE 6: Ernährungsdreieck =================== */
const DRINKS=[{id:'cola',e:'🥤',n:'Cola (0,5 l)',w:18,g:53,info:'Cola enthält etwa 10,6 g Zucker in 100 ml.'},{id:'saft',e:'🧃',n:'Apfelsaft (0,2 l)',w:7,g:20,info:'Fruchtsaft enthält ähnlich viel Zucker wie Cola – etwa 10 g in 100 ml.'},{id:'wasser',e:'💧',n:'Wasser (0,5 l)',w:0,g:0,info:'Wasser enthält keinen Zucker und löscht den Durst am besten.'}];
const cubes=n=>n?`<div style="display:flex;flex-wrap:wrap;gap:4px;max-width:330px">${Array.from({length:n},()=>'<span style="width:22px;height:22px;background:#fff;border:2px solid #cfc7b3;border-radius:4px;box-shadow:inset -3px -3px 0 #eee8d8"></span>').join('')}</div>`:'<b>0 – kein Zucker!</b>';
const zucker={html:ctx=>{ const d=ctx.data(); d.g=d.g||{}; d.r=d.r||{};
  return `<div class="card auftrag"><span class="tag">Zucker-Detektiv</span><p>Schätze für jedes Getränk: Wie viele Zuckerwürfel stecken darin? (1 Würfel ≈ 3 g Zucker) Stelle den Regler ein und decke dann auf.</p></div>
  ${DRINKS.map(x=>{ const g=d.g[x.id]??5; return `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0"><span style="font-size:40px">${x.e}</span> ${x.n}</h3><b style="font:600 22px Fredoka">Dein Tipp: ${g} Würfel</b></div>
   <input type="range" min="0" max="25" value="${g}" data-zr="${x.id}" style="width:100%;margin:12px 0" ${d.r[x.id]?'disabled':''} aria-label="Schätzung ${x.n}">
   ${d.r[x.id]?`<div class="feedback ${Math.abs(g-x.w)<=2?'ok':'no'}">Auflösung: etwa <b>${x.w} Würfel</b> (${x.g} g Zucker). ${x.info}</div>${cubes(x.w)}`:`<button class="btn" data-zo="${x.id}">Auflösen</button>`}</div>`; }).join('')}
  ${Object.keys(d.r).length===3?'<div class="card info" style="--ic:#E9512F"><h3>🤯 Zum Vergleich</h3><p style="margin:0">Die Weltgesundheitsorganisation (WHO) empfiehlt Erwachsenen höchstens etwa <b>50 g</b> freien Zucker am Tag – Kindern noch weniger. Eine Flasche Cola hat das schon fast allein!</p></div>':''}`},
 mount:(el,ctx)=>{ el.addEventListener('input',e=>{ const r=e.target.closest('[data-zr]'); if(!r)return; const d=ctx.data(); d.g[r.dataset.zr]=+r.value; ctx.save(); r.closest('.card').querySelector('b').textContent=`Dein Tipp: ${r.value} Würfel`; });
   el.addEventListener('click',e=>{ const b=e.target.closest('[data-zo]'); if(!b)return; const d=ctx.data(); if(d.g[b.dataset.zo]===undefined) d.g[b.dataset.zo]=5; d.r[b.dataset.zo]=1; ctx.save(); rr(el,zucker,ctx); }); }};

const LAYERS=[
 {id:'w',n:'Getränke (vor allem Wasser)',col:'#4EA3E0',tip:'Die Grundlage: Trinke über den Tag verteilt – am besten Wasser oder ungesüßten Tee.'},
 {id:'g',n:'Getreide und Kartoffeln',col:'#E9B95B',tip:'Viel davon essen – am besten Vollkorn. Liefert Kohlenhydrate und Ballaststoffe.'},
 {id:'o',n:'Gemüse und Obst',col:'#6DAE58',tip:'Reichlich und bunt essen! Liefert Vitamine, Mineralstoffe und Ballaststoffe.'},
 {id:'m',n:'Milch, Fleisch, Fisch und Eier',col:'#F7A98B',tip:'Mäßig essen. Liefert Eiweiß, Calcium und Eisen.'},
 {id:'f',n:'Fette und Öle',col:'#F2CB3A',tip:'Wenig – aber gute Öle sind wichtig. Sparsam verwenden.'},
 {id:'s',n:'Süßes und Snacks',col:'#9B7FD4',tip:'Ganz oben, ganz wenig: Süßes und Knabberkram nur selten.'}];
const PFOODS=[['🍞','Vollkornbrot','g'],['🥔','Kartoffeln','g'],['🍝','Nudeln','g'],['🥕','Möhre','o'],['🍎','Apfel','o'],['🥦','Brokkoli','o'],['🥛','Milch','m'],['🧀','Käse','m'],['🐟','Fisch','m'],['🥚','Ei','m'],['🧈','Butter','f'],['🫒','Olivenöl','f'],['🍫','Schokolade','s'],['🍬','Gummibärchen','s'],['💧','Wasser','w']];
MP.scenes.pyramide=({canvas,hud,ui,info,ctx})=>{
  const d=ctx.data(); d.pl=d.pl||{};
  const S=M3.scene(canvas,{dist:12,pitch:0.42,yaw:0.7,target:[0,1.6,0],autoSpeed:0.18,minPitch:0.05,maxPitch:1.2});
  const L=[]; const geo=[[3.6,3.6,0.3,-0.15,40],[3.1,2.6,0.85,0.43,4],[2.6,2.1,0.85,1.28,4],[2.1,1.6,0.85,2.13,4],[1.6,1.1,0.85,2.98,4],[1.1,0.12,1.0,3.9,4]];
  LAYERS.forEach((ly,i)=>{ const [r1,r2,h,y,seg]=geo[i]; const m=M3.cyl(r1,r2,h,seg,{color:ly.col,name:ly.id,angle:Math.PI/4,pos:[0,y,0],order:i===0?0:10+i}); m.data.y=y; L.push(S.add(m)); });
  let exploded=false, t=0; const lbls=[];
  function placeLabels(){ S.labels.length=0; Object.entries(d.pl).forEach(([k,lid],j)=>{ const f=PFOODS[k]; const i=LAYERS.findIndex(x=>x.id===lid); const [r1,r2,h]=geo[i]; const m=L[i]; const a=(j*2.3)%(Math.PI*2); const rad=(r1+r2)/2*0.62; S.label([Math.cos(a)*rad, m.pos[1]+(i===0?0.2:0.05), Math.sin(a)*rad], f[0],{size:20,bg:'rgba(255,255,255,.75)'}); }); S.render(); }
  S.onFrame=dt=>{ const target=exploded?1:0; if(Math.abs(t-target)<0.001) return false; t+= (target>t?1:-1)*dt*2; t=Math.max(0,Math.min(1,t)); L.forEach((m,i)=>m.pos[1]=m.data.y+i*0.55*M3.ease(t)); placeLabels(); return true; };
  const render=()=>{ const n=Object.keys(d.pl).length, ok=Object.entries(d.pl).filter(([k,l])=>PFOODS[k][2]===l).length;
    ui.innerHTML=`<div style="width:100%"><p style="margin:0 0 6px;font-weight:800">1. Wähle ein Lebensmittel · 2. Tippe auf die passende Ebene im 3D-Modell</p><div class="row">${PFOODS.map((f,k)=>d.pl[k]!==undefined?'':`<button class="chip ${d.sel===k?'sel':''}" data-pf="${k}"><span class="e">${f[0]}</span>${f[1]}</button>`).join('')}</div>
    <p style="margin:8px 0 0"><b>${n} von ${PFOODS.length} einsortiert</b> · ${ok} richtig ${n===PFOODS.length&&ok===n?'🎉':''} <button class="btn alt sm" data-px>${exploded?'Zusammenschieben':'Ebenen auseinanderziehen'}</button> <button class="btn alt sm" data-pr>Neu starten</button></p></div>`; };
  ui.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return; if(b.dataset.pf!==undefined){ d.sel=+b.dataset.pf; ctx.save(); hud.textContent=`${PFOODS[d.sel][0]} ${PFOODS[d.sel][1]}: Tippe auf die passende Ebene!`; render(); }
    if(b.dataset.px!==undefined){ exploded=!exploded; render(); } if(b.dataset.pr!==undefined){ d.pl={}; d.sel=null; ctx.save(); placeLabels(); render(); info.innerHTML=''; } });
  S.onPick=m=>{ if(!m)return; const i=LAYERS.findIndex(x=>x.id===m.name); const ly=LAYERS[i]; L.forEach(x=>x.glow=0); m.glow=1; S.render();
    if(d.sel!=null){ const f=PFOODS[d.sel]; const ok=f[2]===ly.id; if(ok){ d.pl[d.sel]=ly.id; d.sel=null; ctx.save(); placeLabels(); render(); }
      info.innerHTML=`<div class="feedback ${ok?'ok':'no'}">${ok?`✓ Richtig! ${f[0]} ${f[1]} gehört zu „${ly.n}“.`:`Nicht ganz – ${f[0]} ${f[1]} gehört nicht zu „${ly.n}“. Versuch es noch einmal.`}</div>`; hud.textContent=''; }
    else info.innerHTML=`<div class="card info" style="--ic:${ly.col}"><h3>${ly.n}</h3><p style="margin:0">${ly.tip}</p></div>`; };
  placeLabels(); render(); hud.textContent='Unten: Getränke – ganz oben: Süßes';
  return S;
};
const svgPyr=`<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg"><rect x="20" y="262" width="360" height="26" rx="8" fill="#4EA3E0"/>
<polygon points="40,258 360,258 320,212 80,212" fill="#E9B95B"/><polygon points="80,208 320,208 280,162 120,162" fill="#6DAE58"/><polygon points="120,158 280,158 240,112 160,112" fill="#F7A98B"/><polygon points="160,108 240,108 216,72 184,72" fill="#F2CB3A"/><polygon points="184,68 216,68 200,30" fill="#9B7FD4"/>
<text x="200" y="280" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">💧</text></svg>`;
MP.lesson({n:6, th:'B', code:'DREIECK', title:'Das Ernährungsdreieck', frage:'Wie ernähren wir uns gesund?',
 teacher:`<ol><li><b>Zucker-Detektiv</b> (8 Min.): Schätzen, auflösen. Optional echte Zuckerwürfel mitbringen.</li><li><b>Wissensbausteine</b> (8 Min.)</li><li><b>3D-Ernährungsdreieck</b> (12 Min.): Lebensmittel einsortieren</li><li><b>Fakt oder Mythos</b> (7 Min.)</li><li><b>Heftseite</b> (10 Min.)</li></ol><p>Zuckerwerte: Cola etwa 10,6 g/100 ml, Fruchtsaft etwa 10 g/100 ml; 1 Würfel ≈ 3 g. Trinkmenge 10–13 Jahre laut DGE etwa 1,2 l pro Tag.</p>`,
 steps:[
  {label:'Zucker-Detektiv', title:'Der Zucker-Detektiv', blocks:[
    ['custom',{key:'zucker',html:zucker.html,mount:zucker.mount}],
    ['frage']
  ]},
  {label:'Wissen', title:'Wissensbausteine: gesund essen', blocks:[
    ['auftrag',{nr:1,text:'Entdecke die Wissensbausteine. Merke dir: Was soll man viel, was mäßig, was wenig essen?'}],
    ['wissen',{items:[
      {ic:'🌈',t:'Vielfalt',col:'#1F6F5C',x:'Es gibt kein Lebensmittel, das alles enthält. Wer <b>abwechslungsreich</b> isst, bekommt alle Nährstoffe, die der Körper braucht.'},
      {ic:'🔺',t:'Das Ernährungsdreieck',col:'#E9B95B',x:'Es zeigt, wie viel man wovon essen sollte: Was <b>unten</b> steht, darf reichlich auf den Teller. Was <b>oben</b> steht, nur wenig.'},
      {ic:'🍞',t:'Getreide und Kartoffeln',col:'#E9B95B',x:'Brot, Nudeln, Reis und Kartoffeln bilden die Grundlage – am besten aus <b>Vollkorn</b>. Sie liefern Kohlenhydrate und Ballaststoffe.'},
      {ic:'🥦',t:'Gemüse und Obst',col:'#6DAE58',x:'Bunt und <b>reichlich</b> – am besten mehrmals am Tag. Sie liefern Vitamine, Mineralstoffe und Ballaststoffe.'},
      {ic:'🧀',t:'Milch, Fleisch, Fisch, Eier',col:'#F7A98B',x:'<b>Mäßig</b> essen. Sie liefern Eiweiß, Milch und Käse zusätzlich Calcium für die Knochen.'},
      {ic:'🍫',t:'Fette und Süßes',col:'#9B7FD4',x:'Fette und Öle <b>sparsam</b> verwenden, Süßes und Knabberkram nur <b>selten</b>. Sie stehen ganz oben im Dreieck.'},
      {ic:'💧',t:'Trinken',col:'#4EA3E0',x:'Kinder in deinem Alter sollten etwa <b>1,2 Liter</b> am Tag trinken – am besten Wasser oder ungesüßten Tee.'}
    ]}]
  ]},
  {label:'3D-Dreieck', title:'Das Ernährungsdreieck in 3D', blocks:[
    ['auftrag',{nr:2,text:'Drehe das 3D-Modell und tippe auf die Ebenen, um sie zu erkunden. Sortiere dann alle Lebensmittel in die richtige Ebene ein.'}],
    ['scene',{key:'pyr',name:'pyramide',h:440}],
    ['hilfen',[['Tipp','Unten: Getränke. Darüber: Getreide & Kartoffeln, dann Gemüse & Obst, dann Milch, Fleisch, Fisch & Eier, dann Fette & Öle – und ganz oben Süßes.']]]
  ]},
  {label:'Fakt oder Mythos', title:'Fakt oder Mythos?', blocks:[
    ['auftrag',{nr:3,text:'Entscheide: Stimmt die Aussage (Fakt) oder nicht (Mythos)?'}],
    ['tf',{items:[['Obst und Gemüse sollte man jeden Tag essen.',true,'Sie stehen weit unten im Dreieck: reichlich und bunt!'],['Fett ist immer ungesund.',false,'Der Körper braucht Fett – gute Öle sparsam verwenden.'],['Saft ist ein guter Durstlöscher.',false,'Saft enthält ähnlich viel Zucker wie Cola. Wasser ist der beste Durstlöscher.'],['Vollkornbrot macht länger satt als Weißbrot.',true,'Die Ballaststoffe im Vollkorn quellen auf und machen lange satt.'],['Süßigkeiten sind verboten.',false,'Verboten ist nichts – aber Süßes steht ganz oben: nur selten und wenig.'],['Ein Fruchtjoghurt kann viel Zucker enthalten.',true,'Oft steckt viel zugesetzter Zucker darin. Ein Blick auf die Verpackung lohnt sich.']]}],
    ['sprint',{text:'Erkläre: Warum stehen die Getränke ganz unten im Ernährungsdreieck?',loes:'Der Körper braucht jeden Tag viel Flüssigkeit, weil er ständig Wasser verliert. Wasser ist die Grundlage – ohne Wasser überlebt man nur wenige Tage.'}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Das Ernährungsdreieck',sections:[
      ['row',{cols:'1.1fr 1fr',items:[['lsvg',{svg:svgPyr,labels:[[50,93,'Getränke'],[50,78,'Getreide'],[50,62,'Gemüse und Obst'],[50,46,'Milch, Fisch, Eier'],[50,30,'Fette'],[66,13,'Süßes']]}],
        ['list',['<b>Viel:</b> Getränke, Getreide, Kartoffeln, {{Gemüse}} und Obst','<b>Mäßig:</b> Milch, Fleisch, Fisch und Eier','<b>Wenig:</b> {{Fette}} und Öle','<b>Selten:</b> Süßes und Snacks']]]}],
      ['box',{t:'Regeln für gesundes Essen',ic:'✅',col:'#6DAE58',x:'Iss {{abwechslungsreich}}. Bevorzuge {{Vollkorn}}. Trinke vor allem {{Wasser}} – etwa 1,2 Liter am Tag.'}],
      ['box',{t:'Zucker-Detektiv',ic:'🍬',col:'#E9512F',x:'In einer Flasche Cola (0,5 l) stecken etwa {{18}} Zuckerwürfel. Auch Fruchtsaft enthält viel {{Zucker}}.'}],
      ['free',{t:'Mein gesunder Tipp für mich:',h:80}]
    ]}]
  ]}
 ]});

/* =================== STUNDE 7: Lebensmittel im Check =================== */
const KP={schale:{n:'Schale',t:'Die äußere Schale schützt das Korn. Sie ist reich an <b>Ballaststoffen</b>.'},rand:{n:'Randschicht',t:'Direkt unter der Schale: reich an <b>Eiweiß, Vitaminen und Mineralstoffen</b>.'},mehl:{n:'Mehlkörper',t:'Der größte Teil des Korns. Er enthält vor allem <b>Stärke</b> – den Vorrat für den Keimling. Weißmehl besteht nur aus dem Mehlkörper.'},keim:{n:'Keimling',t:'Daraus wächst eine neue Pflanze. Er enthält <b>Fett, Vitamine und Mineralstoffe</b>.'}};
MP.scenes.korn=({canvas,hud,ui,info,ctx})=>{
  const d=ctx.data(); d.seen=d.seen||{};
  const S=M3.scene(canvas,{dist:7.5,pitch:0.3,yaw:0.4,target:[0,0,0],autoSpeed:0.2});
  const full=[], cut=[];
  full.push(S.add(M3.sphere(1,22,14,{color:'#B07A3E',name:'schale',scl:[2.2,1,1]})));
  cut.push(S.add(M3.sphere(1,22,14,{color:'#B07A3E',name:'schale',scl:[2.2,1,1],t0:0,tl:Math.PI})));
  cut.push(S.add(M3.disc(2.2,1,40,{color:'#B07A3E',name:'schale',order:20,flat:true})));
  cut.push(S.add(M3.disc(2.12,0.92,40,{color:'#D9A55B',name:'rand',order:40,flat:true})));
  cut.push(S.add(M3.disc(1.98,0.8,40,{color:'#F7F1E1',name:'mehl',order:60,flat:true})));
  cut.push(S.add(M3.disc(0.42,0.42,24,{color:'#F2CB3A',name:'keim',order:80,flat:true,pos:[1.5,-0.3,0]})));
  const mehlOnly=[S.add(M3.sphere(1,22,14,{color:'#F7F1E1',name:'mehl',scl:[1.98,0.8,0.8]}))];
  let mode='ganz';
  const set=m=>{ if(m==='schnitt'||m==='voll'){ S.auto=false; S.yaw=0.3; S.pitch=0.3; } mode=m; full.forEach(x=>x.visible=m==='ganz'); cut.forEach(x=>x.visible=m==='schnitt'||m==='voll'); mehlOnly.forEach(x=>x.visible=m==='weiss'); S.render();
    const txt={ganz:'Ein ganzes Getreidekorn',schnitt:'Aufgeschnitten: Tippe auf die Teile!',weiss:'Weißmehl: nur der Mehlkörper wird gemahlen',voll:'Vollkornmehl: das ganze Korn wird gemahlen – mit allen Teilen'}[m];
    hud.textContent=txt; render(); };
  const render=()=>{ ui.innerHTML=[['ganz','🌾 Ganzes Korn'],['schnitt','🔪 Aufschneiden'],['weiss','⚪ Weißmehl'],['voll','🟤 Vollkornmehl']].map(([k,t])=>`<button class="btn ${mode===k?'':'alt'}" data-km="${k}">${t}</button>`).join('')+`<span class="note" style="align-self:center">🧩 ${Object.keys(d.seen).length} von 4 Teilen entdeckt</span>`; };
  ui.addEventListener('click',e=>{ const b=e.target.closest('[data-km]'); if(b) set(b.dataset.km); });
  S.onPick=m=>{ if(!m)return; const p=KP[m.name]; if(!p)return; S.meshes.forEach(x=>x.glow=x.name===m.name?1:0); S.render(); d.seen[m.name]=1; ctx.save(); render();
    info.innerHTML=`<div class="card info"><h3>${p.n}</h3><p style="margin:0">${p.t}</p>${Object.keys(d.seen).length===4?'<div class="feedback ok">✓ Alle Teile des Korns entdeckt!</div>':''}</div>`; };
  set('ganz'); return S;
};
const breadSVG=`<svg viewBox="0 0 440 170" style="max-width:440px;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg"><g transform="translate(110,85)"><path d="M-90 30 Q-95 -40 -40 -55 Q0 -65 40 -55 Q95 -40 90 30 Z" fill="#4a2c18"/><path d="M-80 26 Q-82 -32 -38 -45 Q0 -54 38 -45 Q82 -32 80 26 Z" fill="#6b4226"/>${Array.from({length:14},(_,i)=>`<ellipse cx="${-60+(i%7)*20}" cy="${-20+Math.floor(i/7)*24}" rx="4" ry="2.5" fill="#8a5a36"/>`).join('')}<text y="62" text-anchor="middle" font-size="16" font-weight="800" fill="#333">Brot 1</text></g>
<g transform="translate(330,85)"><path d="M-90 30 Q-95 -40 -40 -55 Q0 -65 40 -55 Q95 -40 90 30 Z" fill="#b98a52"/><path d="M-80 26 Q-82 -32 -38 -45 Q0 -54 38 -45 Q82 -32 80 26 Z" fill="#d8b47e"/>${Array.from({length:14},(_,i)=>`<ellipse cx="${-60+(i%7)*20}" cy="${-20+Math.floor(i/7)*24}" rx="4" ry="2.5" fill="#a5794a"/>`).join('')}<text y="62" text-anchor="middle" font-size="16" font-weight="800" fill="#333">Brot 2</text></g></svg>`;
const PACK=[{n:'Schoko-Knusper-Müsli',e:'🍫',z:24,b:5,f:12,e2:'Zucker, Haferflocken, Weizenmehl, Schokolade …'},{n:'Hafer-Früchte-Müsli',e:'🌾',z:7,b:9,f:6,e2:'Haferflocken, Rosinen, Apfelstücke, Nüsse …'}];
const packHTML=`<div class="row" style="align-items:stretch">${PACK.map(p=>`<div class="card" style="flex:1 1 260px;margin:6px 0"><h3>${p.e} ${p.n}</h3><p class="note"><b>Zutaten:</b> ${p.e2}</p><table class="h-table" style="--hc:#E2F1EB"><thead><tr><th>Nährwerte pro 100 g</th><th></th></tr></thead><tbody><tr><td>Fett</td><td>${p.f} g</td></tr><tr><td>Kohlenhydrate, davon Zucker</td><td><b>${p.z} g</b></td></tr><tr><td>Ballaststoffe</td><td><b>${p.b} g</b></td></tr></tbody></table></div>`).join('')}</div><p class="note">Beispielwerte zum Üben.</p>`;
const svgKorn=`<svg viewBox="0 0 380 200" xmlns="http://www.w3.org/2000/svg"><ellipse cx="190" cy="100" rx="170" ry="80" fill="#B07A3E"/><ellipse cx="190" cy="100" rx="160" ry="71" fill="#D9A55B"/><ellipse cx="190" cy="100" rx="150" ry="63" fill="#F7F1E1"/><circle cx="318" cy="122" r="30" fill="#F2CB3A" stroke="#d9a400" stroke-width="2"/>
${Array.from({length:18},(_,i)=>`<circle cx="${80+(i%6)*38}" cy="${72+Math.floor(i/6)*28}" r="5" fill="#e9dfc4"/>`).join('')}</svg>`;
MP.lesson({n:7, th:'B', code:'ROGGEN', title:'Lebensmittel im Check', frage:'Woran erkenne ich ein wertvolles Lebensmittel?',
 teacher:`<ol><li><b>Brot-Check</b> (5 Min.)</li><li><b>3D-Getreidekorn</b> (12 Min.): aufschneiden, Teile entdecken, Weißmehl vs. Vollkornmehl</li><li><b>Verpackungs-Detektive</b> (15 Min.): Wissensbausteine, Müsli-Vergleich; praktisch mit mitgebrachten Verpackungen</li><li><b>Heftseite</b> (10 Min.)</li></ol><p>Material: SuS bringen leere Verpackungen mit (Müsli, Joghurt, Brot, Getränke).</p>`,
 steps:[
  {label:'Brot-Check', title:'Der Brot-Check', blocks:[
    ['html',`<div class="card">${breadSVG}</div>`],
    ['choice',{key:'brot',q:'Welches Brot ist ein Vollkornbrot?',o:['Brot 1 – das dunkle','Brot 2 – das helle','Das kann man nicht sehen!'],a:2,after:'Die dunkle Farbe kann zum Beispiel von Malz kommen. Nur die <b>Zutatenliste</b> verrät, ob Vollkornmehl drin ist. Und was ist eigentlich Vollkorn? Das findest du jetzt heraus!'}],
    ['frage']
  ]},
  {label:'3D-Korn', title:'Das Getreidekorn in 3D', blocks:[
    ['auftrag',{nr:1,text:'Schneide das Korn im 3D-Modell auf und tippe auf alle vier Teile. Vergleiche dann Weißmehl und Vollkornmehl.'}],
    ['scene',{key:'korn',name:'korn',h:400}],
    ['choice',{key:'mehl',q:'Welches Mehl enthält mehr Vitamine, Mineralstoffe und Ballaststoffe?',o:['Weißmehl','Vollkornmehl','Beide gleich viel'],a:1,after:'Im Vollkornmehl steckt das ganze Korn – mit Schale, Randschicht und Keimling. Im Weißmehl fehlen diese Teile.'}]
  ]},
  {label:'Verpackung', title:'Verpackungs-Detektive', blocks:[
    ['auftrag',{nr:2,text:'Entdecke die Wissensbausteine zur Verpackung. Vergleiche danach die beiden Müslis.'}],
    ['wissen',{items:[
      {ic:'📋',t:'Zutatenliste',col:'#1F6F5C',x:'Die Zutaten stehen nach ihrer <b>Menge</b> sortiert: Was zuerst steht, ist am meisten drin.'},
      {ic:'🔢',t:'Nährwerttabelle',col:'#F39A3D',x:'Sie zeigt, wie viel Energie, Fett, Kohlenhydrate, Zucker, Eiweiß und Salz im Lebensmittel stecken.'},
      {ic:'⚖️',t:'Pro 100 g vergleichen',col:'#4EA3E0',x:'Um zwei Lebensmittel fair zu vergleichen, schaut man immer auf die Werte <b>pro 100 g</b>.'},
      {ic:'🍬',t:'Versteckter Zucker',col:'#E9512F',x:'In Fruchtjoghurt, Müsli, Ketchup oder Eistee steckt oft viel <b>zugesetzter Zucker</b>.'},
      {ic:'🌾',t:'Ballaststoffe',col:'#6DAE58',x:'Viele Ballaststoffe sind ein gutes Zeichen: Sie machen lange satt. Vollkornprodukte haben besonders viele.'}
    ]}],
    ['html',packHTML],
    ['quiz',{qs:[{q:'Welches Müsli enthält mehr Zucker?',o:['Schoko-Knusper-Müsli','Hafer-Früchte-Müsli'],a:0,why:'24 g Zucker pro 100 g – das sind etwa 8 Zuckerwürfel!'},{q:'Welches Müsli macht länger satt?',o:['Schoko-Knusper-Müsli','Hafer-Früchte-Müsli'],a:1,why:'Es enthält mehr Ballaststoffe (9 g pro 100 g).'},{q:'Woran erkennst du, dass im Schoko-Müsli viel Zucker steckt – auch ohne Tabelle?',o:['Zucker steht in der Zutatenliste ganz vorne','An der Farbe der Packung','Am Preis'],a:0,why:'Was zuerst steht, ist am meisten drin.'}]}],
    ['versuch',{title:'Praktisch: Unsere Verpackungen im Check',col:'#F39A3D',steps:['Nehmt eine mitgebrachte Verpackung.','Sucht die Nährwerttabelle und lest Zucker und Ballaststoffe pro 100 g ab.','Lest die ersten drei Zutaten der Zutatenliste.','Tragt alles in die Tabelle ein und vergleicht in der Gruppe.']}],
    ['proto',{key:'pack',title:'Unsere Verpackungen',rows:4,cols:[{t:'Lebensmittel'},{t:'Zucker pro 100 g'},{t:'Ballaststoffe pro 100 g'},{t:'Erste Zutat'}]}],
    ['sprint',{text:'Finde in eurer Tabelle das Lebensmittel mit dem meisten Zucker pro 100 g. Wie viele Zuckerwürfel (je 3 g) wären das?',loes:'Zuckermenge in Gramm geteilt durch 3 ergibt ungefähr die Zahl der Würfel.'}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Lebensmittel im Check',sections:[
      ['h','Das Getreidekorn'],
      ['row',{cols:'1.2fr 1fr',items:[['lsvg',{svg:svgKorn,labels:[[16,8,'Schale'],[50,93,'Randschicht'],[40,50,'Mehlkörper'],[84,82,'Keimling']]}],
        ['box',{t:'Vollkorn oder Weißmehl?',ic:'🌾',col:'#E9B95B',x:'{{Vollkornmehl}} enthält das ganze Korn – mit mehr Ballaststoffen, Vitaminen und Mineralstoffen. Weißmehl besteht nur aus dem {{Mehlkörper}}.'}]]}],
      ['h','Die Verpackung verrät es'],
      ['row',{items:[['box',{t:'Zutatenliste',ic:'📋',col:'#1F6F5C',x:'Die Zutaten sind nach ihrer {{Menge}} sortiert: Was zuerst steht, ist am meisten drin.'}],
        ['box',{t:'Nährwerttabelle',ic:'🔢',col:'#F39A3D',x:'Sie zeigt die Nährstoffe pro {{100 g}}. So kann man Lebensmittel fair vergleichen.'}]]}],
      ['box',{t:'Merke',ic:'⭐',col:'#FFD65C',x:'Ein wertvolles Lebensmittel hat viele {{Ballaststoffe}} und wenig zugesetzten {{Zucker}}. Die Farbe eines Brotes verrät nicht, ob es Vollkorn ist.'}],
      ['free',{t:'Unser Verpackungs-Check: Das ist mir aufgefallen …',h:80}]
    ]}]
  ]}
 ]});

/* =================== STUNDE 8: Ich und mein Körper =================== */
const filterSVG=v=>{ const k=v/100; const waist=34-10*k, leg=110+30*k, eye=6+4*k, skin=k>0.4?'#f4cfb5':'#e8b796';
  return `<svg viewBox="0 0 300 330" style="max-width:300px;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bgf" x1="0" x2="1"><stop offset="0" stop-color="${k>0.6?'#ffd9ec':'#dfe9ee'}"/><stop offset="1" stop-color="${k>0.6?'#d9e7ff':'#eef2f4'}"/></linearGradient></defs><rect width="300" height="330" rx="18" fill="url(#bgf)"/>
  <circle cx="150" cy="70" r="38" fill="${skin}"/><path d="M112 62 q38 -50 76 0 q-6 -36 -38 -38 q-32 2 -38 38z" fill="#6b3f22"/>
  <circle cx="136" cy="70" r="${eye}" fill="#fff"/><circle cx="164" cy="70" r="${eye}" fill="#fff"/><circle cx="136" cy="71" r="${eye*0.55}" fill="#3b2a20"/><circle cx="164" cy="71" r="${eye*0.55}" fill="#3b2a20"/>
  ${k<0.35?'<circle cx="128" cy="86" r="2" fill="#b07a5a"/><circle cx="172" cy="84" r="2" fill="#b07a5a"/><circle cx="140" cy="90" r="1.6" fill="#b07a5a"/>':''}<path d="M138 92 q12 8 24 0" stroke="#a24" stroke-width="3" fill="none"/>
  <path d="M150 108 L${150-46} 130 L${150-waist} 200 L${150+waist} 200 L${150+46} 130 Z" fill="#2f8c70"/><rect x="${150-waist}" y="198" width="${waist*2}" height="20" fill="#2c4a6b"/>
  <rect x="${150-waist+4}" y="216" width="${waist-8}" height="${leg-12}" fill="#2c4a6b"/><rect x="${150+4}" y="216" width="${waist-8}" height="${leg-12}" fill="#2c4a6b"/>
  ${k>0.6?'<text x="40" y="60" font-size="26">✨</text><text x="240" y="150" font-size="22">✨</text>':''}</svg>`; };
const filterBlock={html:ctx=>{ const d=ctx.data(); const v=d.v??0; const fx=[[20,'Haut geglättet'],[40,'Augen vergrößert'],[60,'Taille schmaler gezogen'],[80,'Beine verlängert'],[95,'Hintergrund und Licht verändert']];
  return `<div class="card"><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:center"><div data-fimg>${filterSVG(v)}</div>
  <div><h3>📱 Der Bildbearbeitungs-Regler</h3><p>Schiebe den Regler nach rechts und beobachte, was mit dem Foto passiert.</p><input type="range" min="0" max="100" value="${v}" data-fv style="width:100%" aria-label="Filterstärke">
  <ul data-flist style="padding-left:1.2em">${fx.map(([t,n])=>`<li style="opacity:${v>=t?1:.25};font-weight:700">${n}</li>`).join('')}</ul></div></div></div>`},
 mount:(el,ctx)=>{ el.addEventListener('input',e=>{ if(!e.target.matches('[data-fv]'))return; const v=+e.target.value; ctx.data().v=v; ctx.save(); el.querySelector('[data-fimg]').innerHTML=filterSVG(v); const fx=[20,40,60,80,95]; el.querySelectorAll('[data-flist] li').forEach((li,i)=>li.style.opacity=v>=fx[i]?1:.25); }); }};
const TIPPS=['Ich weiß: Viele Fotos sind bearbeitet oder gestellt.','Ich vergleiche mich nicht mit Bildern aus Werbung und Social Media.','Ich folge Accounts, die mir guttun.','Ich sage nichts Gemeines über das Aussehen anderer.','Ich achte auf mein Hunger- und Sattgefühl.','Wenn mich etwas bedrückt, rede ich mit jemandem, dem ich vertraue.'];
const tippBlock={html:ctx=>{ const d=ctx.data(); d.t=d.t||[];
  return `<div class="row">${TIPPS.map((t,i)=>`<button class="choice ${d.t.includes(i)?'sel':''}" data-tp="${i}">${d.t.includes(i)?'☑️':'⬜'} ${t}</button>`).join('')}</div>
  ${d.t.length?`<div class="card" style="background:linear-gradient(135deg,#fff4d9,#e2f1eb);border-color:#1F6F5C;margin-top:14px"><h3>💚 Meine Medien-Tipps</h3><ol>${d.t.map(i=>`<li style="font-weight:700">${TIPPS[i]}</li>`).join('')}</ol></div>`:''}`},
 mount:(el,ctx)=>{ el.addEventListener('click',e=>{ const b=e.target.closest('[data-tp]'); if(!b)return; const d=ctx.data(); const i=+b.dataset.tp; d.t=d.t.includes(i)?d.t.filter(x=>x!==i):(d.t.length<3?[...d.t,i]:d.t); ctx.save(); rr(el,tippBlock,ctx); }); }};
const svgMirror=`<svg viewBox="0 0 360 170" xmlns="http://www.w3.org/2000/svg"><rect x="20" y="10" width="110" height="150" rx="16" fill="#333"/><rect x="28" y="22" width="94" height="126" rx="6" fill="#dfe9ee"/><circle cx="75" cy="60" r="18" fill="#f4cfb5"/><path d="M48 130 q27 -50 54 0z" fill="#2f8c70"/><text x="75" y="44" text-anchor="middle" font-size="18">✨</text><rect x="40" y="132" width="70" height="8" rx="4" fill="#bbb"/><circle cx="90" cy="136" r="7" fill="#E9512F"/>
<ellipse cx="260" cy="88" rx="70" ry="80" fill="#c9a77a"/><ellipse cx="260" cy="88" rx="60" ry="70" fill="#e9f3f7"/><text x="260" y="104" text-anchor="middle" font-size="46">💚</text></svg>`;
MP.lesson({n:8, th:'B', code:'SPIEGEL', title:'Ich und mein Körper', frage:'Wie gehe ich gut mit mir und meinem Körper um?',
 teacher:`<p>Behutsame Stunde: Fokus auf Medienkompetenz (bearbeitete Bilder), Vielfalt von Körpern, Hunger- und Sättigungssignale und Hilfe holen. Essstörungen werden nur allgemein als seelische Erkrankung benannt, ohne Details zu Verhaltensweisen. Keine Gewichts- oder Figurvergleiche in der Klasse.</p><ol><li><b>Bild-Regler</b> (8 Min.)</li><li><b>Wissensbausteine</b> (10 Min.)</li><li><b>Fakt oder Mythos</b> (8 Min.)</li><li><b>Meine Medien-Tipps</b> (Lernprodukt, 9 Min.)</li><li><b>Heftseite</b> (10 Min.)</li></ol><p>Hilfe: Nummer gegen Kummer, Kinder- und Jugendtelefon 116 111, montags bis samstags 14–20 Uhr, anonym und kostenlos; außerdem Beratungslehrkräfte bzw. Schulsozialarbeit der Schule.</p>`,
 steps:[
  {label:'Echt oder bearbeitet?', title:'Echt oder bearbeitet?', blocks:[
    ['custom',{key:'filter',html:filterBlock.html,mount:filterBlock.mount}],
    ['choice',{key:'echt',q:'Zeigen Fotos in Werbung und Social Media Menschen immer so, wie sie wirklich aussehen?',o:['Ja, Fotos zeigen immer die Wirklichkeit.','Nein, viele Bilder sind bearbeitet, gefiltert oder gestellt.'],a:1,after:'Mit wenigen Klicks lassen sich Haut, Augen, Figur und Licht verändern. Viele Bilder zeigen also keine echten Körper.'}],
    ['frage']
  ]},
  {label:'Wissen', title:'Wissensbausteine', blocks:[
    ['auftrag',{nr:1,text:'Entdecke die Wissensbausteine. Welcher Gedanke ist dir besonders wichtig? Schreibe ihn auf.'}],
    ['wissen',{items:[
      {ic:'📱',t:'Bilder werden bearbeitet',col:'#4EA3E0',x:'Filter, Licht, Pose und Bildbearbeitung verändern Fotos. Oft werden viele Bilder gemacht und nur das „beste“ gezeigt.'},
      {ic:'🕰️',t:'Ideale ändern sich',col:'#9B7FD4',x:'Was als „schön“ gilt, war früher anders als heute und ist in verschiedenen Ländern unterschiedlich. Es ist eine Mode – keine Regel.'},
      {ic:'🌈',t:'Jeder Körper ist anders',col:'#6DAE58',x:'Menschen sind groß oder klein, kräftig oder zierlich. Gesunde Körper sehen ganz <b>unterschiedlich</b> aus – und das ist gut so.'},
      {ic:'📈',t:'Wachsen verändert',col:'#F39A3D',x:'In deinem Alter verändert sich der Körper. Das passiert bei jedem zu einer anderen Zeit und ist völlig normal.'},
      {ic:'🍽️',t:'Hunger und satt',col:'#E9B95B',x:'Dein Körper sendet Signale: <b>Hunger</b>, wenn er Energie braucht, und <b>Sättigung</b>, wenn er genug hat. Es hilft, in Ruhe zu essen und darauf zu achten.'},
      {ic:'💭',t:'Wenn Essen zur Sorge wird',col:'#E0607E',x:'Manchmal bestimmen Sorgen um das Aussehen oder schwierige Gefühle das Essen so stark, dass Menschen krank werden. Das nennt man <b>Essstörung</b>. Es ist eine Erkrankung der Seele, die man behandeln kann. Wichtig ist, früh Hilfe zu holen.'},
      {ic:'📞',t:'Hilfe holen',col:'#1F6F5C',x:'Sprich mit Eltern, Lehrkräften oder der Beratungslehrkraft. Die <b>Nummer gegen Kummer</b> ist unter <b>116 111</b> erreichbar: montags bis samstags von 14 bis 20 Uhr – kostenlos und anonym.'}
    ]}],
    ['text',{key:'gedanke',label:'Das ist mir besonders wichtig:',ph:'Mir ist wichtig, dass …',h:80}]
  ]},
  {label:'Fakt oder Mythos', title:'Fakt oder Mythos?', blocks:[
    ['auftrag',{nr:2,text:'Entscheide: Stimmt die Aussage (Fakt) oder nicht (Mythos)?'}],
    ['tf',{items:[['Fotos in der Werbung zeigen Menschen genau so, wie sie wirklich sind.',false,'Werbefotos werden fast immer bearbeitet.'],['Gesunde Körper können ganz unterschiedlich aussehen.',true,'Es gibt nicht den einen „richtigen“ Körper.'],['Über das Aussehen anderer zu lästern, ist harmlos.',false,'Solche Sprüche können sehr verletzen. Respekt gilt für alle.'],['Wenn man wächst, verändert sich der Körper.',true,'Das ist ganz normal – bei jedem zu einer anderen Zeit.'],['Wer sich Sorgen ums Essen oder Aussehen macht, sollte mit jemandem reden.',true,'Reden hilft. Es gibt viele Menschen, die helfen können.'],['Man sollte nie auf sein Hungergefühl hören.',false,'Hunger und Sättigung sind wichtige Signale deines Körpers.']]}]
  ]},
  {label:'Medien-Tipps', title:'Lernprodukt: Meine Medien-Tipps', blocks:[
    ['auftrag',{nr:3,text:'Wähle drei Tipps aus, die dir im Umgang mit Bildern und mit deinem Körper helfen. Ergänze einen eigenen Tipp.'}],
    ['custom',{key:'tipps',html:tippBlock.html,mount:tippBlock.mount}],
    ['text',{key:'eigen',label:'Mein eigener Tipp:',ph:'Mir hilft es, wenn …',h:80}],
    ['sprint',{text:'Gestalte eine Mutmach-Nachricht an eine Freundin oder einen Freund, der sich über sein Aussehen Sorgen macht.',loes:'Zum Beispiel: „Du bist gut so, wie du bist. Viele Bilder im Netz sind bearbeitet. Wenn dich etwas bedrückt, können wir zusammen mit jemandem reden.“'}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Ich und mein Körper',sections:[
      ['row',{cols:'1fr 1.1fr',items:[['svg',{svg:svgMirror}],['box',{t:'Bilder in Medien',ic:'📱',col:'#4EA3E0',x:'Viele Fotos in Werbung und Social Media sind {{bearbeitet}}. Sie zeigen keine echten Körper.'}]]}],
      ['row',{items:[['box',{t:'Jeder Körper ist anders',ic:'🌈',col:'#6DAE58',x:'Gesunde Körper sehen {{unterschiedlich}} aus. Schönheitsideale sind eine {{Mode}} und ändern sich.'}],
        ['box',{t:'Signale meines Körpers',ic:'🍽️',col:'#E9B95B',x:'Mein Körper zeigt mir {{Hunger}} und Sättigung. Ich esse in Ruhe und achte darauf.'}]]}],
      ['box',{t:'Hilfe holen',ic:'📞',col:'#1F6F5C',x:'Wenn Essen oder Aussehen große Sorgen machen, kann eine {{Essstörung}} dahinterstecken. Dann ist es wichtig, mit jemandem zu {{reden}}.<br><b>Nummer gegen Kummer: 116 111</b> (Mo–Sa 14–20 Uhr, kostenlos und anonym)'}],
      ['dyn',ctx=>{ const t=(ctx.get('tipps').t)||[]; return `<div class="h-box" style="--bc:#E0607E"><div class="h-bt">💚 Meine Medien-Tipps</div><ol style="margin:0;padding-left:1.3em;font:18px/1.45 'Patrick Hand',cursive;color:#1a3d8f">${t.map(i=>`<li>${esc(TIPPS[i])}</li>`).join('')}${ctx.get('eigen').v?`<li>${esc(ctx.get('eigen').v)}</li>`:''}</ol>${t.length?'':'<p style="margin:0;color:#888">(Wähle in Schritt 4 deine Tipps aus.)</p>'}</div>`; }]
,
      ['free',{t:'Das nehme ich mir vor:',h:90}]
    ]}]
  ]}
 ]});

/* =================== STUNDE 9: Pausenfrühstück =================== */
const F9=MP.FOODS;
const chk=box=>{ const has=id=>box.includes(id); const lv=l=>box.some(id=>F9.find(f=>f.id===id).lvl===l);
  return [['🌾 Vollkorn statt Weißmehl',has('vollkorn')&&!has('broetchen')&&!has('croissant')],['🥦 Obst oder Gemüse',lv('o')],['💪 etwas mit Eiweiß (Käse, Ei, Milch)',lv('m')],['💧 Wasser zum Trinken',has('wasser')],['🍫 wenig Süßes',!has('nougat')&&!has('croissant')&&!has('osaft')]]; };
const SB9=['Ich empfehle Vollkornbrot, weil es lange satt macht.','Obst und Gemüse liefern Vitamine.','Käse liefert Eiweiß und Calcium.','Wasser ist der beste Durstlöscher.','Süßes gibt es nur selten.'];
const box9={html:ctx=>{ const d=ctx.data(); d.box=d.box||[]; const c=chk(d.box), stars=c.filter(x=>x[1]).length;
  return `<div class="lunch"><div class="lid"></div><div class="tray">${d.box.length?d.box.map(id=>`<span class="it">${F9.find(f=>f.id===id).e}</span>`).join(''):'<div class="empty">Tippe unten Lebensmittel an.</div>'}</div></div>
  <div class="foods">${F9.map(f=>`<button class="food ${d.box.includes(f.id)?'in':''}" data-f9="${f.id}"><span>${f.e}</span>${esc(f.n)}</button>`).join('')}</div>
  <div class="card"><h3>✅ Brotdosen-Check: ${'⭐'.repeat(stars)}${'☆'.repeat(5-stars)}</h3><ul style="list-style:none;padding:0;margin:0">${c.map(([t,ok])=>`<li style="font-weight:700;padding:3px 0">${ok?'✅':'⬜'} ${t}</li>`).join('')}</ul></div>`},
 mount:(el,ctx)=>{ el.addEventListener('click',e=>{ const b=e.target.closest('[data-f9]'); if(!b)return; const d=ctx.data(); const i=d.box.indexOf(b.dataset.f9); if(i>=0) d.box.splice(i,1); else if(d.box.length<7) d.box.push(b.dataset.f9); ctx.save(); rr(el,box9,ctx); }); }};
const empf={html:ctx=>{ const d=ctx.data(); return `<p class="note">Tippe auf einen Satzbaustein, um ihn einzufügen – oder schreibe selbst.</p><div class="row">${SB9.map((s,i)=>`<button class="chip" data-sb="${i}">+ ${s}</button>`).join('')}</div><textarea class="ta" style="margin-top:10px;min-height:150px" data-et placeholder="Ich empfehle …, weil …">${esc(d.v||'')}</textarea>`},
 mount:(el,ctx)=>{ el.addEventListener('click',e=>{ const b=e.target.closest('[data-sb]'); if(!b)return; const t=el.querySelector('[data-et]'); t.value=(t.value?t.value.trim()+' ':'')+SB9[+b.dataset.sb]; ctx.data().v=t.value; ctx.save(); }); el.addEventListener('input',e=>{ if(e.target.matches('[data-et]')){ ctx.data().v=e.target.value; ctx.save(); } }); }};
const plakat={html:ctx=>{ const b=(ctx.get('box9').box)||[]; const t=ctx.get('empf').v||''; const stars=chk(b).filter(x=>x[1]).length;
  return `<div class="card" style="background:linear-gradient(160deg,#fff4d9,#e2f1eb);border:3px solid #1F6F5C;text-align:center"><span class="kicker">Unser Pausenfrühstück</span><div style="font-size:52px;line-height:1.2">${b.map(id=>F9.find(f=>f.id===id).e).join(' ')||'🍱'}</div><p style="font:600 22px Fredoka">${'⭐'.repeat(stars)}</p><p style="font:22px/1.4 'Patrick Hand',cursive;color:#1a3d8f">${esc(t)||'(Schreibe in Schritt 3 deine Empfehlung.)'}</p></div>`}};
MP.lesson({n:9, th:'B', code:'KIOSK', title:'Unser Pausenfrühstück', frage:'Wie sieht ein gesundes Pausenfrühstück aus?',
 teacher:`<ol><li><b>Brotdosen-Ranking</b> (7 Min.)</li><li><b>Checkliste</b> (5 Min.)</li><li><b>Lernprodukt</b> (18 Min.): Brotdose zusammenstellen und eine begründete Empfehlung schreiben</li><li><b>Galeriegang</b> (8 Min.): iPads auslegen, Plakate ansehen, Feedback geben</li><li><b>Heftseite</b> (7 Min.)</li></ol><p>Optional: Ergebnisse als Empfehlung für den Schulkiosk sammeln.</p>`,
 steps:[
  {label:'Ranking', title:'Das Brotdosen-Ranking', blocks:[
    ['auftrag',{tag:'Dein Auftrag',text:'Drei Kinder zeigen ihre Brotdose. Bringe sie in eine Reihenfolge: von „am ausgewogensten“ bis „am wenigsten ausgewogen“.'}],
    ['order',{items:['🍞🧀🥒🍎💧 Vollkornbrot mit Käse, Gurke, Apfel und Wasser','🥐🍌🥛 Croissant, Banane und Milch','🥖🍫🥤 Weißbrötchen mit Nuss-Nougat-Creme und Cola'],after:'Die erste Brotdose enthält Vollkorn, Gemüse, Obst, Eiweiß und Wasser. Die letzte enthält viel Zucker und kaum Vitamine.'}],
    ['frage']
  ]},
  {label:'Checkliste', title:'Die Brotdosen-Checkliste', blocks:[
    ['auftrag',{nr:1,text:'Entdecke die fünf Regeln für ein gutes Pausenfrühstück.'}],
    ['wissen',{items:[
      {ic:'🌾',t:'Vollkorn',col:'#E9B95B',x:'Vollkornbrot statt Weißbrötchen oder Croissant: Es macht lange satt und liefert Ballaststoffe.'},
      {ic:'🥦',t:'Obst und Gemüse',col:'#6DAE58',x:'Ein Apfel, Paprikastreifen oder Gurke: bringen Vitamine und Frische.'},
      {ic:'💪',t:'Eiweiß',col:'#E0607E',x:'Käse, Quark, Ei oder Milch liefern Baustoffe – wichtig zum Wachsen.'},
      {ic:'💧',t:'Wasser',col:'#4EA3E0',x:'Wasser oder ungesüßter Tee löschen den Durst ohne Zucker.'},
      {ic:'🍫',t:'Wenig Süßes',col:'#9B7FD4',x:'Süßes nur selten – und es soll trotzdem <b>schmecken</b>! Ein gesundes Frühstück darf lecker sein.'}
    ]}]
  ]},
  {label:'Lernprodukt', title:'Lernprodukt: Mein Pausenfrühstück', blocks:[
    ['auftrag',{nr:2,text:'Stelle eine Brotdose zusammen, die du wirklich gern essen würdest und die möglichst viele Sterne bekommt.'}],
    ['custom',{key:'box9',html:box9.html,mount:box9.mount}],
    ['auftrag',{nr:3,text:'Schreibe eine Empfehlung für deine Brotdose. Begründe mit mindestens zwei Regeln.'}],
    ['custom',{key:'empf',html:empf.html,mount:empf.mount}],
    ['hilfen',[['Satzbau','„Ich empfehle …, weil …“ · „… liefert …“ · „Außerdem …“'],['Beispiel','„Ich empfehle Vollkornbrot mit Käse, weil es lange satt macht und Eiweiß liefert. Außerdem trinke ich Wasser, weil es keinen Zucker enthält.“']]]
  ]},
  {label:'Galeriegang', title:'Galeriegang', blocks:[
    ['auftrag',{nr:4,text:'Lege dein iPad mit deinem Plakat aus. Schaut euch gegenseitig die Plakate an und gebt Feedback: 2 Sterne (Lob) und 1 Wunsch.'}],
    ['custom',{key:'plakat',html:plakat.html}],
    ['text',{key:'feedback',label:'Feedback, das ich bekommen habe:',ph:'⭐ … ⭐ … 💭 …',h:110}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Mein gesundes Pausenfrühstück',sections:[
      ['dyn',ctx=>{ const b=(ctx.get('box9').box)||[]; return `<div class="h-box" style="--bc:#86D3BB;text-align:center"><div class="h-bt">🍱 Meine Brotdose</div><div style="font-size:46px;line-height:1.25">${b.map(id=>F9.find(f=>f.id===id).e).join(' ')||'<span style="font:18px Patrick Hand,cursive;color:#999">Zeichne hier deine Brotdose.</span><div style="height:70px"></div>'}</div><div style="font-size:14px;color:#444">${b.map(id=>esc(F9.find(f=>f.id===id).n)).join(' · ')}</div></div>`; }],
      ['p','Ein gesundes Pausenfrühstück enthält {{Vollkornbrot}}, Obst oder {{Gemüse}}, etwas mit {{Eiweiß}} und als Getränk {{Wasser}}. {{Süßes}} gibt es nur selten.'],
      ['dyn',ctx=>{ const t=ctx.get('empf').v||''; return `<div class="h-box" style="--bc:#F39A3D"><div class="h-bt">💬 Meine Empfehlung</div><div style="font:19px/1.45 'Patrick Hand',cursive;color:#1a3d8f;min-height:60px">${esc(t)}</div></div>`; }],
      ['box',{t:'Merke',ic:'⭐',col:'#FFD65C',x:'Eine gute Empfehlung wird immer {{begründet}}: „Ich empfehle …, weil …“'}],
      ['free',{t:'Feedback aus dem Galeriegang:',h:70}]
    ]}]
  ]}
 ]});
})();
