/* Thema A: Nahrung untersuchen – Stunden 1–4 */
(function(){
'use strict';
const {esc}=MP;

/* ---------- Lebensmittel-Daten (pro 100 g, gerundete Durchschnittswerte aus Nährwerttabellen) ---------- */
const FOODS=[
 {id:'vollkorn',e:'🍞',n:'Vollkornbrot',w:43,kh:38.8,f:1.2,ei:6.8,b:8.1,lvl:'g'},
 {id:'broetchen',e:'🥖',n:'Brötchen',w:29.5,kh:55.5,f:1.9,ei:8.5,b:3,lvl:'g'},
 {id:'croissant',e:'🥐',n:'Croissant',w:31.6,kh:34,f:25.8,ei:5.7,b:1,lvl:'s'},
 {id:'butter',e:'🧈',n:'Butter',w:15.3,kh:0.7,f:83.2,ei:0.7,b:0,lvl:'f'},
 {id:'kaese',e:'🧀',n:'Käse (Gouda)',w:45,kh:0,f:28,ei:22.7,b:0,lvl:'m'},
 {id:'ei',e:'🥚',n:'Ei',w:74.4,kh:0.7,f:11.5,ei:12.8,b:0,lvl:'m'},
 {id:'nougat',e:'🍫',n:'Nuss-Nougat-Creme',w:0.8,kh:54,f:31,ei:7,b:4,lvl:'s'},
 {id:'erdnuss',e:'🥜',n:'Erdnüsse',w:1.5,kh:9.4,f:49.4,ei:25.5,b:11.4,lvl:'s'},
 {id:'apfel',e:'🍎',n:'Apfel',w:84.4,kh:11.4,f:0.6,ei:0.3,b:2,lvl:'o'},
 {id:'banane',e:'🍌',n:'Banane',w:73.9,kh:19.6,f:0.3,ei:1.4,b:1.8,lvl:'o'},
 {id:'gurke',e:'🥒',n:'Gurke',w:96.4,kh:1.8,f:0.2,ei:0.6,b:0.5,lvl:'o'},
 {id:'paprika',e:'🫑',n:'Paprika',w:91,kh:2.9,f:0.3,ei:1.2,b:3.6,lvl:'o'},
 {id:'milch',e:'🥛',n:'Milch',w:87.5,kh:4.8,f:3.5,ei:3.3,b:0,lvl:'m'},
 {id:'osaft',e:'🧃',n:'Orangensaft',w:87.6,kh:9,f:0.2,ei:0.7,b:0,lvl:'s',drink:true},
 {id:'wasser',e:'💧',n:'Wasser',w:100,kh:0,f:0,ei:0,b:0,lvl:'w',drink:true}
];
MP.FOODS=FOODS;
const PARTS=[['w','Wasser','--c-w'],['kh','Kohlenhydrate','--c-kh'],['f','Fett','--c-f'],['ei','Eiweiß','--c-ei'],['b','Ballaststoffe','--c-b'],['r','Mineralstoffe & Sonstiges','--c-r']];
const food=id=>FOODS.find(f=>f.id===id);
const rest=f=>Math.max(0,100-f.w-f.kh-f.f-f.ei-f.b);
const fmt=v=>v>0&&v<1?'<1':String(Math.round(v));
MP.legendHTML=()=>`<div class="legend">${PARTS.map(([k,l,c])=>`<span><i style="background:var(${c})"></i>${l}</span>`).join('')}</div>`;
MP.barsHTML=ids=>`<div class="bars">${ids.map(id=>{const f=food(id), v={w:f.w,kh:f.kh,f:f.f,ei:f.ei,b:f.b,r:rest(f)};
  return `<div class="bar-row"><div class="bar-name"><span>${f.e}</span>${esc(f.n)}</div><div class="bar" role="img" aria-label="${esc(f.n)}: ${PARTS.map(([k,l])=>l+' '+fmt(v[k])+' g').join(', ')}">${PARTS.map(([k,l,c])=>v[k]>0?`<div class="seg" style="width:${v[k]}%;background:var(${c})">${v[k]>=9?fmt(v[k])+' g':''}</div>`:'').join('')}</div></div>`}).join('')}</div>`;

/* SVG-Balken für Heftseiten */
const HC={w:'#4EA3E0',kh:'#F39A3D',f:'#F2CB3A',ei:'#E0607E',b:'#6DAE58',r:'#BDB5A6'};
function heftBars(ids,w=340){ const rowH=34, lab=112, bw=w-lab-6; let y=8, out='';
  ids.forEach(id=>{ const f=food(id), v={w:f.w,kh:f.kh,f:f.f,ei:f.ei,b:f.b,r:rest(f)}; let x=lab;
    out+=`<text x="0" y="${y+21}" font-size="13" font-weight="800" fill="#333">${f.e} ${esc(f.n.replace(' (Gouda)',''))}</text>`;
    ['w','kh','f','ei','b','r'].forEach(k=>{ const ww=v[k]/100*bw; if(ww>0){ out+=`<rect x="${x}" y="${y+6}" width="${ww}" height="22" fill="${HC[k]}"/>`; if(v[k]>=10) out+=`<text x="${x+ww/2}" y="${y+21}" font-size="11" font-weight="800" text-anchor="middle" fill="#1d2b27">${Math.round(v[k])}</text>`; x+=ww; } });
    y+=rowH; });
  const leg=[['w','Wasser'],['kh','Kohlenhydrate'],['f','Fett'],['ei','Eiweiß'],['b','Ballaststoffe']];
  leg.forEach(([k,l],i)=>{ const lx=(i%3)*110, ly=y+12+Math.floor(i/3)*20; out+=`<rect x="${lx}" y="${ly-10}" width="12" height="12" rx="3" fill="${HC[k]}"/><text x="${lx+17}" y="${ly}" font-size="12" fill="#333">${l}</text>`; });
  return `<svg viewBox="0 0 ${w} ${y+50}" xmlns="http://www.w3.org/2000/svg">${out}</svg>`; }

/* ---------- Brotdose + Scanner (Stunde 1) ---------- */
const brotdose={
  html:ctx=>{ const d=ctx.data(); d.box=d.box||[]; d.tip=d.tip||{};
    const tray=d.box.length?d.box.map(id=>`<span class="it">${food(id).e}</span>`).join(''):'<div class="empty">Noch leer. Tippe unten auf Lebensmittel, um sie einzupacken.</div>';
    const best=k=>{ const m=Math.max(...d.box.map(id=>food(id)[k])); return d.box.filter(id=>food(id)[k]===m); };
    let h=`<div class="card auftrag"><span class="tag">Dein Auftrag</span><p>Pack deine Brotdose: Tippe 3 bis 6 Lebensmittel an, die du gern in der Pause isst oder trinkst.</p></div>
    <div class="lunch"><div class="lid"></div><div class="tray">${tray}<div class="beam" data-beam></div></div></div>
    <p style="text-align:center;font-weight:800">${d.box.length} von höchstens 6 eingepackt${d.box.length<3?` – noch mindestens ${3-d.box.length}`:' ✓'}</p>
    <div class="foods">${FOODS.map(f=>`<button class="food ${d.box.includes(f.id)?'in':''}" data-food="${f.id}"><span>${f.e}</span>${esc(f.n)}</button>`).join('')}</div>`;
    if(d.box.length>=3){
      const tipRow=(k,l)=>`<h3>${l}</h3><div class="row">${d.box.map(id=>{let cl=d.tip[k]===id?'sel':''; if(d.scan){ if(best(k).includes(id)) cl='right'; else if(d.tip[k]===id) cl='wrong'; } return `<button class="choice ${cl}" data-tip="${k}" data-id="${id}">${food(id).e} ${esc(food(id).n)}</button>`}).join('')}</div>`;
      h+=`<div class="card"><h2 style="margin-top:0">🔍 Ab unter den Scanner!</h2><p>Bevor du deine Brotdose durchleuchtest: Gib zwei Tipps ab.</p>
      ${tipRow('w','Welches Lebensmittel enthält am meisten 💧 Wasser?')}${tipRow('f','Welches enthält am meisten 🧈 Fett?')}
      <p style="text-align:center;margin-top:16px"><button class="btn big" data-scan ${d.tip.w&&d.tip.f?'':'disabled'}>🔍 Brotdose durchleuchten</button></p></div>`; }
    if(d.scan){ const fb=(k,l)=>{ const b=best(k), ok=b.includes(d.tip[k]), f=food(b[0]); return `<div class="feedback ${ok?'ok':'no'}">${ok?'✓ Richtig getippt!':'Knapp daneben!'} Am meisten ${l} hat: ${b.map(id=>food(id).e+' '+esc(food(id).n)).join(', ')} (${fmt(f[k])} g in 100 g).</div>`; };
      h+=`<div class="card"><h3>Das Scan-Ergebnis</h3><p class="note">So viel Gramm stecken in 100 g des Lebensmittels (gerundete Durchschnittswerte).</p>${MP.legendHTML()}${MP.barsHTML(d.box)}</div>${fb('w','Wasser')}${fb('f','Fett')}
      <div class="card info" style="--ic:#4EA3E0"><h3>👀 Schau genau hin!</h3><p style="margin:0">Alle Lebensmittel bestehen aus den <b>gleichen Bausteinen</b> – nur in ganz unterschiedlichen Mengen. Fast überall steckt viel Wasser drin!</p></div>`; }
    return h; },
  mount:(el,ctx)=>{ el.addEventListener('click',async e=>{ const d=ctx.data(); const b=e.target.closest('button'); if(!b) return; const y=scrollY;
    if(b.dataset.food){ const i=d.box.indexOf(b.dataset.food); if(i>=0) d.box.splice(i,1); else if(d.box.length<6) d.box.push(b.dataset.food); else return; d.scan=false; ['w','f'].forEach(k=>{ if(!d.box.includes(d.tip[k])) delete d.tip[k]; }); }
    else if(b.dataset.tip){ d.tip[b.dataset.tip]=b.dataset.id; d.scan=false; }
    else if(b.dataset.scan!==undefined){ const beam=el.querySelector('[data-beam]'); el.querySelector('.lunch').scrollIntoView({behavior:'smooth',block:'center'}); if(beam&&!matchMedia('(prefers-reduced-motion: reduce)').matches){ beam.classList.add('go'); await new Promise(r=>setTimeout(r,1400)); } d.scan=true; ctx.save(); MP.rerender(el,'custom',{html:brotdose.html},ctx); const r=el.querySelector('.bars'); if(r) r.scrollIntoView({behavior:'smooth',block:'center'}); return; }
    else return;
    ctx.save(); MP.rerender(el,'custom',{html:brotdose.html},ctx); scrollTo(0,y); }); }
};
MP.brotdose=brotdose;

/* ---------- kleine SVG-Bilder für Heftseiten ---------- */
const svgStarch=`<svg viewBox="0 0 340 170" xmlns="http://www.w3.org/2000/svg"><ellipse cx="95" cy="128" rx="80" ry="30" fill="#c99a52"/><ellipse cx="95" cy="120" rx="74" ry="26" fill="#f3e2a9"/><ellipse cx="95" cy="118" rx="22" ry="9" fill="#2b1650"/><text x="95" y="166" text-anchor="middle" font-size="13" font-weight="800" fill="#333">Kartoffel: blauviolett</text>
<ellipse cx="250" cy="128" rx="62" ry="24" fill="#3e8e3e"/><ellipse cx="250" cy="122" rx="56" ry="20" fill="#e8f5c8"/><ellipse cx="250" cy="120" rx="18" ry="7" fill="#a0612b"/><text x="250" y="166" text-anchor="middle" font-size="13" font-weight="800" fill="#333">Gurke: bleibt braun</text>
<g transform="translate(95,98)"><path d="M-5,-80 L5,-80 L5,-14 L1.5,0 L-1.5,0 L-5,-14Z" fill="#e3eef5" stroke="#8fa7b5" stroke-width="2"/><ellipse cx="0" cy="-92" rx="10" ry="15" fill="#d23c2c"/></g></svg>`;
const svgPaper=`<svg viewBox="0 0 340 170" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="lg" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#fff7c9"/><stop offset="1" stop-color="#fff7c9" stop-opacity="0"/></radialGradient></defs><circle cx="170" cy="85" r="95" fill="url(#lg)"/>
<rect x="40" y="20" width="260" height="130" rx="4" fill="#ecebe3" stroke="#bbb"/><circle cx="115" cy="80" r="34" fill="#fffef0" stroke="#e2cf8a" stroke-width="3"/><circle cx="225" cy="80" r="34" fill="none" stroke="#999" stroke-dasharray="5 5" stroke-width="2"/>
<text x="115" y="138" text-anchor="middle" font-size="14" font-weight="800" fill="#333">Speiseöl</text><text x="225" y="138" text-anchor="middle" font-size="14" font-weight="800" fill="#333">Wasser</text></svg>`;
const svgTubes=`<svg viewBox="0 0 680 170" xmlns="http://www.w3.org/2000/svg"><rect x="40" y="110" width="300" height="10" fill="#b98a5a"/>
${[['Wasser','#3e7fd8'],['Flasche B','#d9531e'],['Honig','#d9531e'],['Apfelsaft','#d9531e']].map(([n,c],i)=>`<g transform="translate(${80+i*70},10)"><rect x="-15" y="0" width="30" height="130" rx="15" fill="#eef6fa" stroke="#8fa7b5" stroke-width="2"/><rect x="-11" y="60" width="22" height="66" rx="10" fill="${c}"/><text x="0" y="156" text-anchor="middle" font-size="12" font-weight="800" fill="#333">${n}</text></g>`).join('')}
${[['Eiklar','#3f9d5a'],['Milch','#3f9d5a'],['Wasser','#f2d34a']].map(([n,c],i)=>`<g transform="translate(${440+i*80},20)"><rect x="-9" y="0" width="18" height="110" fill="#fff" stroke="#aaa"/><rect x="-9" y="88" width="18" height="20" fill="${c}"/><text x="0" y="146" text-anchor="middle" font-size="12" font-weight="800" fill="#333">${n}</text></g>`).join('')}</svg>`;
const svgCase=`<svg viewBox="0 0 680 120" xmlns="http://www.w3.org/2000/svg">${[1,2,3,4].map(i=>`<g transform="translate(${40+(i-1)*120},10)"><path d="M0 20 L8 100 L72 100 L80 20Z" fill="#dfe7ea" stroke="#8fa7b5" stroke-width="3"/><rect x="18" y="45" width="44" height="30" rx="6" fill="#fff"/><text x="40" y="67" text-anchor="middle" font-size="18" font-weight="800" fill="#333">${i}</text></g>`).join('')}<g transform="translate(560,18)"><circle cx="40" cy="40" r="32" fill="rgba(180,220,255,.5)" stroke="#355" stroke-width="8"/><rect x="62" y="64" width="16" height="44" rx="6" fill="#6b4423" transform="rotate(-40 70 86)"/></g></svg>`;

/* =================== STUNDE 1 =================== */
MP.lesson({n:1, th:'A', code:'BROTDOSE', title:'Was steckt in meiner Brotdose?', frage:'Woraus besteht unsere Nahrung?',
 teacher:`<ol><li><b>Rätsel</b> (5 Min.): Schätzen und auflösen. Nahrung und Wasser sind lebenswichtig.</li><li><b>Brotdose</b> (10 Min.): Packen, zwei Tipps abgeben, durchleuchten. Beobachtung im Plenum: alle Lebensmittel bestehen aus den gleichen Bausteinen.</li><li><b>Wissensbausteine + Zuordnen</b> (12 Min.)</li><li><b>Sortier-Spiel</b> (8 Min.)</li><li><b>Heftseite</b> (10 Min.)</li></ol><p>Material: keines. Die Nährwerte sind gerundete Durchschnittswerte pro 100 g.</p>`,
 steps:[
  {label:'Rätsel', title:'Das Überlebens-Rätsel', intro:'Stell dir vor, jemand ist allein auf einer Insel gestrandet. Was meinst du?', blocks:[
    ['choice',{key:'r1',q:'🍞 Wie lange kann ein Mensch ohne <u>Essen</u> überleben, wenn er genug trinkt?',o:['ein paar Stunden','ein paar Tage','ein paar Wochen','ein paar Jahre'],a:2,after:'Ohne Essen hält man es – wenn man trinkt – mehrere Wochen aus.'}],
    ['choice',{key:'r2',q:'💧 Und wie lange ohne <u>Trinken</u>?',o:['ein paar Stunden','ein paar Tage','ein paar Wochen','ein paar Jahre'],a:1,after:'Ohne Trinken nur wenige Tage! Faustregel: etwa 3 Tage ohne Wasser, etwa 3 Wochen ohne Nahrung. Beides ist lebensgefährlich.'}],
    ['info',{t:'🤔 Erstaunlich, oder?',x:'<p style="margin:0">Wasser und Nahrung sind lebenswichtig. Aber was steckt eigentlich in unserem Essen? Gleich untersuchst du deine eigene Brotdose!</p>',col:'#4EA3E0'}]
  ]},
  {label:'Brotdose', title:'Pack deine Brotdose', blocks:[
    ['custom',{key:'box',html:brotdose.html,mount:brotdose.mount}],
    ['frage']
  ]},
  {label:'Wissen', title:'Die Bausteine unserer Nahrung', blocks:[
    ['auftrag',{nr:1,text:'Entdecke die sieben Nahrungsbestandteile: Tippe auf jeden Wissensbaustein und lies ihn genau.'}],
    ['wissen',{items:[
      {ic:'🍝',t:'Kohlenhydrate',col:'#F39A3D',x:'Dazu gehören Zucker und Stärke, z. B. in Brot, Nudeln, Kartoffeln und Obst. Sie sind die wichtigste <b>Energiequelle</b> – Gehirn und Muskeln nutzen sie besonders schnell.'},
      {ic:'🧈',t:'Fette',col:'#F2CB3A',x:'In Butter, Öl, Käse und Nüssen. Fette liefern sehr viel Energie, pro Gramm mehr als doppelt so viel wie Kohlenhydrate. Der Körper speichert sie als <b>Vorrat</b> – das Fettpolster schützt auch vor Kälte.'},
      {ic:'🥚',t:'Eiweiße (Proteine)',col:'#E0607E',x:'In Milch, Käse, Eiern, Fleisch, Fisch und Linsen. Eiweiße sind <b>Baustoffe</b>: Daraus baut der Körper Muskeln, Haut, Haare und Organe auf. Beim Wachsen besonders wichtig!'},
      {ic:'🍊',t:'Vitamine',col:'#9B7FD4',x:'Vor allem in Obst und Gemüse. Vitamine sind <b>Schutzstoffe</b>: Vitamin C hilft z. B. den Abwehrkräften. Man braucht nur kleine Mengen – aber regelmäßig. Energie liefern sie nicht.'},
      {ic:'🦴',t:'Mineralstoffe',col:'#BDB5A6',x:'Zum Beispiel <b>Calcium</b> aus Milch und Käse für feste Knochen und Zähne oder <b>Eisen</b> für das Blut. Auch hier reichen kleine Mengen.'},
      {ic:'🌾',t:'Ballaststoffe',col:'#6DAE58',x:'In Vollkornbrot, Haferflocken, Obst und Gemüse. Der Körper kann sie kaum verdauen. Sie quellen auf, machen lange <b>satt</b> und halten den Darm in Bewegung.'},
      {ic:'💧',t:'Wasser',col:'#4EA3E0',x:'Dein Körper besteht zu mehr als der Hälfte aus Wasser. Im Blut <b>transportiert</b> es Stoffe durch den Körper, beim Schwitzen kühlt es dich. Ohne Wasser überlebt man nur wenige Tage.'}
    ]}],
    ['auftrag',{nr:2,text:'Ordne jedem Nahrungsbestandteil seine Aufgabe im Körper zu.'}],
    ['match',{pairs:[['Kohlenhydrate','schneller Treibstoff für Gehirn und Muskeln'],['Fette','Energievorrat und Schutz vor Kälte'],['Eiweiße','Baumaterial für Muskeln, Haut und Haare'],['Vitamine','Schutzstoffe für die Abwehrkräfte'],['Mineralstoffe','z. B. Calcium für feste Knochen'],['Ballaststoffe','machen satt und halten den Darm in Bewegung'],['Wasser','transportiert Stoffe und kühlt beim Schwitzen']]}],
    ['hilfen',[['Schlüsselwörter','Lies in jedem Wissensbaustein das fett gedruckte Wort. Es verrät die Aufgabe.'],['Energie oder Baustoff?','Zwei Bestandteile liefern vor allem Energie: <b>Kohlenhydrate</b> (schnell) und <b>Fette</b> (Vorrat). Calcium ist ein <b>Mineralstoff</b>.']]],
    ['sprint',{text:'Erkläre das Rätsel vom Anfang: Warum hält man es ohne Essen mehrere Wochen aus, ohne Trinken aber nur wenige Tage?',loes:'Der Körper hat einen Energievorrat: das Fettpolster. Davon kann er mehrere Wochen leben. Einen großen Wasservorrat hat er nicht – und er verliert jeden Tag Wasser beim Schwitzen, Atmen und über den Urin.'}]
  ]},
  {label:'Spiel', title:'Wo steckt viel davon?', blocks:[
    ['auftrag',{nr:3,text:'Sortiere die Lebensmittel nach dem Nährstoff, von dem sie besonders viel enthalten.'}],
    ['sort',{cats:[{id:'kh',t:'⚡ viel Kohlenhydrate',col:'#F39A3D'},{id:'f',t:'🧈 viel Fett',col:'#F2CB3A'},{id:'ei',t:'💪 viel Eiweiß',col:'#E0607E'}],
      items:[{t:'Nudeln',e:'🍝',c:'kh'},{t:'Brot',e:'🍞',c:'kh'},{t:'Kartoffel',e:'🥔',c:'kh'},{t:'Reis',e:'🍚',c:'kh'},{t:'Butter',e:'🧈',c:'f'},{t:'Speiseöl',e:'🫒',c:'f'},{t:'Sahne',e:'🍶',c:'f'},{t:'Magerquark',e:'🥣',c:'ei'},{t:'Hähnchenbrust',e:'🍗',c:'ei'},{t:'Fisch',e:'🐟',c:'ei'}]}],
    ['info',{t:'⚡ Betriebsstoffe und 🧱 Baustoffe',x:'<p style="margin:0">Kohlenhydrate und Fette liefern die Energie für alles, was der Körper tut – man nennt sie auch <b>Betriebsstoffe</b>. Eiweiße braucht der Körper vor allem als <b>Baustoffe</b>, um zu wachsen und sich zu erneuern.</p>'}],
    ['quiz',{qs:[{q:'Welcher Nährstoff ist vor allem ein Baustoff?',o:['Fett','Eiweiß','Zucker'],a:1,why:'Aus Eiweißen baut der Körper Muskeln, Haut und Haare.'},{q:'Was liefert keine Energie?',o:['Kohlenhydrate','Fette','Vitamine'],a:2,why:'Vitamine sind Schutzstoffe – sie liefern keine Energie.'},{q:'Welches Lebensmittel enthält am meisten Wasser?',o:['Gurke','Brot','Käse'],a:0,why:'Gurke besteht zu über 95 % aus Wasser.'}]}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Die Bestandteile unserer Nahrung',sections:[
      ['p','Unsere Nahrung besteht aus verschiedenen {{Nahrungsbestandteilen}}. Die drei {{Nährstoffe}} heißen Kohlenhydrate, Fette und {{Eiweiße}}.'],
      ['row',{cols:'1.1fr 1fr',items:[['svg',{svg:heftBars(['vollkorn','kaese','gurke']),cap:'So viel Gramm stecken in 100 g'}],
        ['box',{t:'Merke',ic:'⭐',col:'#4EA3E0',x:'Alle Lebensmittel bestehen aus den gleichen Bausteinen – nur in unterschiedlichen {{Mengen}}. Ohne {{Wasser}} überlebt der Mensch nur wenige Tage.'}]]}],
      ['row',{items:[['box',{t:'Betriebsstoffe',ic:'⚡',col:'#F39A3D',x:'{{Kohlenhydrate}} und Fette liefern dem Körper {{Energie}} für alle Lebensvorgänge.'}],
        ['box',{t:'Baustoffe',ic:'🧱',col:'#E0607E',x:'Aus Eiweißen baut der Körper {{Muskeln}}, Haut und Haare auf – wichtig zum {{Wachsen}}.'}]]}],
      ['table',{head:['Weitere Bestandteile','Aufgabe im Körper'],rows:[['🍊 Vitamine','{{Schutzstoffe}}, z. B. für die Abwehrkräfte'],['🦴 Mineralstoffe','z. B. Calcium für feste {{Knochen}} und Zähne'],['🌾 Ballaststoffe','machen lange {{satt}} und halten den Darm in Bewegung'],['💧 Wasser','{{transportiert}} Stoffe im Blut und kühlt beim Schwitzen']]}],
      ['free',{t:'In meiner Brotdose steckt vor allem …',h:80}]
    ]}]
  ]}
 ]});

/* =================== STUNDE 2 =================== */
const IOD={id:'iod',short:'Iod-Lösung',l1:'Iod-Kalium-',l2:'iodid-Lösung',col:'#8a4b1c',glass:'#6b4423',cap:'#222',need:3};
const iodReact=(t,a)=>a.iod?{col:t.st?'#2b1650':'#a0612b',obs:t.st?'Tropfen wird blauviolett':'Tropfen bleibt braun',pos:!!t.st}:null;
MP.IOD=IOD; MP.iodReact=iodReact;
MP.lesson({n:2, th:'A', code:'KARTOFFEL', title:'Lebensmittel-Labor I: Stärke und Fett', frage:'Wie können wir Stärke und Fett in Lebensmitteln nachweisen?',
 teacher:`<ol><li><b>Tropfen-Rätsel</b> (8 Min.): virtuell pipettieren, Vermutung</li><li><b>Wissensbausteine</b> (8 Min.)</li><li><b>Labor Stärke</b> (10 Min.): virtuell und/oder echt</li><li><b>Labor Fett + Sortieren</b> (10 Min.)</li><li><b>Heftseite</b> (9 Min.)</li></ol><p><b>Material für den echten Versuch:</b> Iod-Kaliumiodid-Lösung in Tropfflaschen, Schutzbrillen, weiße Teller/Tabletts, Lebensmittelproben (Kartoffel, Brot, Nudeln, Gurke, Apfel, Käse), Papier, Bleistift, Reibschale, Wasser. Gefährdungsbeurteilung beachten.</p>`,
 steps:[
  {label:'Rätsel', title:'Das Tropfen-Rätsel', intro:'Eine Forscherin tropft eine braune Flüssigkeit auf drei Lebensmittel. Mach es nach – du bist jetzt im Labor!', blocks:[
    ['lab',{key:'lab0',mode:'pip',type:'dish',goggles:true,title:'Probiere es selbst',reagents:[IOD],react:iodReact,deut:['enthält Stärke','enthält keine Stärke'],
      targets:[{n:'Kartoffel',e:'🥔',st:1},{n:'Gurke',e:'🥒'},{n:'Brot',e:'🍞',st:1}]}],
    ['choice',{key:'v1',q:'Was vermutest du: Warum verfärbt sich der Tropfen nur auf Kartoffel und Brot?',o:['Kartoffel und Brot sind wärmer.','In Kartoffel und Brot steckt ein Stoff, der die Farbe verändert.','Die Gurke ist zu nass.'],a:1,after:'Genau! Die braune Lösung macht einen bestimmten Nährstoff sichtbar: die Stärke.'}],
    ['frage']
  ]},
  {label:'Wissen', title:'Wissensbausteine: Nachweise', blocks:[
    ['auftrag',{nr:1,text:'Entdecke alle Wissensbausteine. Erkläre danach in eigenen Worten, was ein Nachweis ist.'}],
    ['wissen',{items:[
      {ic:'🔎',t:'Nachweis',col:'#1F6F5C',x:'Mit einem Nachweis findet man heraus, ob ein bestimmter Stoff in einer Probe steckt – auch wenn man ihn nicht sehen kann.'},
      {ic:'🧴',t:'Nachweisstoff',col:'#1F6F5C',x:'Ein Nachweisstoff macht einen anderen Stoff sichtbar, zum Beispiel durch eine <b>Farbänderung</b>.'},
      {ic:'🥔',t:'Stärke',col:'#9B7FD4',x:'Stärke ist ein Kohlenhydrat. Pflanzen wie Kartoffeln, Getreide und Reis speichern darin ihren Vorrat. In den Zellen liegt sie als winzige Stärkekörner.'},
      {ic:'🟤',t:'Iod-Kaliumiodid-Lösung',col:'#8a4b1c',x:'Die braune Lösung ist der Nachweisstoff für Stärke. Trifft sie auf Stärke, färbt sie sich <b>blauviolett bis schwarz</b>. Ohne Stärke bleibt sie braun.'},
      {ic:'📄',t:'Fettfleckprobe',col:'#F2CB3A',x:'Fett hinterlässt auf Papier einen <b>durchscheinenden Fleck</b>, der auch nach dem Trocknen bleibt. Wasser verdunstet – sein Fleck verschwindet.'},
      {ic:'💧',t:'Kontrollversuch',col:'#4EA3E0',x:'Man macht denselben Versuch mit Wasser. So sieht man, wie das Ergebnis <b>ohne</b> den gesuchten Stoff aussieht, und kann vergleichen.'},
      {ic:'🥽',t:'Sicherheit im Labor',col:'#E9512F',x:'Schutzbrille auf! Nachweisstoffe nicht in Mund oder Augen bringen. Lebensmittel aus Versuchen werden nie gegessen. Danach Hände waschen.'}
    ]}],
    ['text',{key:'nachweis',label:'Ein Nachweis ist …',ph:'Mit einem Nachweis kann man …',h:90}],
    ['hilfen',[['Satzanfang','„Mit einem Nachweis kann man herausfinden, ob …“'],['Beispiel','„Mit einem Nachweis kann man herausfinden, ob ein Stoff in einer Probe steckt. Ein Nachweisstoff macht ihn sichtbar, z. B. durch eine Farbänderung.“']]]
  ]},
  {label:'Labor: Stärke', title:'Labor: Stärkenachweis', blocks:[
    ['auftrag',{nr:2,text:'Untersuche weitere Lebensmittel auf Stärke: Schutzbrille auf, Flasche öffnen, Pipette aufziehen und auf jede Probe 3 Tropfen geben. Deute deine Beobachtungen im Laborbuch.'}],
    ['lab',{key:'lab1',mode:'pip',type:'dish',goggles:true,reagents:[IOD],react:iodReact,deut:['enthält Stärke','enthält keine Stärke'],
      targets:[{n:'Nudeln',e:'🍝',st:1},{n:'Reis',e:'🍚',st:1},{n:'Apfel',e:'🍎'},{n:'Käse',e:'🧀'},{n:'Pommes',e:'🍟',st:1},{n:'Wasser',e:'💧'}]}],
    ['versuch',{title:'Im echten Labor: Stärkenachweis',safe:'Schutzbrille tragen. Iod-Kaliumiodid-Lösung färbt Haut und Kleidung. Nichts probieren!',mat:'Lebensmittelproben, weißes Tablett oder Teller, Iod-Kaliumiodid-Lösung in der Tropfflasche, Wasser',
      steps:['Lege kleine Proben der Lebensmittel nebeneinander auf das Tablett.','Gib auf jede Probe 3 Tropfen Iod-Kaliumiodid-Lösung.','Kontrollversuch: Gib 3 Tropfen auf etwas Wasser.','Beobachte die Farbe und trage sie in die Tabelle ein.']}],
    ['proto',{key:'protoS',title:'Protokoll: Stärkenachweis',frage:'Welche Lebensmittel enthalten Stärke?',rows:5,first:['Wasser (Kontrolle)'],cols:[{t:'Lebensmittel',ph:'z. B. Brot'},{t:'Vermutung',o:['Stärke','keine Stärke']},{t:'Beobachtung: Farbe',o:['braun','blauviolett']},{t:'Deutung',o:['enthält Stärke','keine Stärke']}]}]
  ]},
  {label:'Labor: Fett', title:'Labor: Fettfleckprobe', blocks:[
    ['auftrag',{nr:3,text:'Untersuche die Lebensmittel mit der Fettfleckprobe: Probe mit dem Spatel nehmen, auf den passenden Kreis reiben, föhnen und gegen das Licht halten.'}],
    ['lab',{key:'lab2',mode:'paper',deut:['enthält Fett','enthält kein Fett'],targets:[{n:'Butter',e:'🧈',fat:1},{n:'Brot',e:'🍞'},{n:'Speiseöl',e:'🫒',fat:1},{n:'Apfel',e:'🍎'},{n:'Erdnuss',e:'🥜',fat:1},{n:'Wasser',e:'💧'}]}],
    ['auftrag',{nr:4,text:'Fasse zusammen: Sortiere die Lebensmittel. Was enthalten sie?'}],
    ['sort',{cats:[{id:'s',t:'🟣 Stärke',col:'#9B7FD4'},{id:'f',t:'🟡 Fett',col:'#F2CB3A'},{id:'sf',t:'🟣🟡 beides',col:'#F39A3D'},{id:'n',t:'⚪ beides nicht',col:'#BDB5A6'}],
      items:[{t:'Kartoffel',e:'🥔',c:'s'},{t:'Nudeln',e:'🍝',c:'s'},{t:'Reis',e:'🍚',c:'s'},{t:'Butter',e:'🧈',c:'f'},{t:'Speiseöl',e:'🫒',c:'f'},{t:'Sahne',e:'🍶',c:'f'},{t:'Pommes',e:'🍟',c:'sf'},{t:'Chips',e:'🥔',c:'sf'},{t:'Gurke',e:'🥒',c:'n'},{t:'Wasser',e:'💧',c:'n'}]}],
    ['sprint',{text:'Im echten Labor zerreibt man feste Proben in einer Reibschale. Warum muss man die Reibschale nach jeder Probe gründlich spülen? Und warum macht man den Versuch auch mit Wasser?',loes:'Damit keine Reste der vorherigen Probe das nächste Ergebnis verfälschen. Mit Wasser sieht man, wie das Ergebnis ohne Fett aussieht – zum Vergleichen (Kontrollversuch).'}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Nährstoffe nachweisen: Stärke und Fett',sections:[
      ['row',{items:[['box',{t:'Stärkenachweis',ic:'🥔',col:'#9B7FD4',x:'Nachweisstoff: {{Iod-Kaliumiodid-Lösung}} (braun).<br>Enthält eine Probe Stärke, färbt sich die Stelle {{blauviolett}}. Ohne Stärke bleibt sie {{braun}}.'}],
        ['box',{t:'Fettnachweis',ic:'📄',col:'#F2CB3A',x:'Mit der {{Fettfleckprobe}}: Probe auf Papier reiben, trocknen lassen, gegen das Licht halten. Bleibt ein {{durchscheinender}} Fleck, enthält die Probe Fett.'}]]}],
      ['row',{items:[['svg',{svg:svgStarch,cap:'Stärkenachweis mit Iod-Kaliumiodid-Lösung'}],['svg',{svg:svgPaper,cap:'Fettfleckprobe gegen das Licht'}]]}],
      ['table',{head:['Lebensmittel','enthält Stärke?','enthält Fett?'],rows:[['🥔 Kartoffel','ja','nein'],['🧈 Butter','nein','ja'],['🍟 Pommes','{{ja}}','{{ja}}'],['🥒 Gurke','{{nein}}','{{nein}}']]}],
      ['row',{items:[['box',{t:'Kontrollversuch',ic:'💧',col:'#4EA3E0',x:'Man macht denselben Versuch mit {{Wasser}}, um die Ergebnisse vergleichen zu können.'}],
        ['box',{t:'Merke',ic:'⭐',col:'#FFD65C',x:'Ein Stoff, der einen anderen Stoff sichtbar macht, heißt {{Nachweisstoff}}.'}]]}]
,
      ['free',{t:'Platz für Notizen und Zeichnungen:',h:90}]
    ]}]
  ]}
 ]});

/* =================== STUNDE 3 =================== */
const BEN={id:'ben',short:'Benedict',l1:'Benedict-',l2:'Reagenz',col:'#2f6fd0',glass:'#4f6f8f',cap:'#1b3a63',need:3};
const benReact=(t,a,h)=>a.ben?(h&&t.z?{col:'#d9531e',obs:'Lösung wird orange-rot',pos:true}:{col:'#3e7fd8',obs:'Lösung bleibt blau',pos:false}):null;
MP.BEN=BEN; MP.benReact=benReact;
const bottleAB=`<svg viewBox="0 0 420 200" style="max-width:420px;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg">${['A','B'].map((l,i)=>`<g transform="translate(${110+i*200},10)"><rect x="-45" y="50" width="90" height="135" rx="16" fill="rgba(225,240,248,.8)" stroke="#8fa7b5" stroke-width="3"/><rect x="-40" y="80" width="80" height="100" rx="12" fill="#eaf4f9"/><rect x="-16" y="20" width="32" height="34" fill="rgba(225,240,248,.8)" stroke="#8fa7b5" stroke-width="3"/><rect x="-20" y="6" width="40" height="20" rx="5" fill="#333"/><rect x="-30" y="110" width="60" height="36" rx="6" fill="#fff"/><text y="136" text-anchor="middle" font-size="24" font-weight="800" fill="#333">${l}</text></g>`).join('')}</svg>`;
MP.lesson({n:3, th:'A', code:'HONIG', title:'Lebensmittel-Labor II: Zucker und Eiweiß', frage:'Wie können wir Zucker und Eiweiß nachweisen?',
 teacher:`<ol><li><b>Flaschen-Geheimnis</b> (5 Min.)</li><li><b>Wissensbausteine</b> (8 Min.)</li><li><b>Labor Zucker</b> mit Wasserbad (12 Min.)</li><li><b>Labor Eiweiß</b> + Memory (10 Min.)</li><li><b>Heftseite</b> (10 Min.)</li></ol><p><b>Material für den echten Versuch:</b> Benedict-Reagenz (schulintern alternativ Fehling-Probe: Fehling I + II, Erhitzen, ziegelrot), Heizplatte, Becherglas als Wasserbad (ca. 70 °C), Thermometer, Reagenzgläser + Ständer, Traubenzuckerlösung, Honiglösung, Protein-Teststreifen, Eiklar-Lösung, Milch, zerriebene Bohnen, Schutzbrillen. Gefährdungsbeurteilung beachten.</p>`,
 steps:[
  {label:'Geheimnis', title:'Das Flaschen-Geheimnis', blocks:[
    ['html',`<div class="card">${bottleAB}<p style="text-align:center;margin:8px 0 0"><b>In einer Flasche ist Wasser, in der anderen Traubenzuckerlösung.</b><br>Beide sehen genau gleich aus – und probieren ist im Labor verboten!</p></div>`],
    ['choice',{key:'tipp',q:'Dein Tipp: In welcher Flasche ist der Zucker?',o:['Flasche A','Flasche B'],after:'Dein Tipp ist notiert. Im Labor findest du heraus, ob du richtig liegst!'}],
    ['choice',{key:'wie',q:'Wie können Forscherinnen und Forscher es herausfinden, ohne zu probieren?',o:['Ganz genau hinschauen','Daran riechen','Einen Nachweis machen'],a:2,after:'Mit einem Nachweisstoff, der Zucker sichtbar macht!'}],
    ['frage']
  ]},
  {label:'Wissen', title:'Wissensbausteine: Zucker und Eiweiß', blocks:[
    ['auftrag',{nr:1,text:'Entdecke alle Wissensbausteine. Beantworte danach die Quizfragen.'}],
    ['wissen',{items:[
      {ic:'🍬',t:'Zucker',col:'#F39A3D',x:'Zucker ist ein Kohlenhydrat. Traubenzucker und Fruchtzucker stecken z. B. in Obst, Saft und Honig. In Wasser gelöst ist Zucker <b>unsichtbar</b>.'},
      {ic:'🔵',t:'Benedict-Reagenz',col:'#2f6fd0',x:'Ein <b>blauer</b> Nachweisstoff für Zucker. Man gibt ihn zur Probe und erwärmt beides im Wasserbad. Enthält die Probe Zucker, wird die Lösung <b>orange bis ziegelrot</b>.'},
      {ic:'♨️',t:'Wasserbad',col:'#E9512F',x:'Die Reagenzgläser werden in heißes Wasser (etwa 70 °C) gestellt. So wird es gleichmäßig warm. Achtung, heiß!'},
      {ic:'🥚',t:'Eiweiß',col:'#E0607E',x:'Eiweiße (Proteine) sind Baustoffe. Sie stecken z. B. in Eiern, Milch, Käse, Fleisch, Fisch und Bohnen.'},
      {ic:'📏',t:'Protein-Teststreifen',col:'#6DAE58',x:'Auf dem Streifen sitzt ein Testfeld mit einem Nachweisstoff. Taucht man ihn kurz in eine eiweißhaltige Probe, <b>verfärbt sich das Testfeld</b>. Für jede Probe nimmt man einen neuen Streifen.'},
      {ic:'🥣',t:'Feste Proben',col:'#BDB5A6',x:'Feste Lebensmittel wie Bohnen zerreibt man vorher mit etwas Wasser. So kann der Nachweisstoff die Stoffe erreichen.'}
    ]}],
    ['quiz',{qs:[{q:'Mit welchem Nachweisstoff findet man Zucker?',o:['Iod-Kaliumiodid-Lösung','Benedict-Reagenz','Wasser'],a:1,why:'Benedict-Reagenz wird beim Erwärmen mit Zucker orange-rot.'},{q:'Was braucht man beim Zuckernachweis zusätzlich?',o:['ein Wasserbad','einen Föhn','Papier'],a:0,why:'Die Probe mit dem Benedict-Reagenz muss im Wasserbad erwärmt werden.'},{q:'Wie weist man Eiweiß nach?',o:['mit der Fettfleckprobe','mit einem Protein-Teststreifen','durch Probieren'],a:1,why:'Das Testfeld verfärbt sich, wenn Eiweiß in der Probe ist.'}]}]
  ]},
  {label:'Labor: Zucker', title:'Labor: Zuckernachweis', blocks:[
    ['auftrag',{nr:2,text:'Löse das Flaschen-Geheimnis! Gib in jedes Reagenzglas 3 Tropfen Benedict-Reagenz. Schalte dann die Heizplatte ein und stelle die Gläser ins Wasserbad.'}],
    ['lab',{key:'lab1',mode:'pip',type:'tube',goggles:true,reagents:[BEN],react:benReact,heat:{temp:70,min:10},deut:['enthält Zucker','enthält keinen Zucker'],
      ready:(t,a,h)=>h&&(a.ben||0)>=3,
      targets:[{n:'Flasche A',base:'#eef5f8'},{n:'Flasche B',base:'#eef5f8',z:1},{n:'Honig-Lösung',base:'#f6e2a5',z:1},{n:'Apfelsaft',base:'#f3d98b',z:1},{n:'Wasser (Kontrolle)',base:'#eef5f8'}]}],
    ['choice',{key:'loes',q:'Und? In welcher Flasche war der Zucker?',o:['Flasche A','Flasche B'],a:1,after:'In Flasche B war Traubenzuckerlösung – das Benedict-Reagenz hat es gezeigt. Hattest du richtig getippt?'}],
    ['versuch',{title:'Im echten Labor: Zuckernachweis',col:'#2f6fd0',safe:'Schutzbrille tragen. Vorsicht, heißes Wasserbad! Benedict-Reagenz nicht auf die Haut bringen.',mat:'Heizplatte, Becherglas mit Wasser, Thermometer, Reagenzgläser im Ständer, Benedict-Reagenz, Proben, Wasser',
      steps:['Erhitze das Wasser im Becherglas auf etwa 70 °C.','Fülle in jedes Reagenzglas etwas Probe, in eines nur Wasser (Kontrollversuch).','Gib in jedes Glas etwa gleich viel Benedict-Reagenz und schüttle vorsichtig.','Stelle die Gläser etwa 10 Minuten ins Wasserbad und beobachte die Farbe.']}]
  ]},
  {label:'Labor: Eiweiß', title:'Labor: Eiweißnachweis', blocks:[
    ['auftrag',{nr:3,text:'Teste die Proben mit Protein-Teststreifen. Nimm für jede Probe einen neuen Streifen und vergleiche mit der Farbskala auf der Dose.'}],
    ['lab',{key:'lab2',mode:'strip',neg:'#f2d34a',pos:'#3f9d5a',deut:['enthält Eiweiß','enthält kein Eiweiß'],
      targets:[{n:'Eiklar-Lösung',e:'🥚',prot:1},{n:'Milch',e:'🥛',prot:1,col:'#fbfaf5'},{n:'Bohnen',e:'🫘',prot:1,col:'#e9dcc6'},{n:'Apfelsaft',e:'🧃',col:'#f3d98b'},{n:'Traubenzucker',e:'🍬'},{n:'Wasser',e:'💧'}]}],
    ['auftrag',{tag:'Spiel',text:'Nachweis-Memory: Finde die passenden Paare.'}],
    ['memory',{key:'mem',pairs:[['Iod-Kaliumiodid-Lösung','Stärke'],['Fettfleckprobe','Fett'],['Benedict-Reagenz','Zucker'],['Protein-Teststreifen','Eiweiß'],['blauviolett','Stärke ist da'],['orange-rot','Zucker ist da']]}],
    ['sprint',{text:'Plane einen Versuch: Wie findest du heraus, ob Käse Eiweiß enthält? Schreibe die Schritte auf.',loes:'Käse mit etwas Wasser zerreiben. Einen Teststreifen kurz eintauchen, warten und die Farbe mit der Farbskala vergleichen. Kontrollversuch mit Wasser.'}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Nährstoffe nachweisen: Zucker und Eiweiß',sections:[
      ['row',{items:[['box',{t:'Zuckernachweis',ic:'🍯',col:'#F39A3D',x:'Nachweisstoff: {{Benedict-Reagenz}} (blau). Probe und Reagenz im heißen {{Wasserbad}} erwärmen. Enthält die Probe Zucker, wird die Lösung {{orange-rot}}.'}],
        ['box',{t:'Eiweißnachweis',ic:'🥚',col:'#6DAE58',x:'Nachweis mit einem {{Teststreifen}}: kurz in die Probe tauchen und warten. Enthält die Probe Eiweiß, ändert das Testfeld seine {{Farbe}}.'}]]}],
      ['svg',{svg:svgTubes,cap:'Reagenzgläser nach dem Wasserbad und Protein-Teststreifen'}],
      ['h','Alle Nachweise auf einen Blick'],
      ['table',{head:['Nährstoff','Nachweis','Ergebnis, wenn der Stoff da ist'],rows:[['Stärke','Iod-Kaliumiodid-Lösung','{{blauviolett}}'],['Fett','{{Fettfleckprobe}}','durchscheinender Fleck'],['Zucker','Benedict-Reagenz + Wasserbad','orange-rot'],['{{Eiweiß}}','Protein-Teststreifen','Testfeld verfärbt sich']]}],
      ['box',{t:'Unser Flaschen-Geheimnis',ic:'🕵️',col:'#C9B8F0',x:'Der Zucker war in Flasche {{B}}. In Flasche A und im Kontrollversuch blieb die Lösung {{blau}}.'}]
,
      ['free',{t:'Platz für Notizen und Zeichnungen:',h:90}]
    ]}]
  ]}
 ]});

/* =================== STUNDE 4 =================== */
const P4=[{n:'Probe 1',e:'🥣',st:0,fat:0,z:1,prot:0},{n:'Probe 2',e:'🥣',st:0,fat:1,z:0,prot:0},{n:'Probe 3',e:'🥣',st:0,fat:1,z:1,prot:1},{n:'Probe 4',e:'🥣',st:1,fat:0,z:0,prot:0}];
MP.lesson({n:4, th:'A', code:'LUPE', title:'Ein Fall für Lebensmittel-Detektive', frage:'Welche Nährstoffe stecken in den geheimnisvollen Proben?',
 teacher:`<ol><li><b>Der Fall</b> (5 Min.): Akte lesen, Verdächtigen-Kartei</li><li><b>Ermittlung planen</b> (7 Min.)</li><li><b>Labor 1 + 2</b> (20 Min.): alle vier Nachweise an vier Proben</li><li><b>Fall lösen + Detektivbericht</b> (8 Min.)</li><li><b>Heftseite</b> (5 Min.)</li></ol><p>Lösung: Probe 1 = Honig, Probe 2 = Speiseöl, Probe 3 = Milch, Probe 4 = angerührte Speisestärke. Mit echten Proben in undurchsichtigen Bechern auch als Realversuch möglich.</p>`,
 steps:[
  {label:'Der Fall', title:'🕵️ Die Akte „Geheimnisvolle Becher“', blocks:[
    ['html',`<div class="card" style="background:#fbf3df;border-color:#d9c39a"><p style="font-family:'Patrick Hand',cursive;font-size:22px;line-height:1.35;margin:0">Am Schulkiosk wurden vier Becher ohne Etikett gefunden: <b>Probe 1 bis 4</b>. Der Hausmeister weiß nur: Es sind <b>Milch, Honig, Speiseöl</b> und <b>angerührte Speisestärke</b>. Aber welche Probe ist welche? Die Becher sind undurchsichtig – und probieren ist verboten. Das ist ein Fall für euch!</p>${svgCase}</div>`],
    ['auftrag',{tag:'Verdächtigen-Kartei',text:'Lies die Kartei-Karten: Welche Nährstoffe stecken in welchem Lebensmittel?'}],
    ['wissen',{items:[
      {ic:'🥛',t:'Milch',col:'#4EA3E0',x:'Enthält <b>Eiweiß</b>, <b>Milchzucker</b> (ein Zucker) und etwas <b>Fett</b>. Keine Stärke.'},
      {ic:'🍯',t:'Honig',col:'#F39A3D',x:'Besteht vor allem aus <b>Zucker</b> (Trauben- und Fruchtzucker) und Wasser. Kein Fett, kaum Eiweiß.'},
      {ic:'🫒',t:'Speiseöl',col:'#F2CB3A',x:'Besteht fast nur aus <b>Fett</b>. Kein Zucker, keine Stärke, kein Eiweiß.'},
      {ic:'🌽',t:'Speisestärke',col:'#9B7FD4',x:'Weißes Pulver, das mit Wasser angerührt wird. Besteht fast nur aus <b>Stärke</b>.'}
    ]}],
    ['frage']
  ]},
  {label:'Planen', title:'Plant eure Ermittlung', blocks:[
    ['auftrag',{nr:1,text:'Welchen Nachweis braucht ihr, um welchen Nährstoff zu finden? Ordnet zu.'}],
    ['match',{pairs:[['Stärke','Iod-Kaliumiodid-Lösung'],['Fett','Fettfleckprobe'],['Zucker','Benedict-Reagenz + Wasserbad'],['Eiweiß','Protein-Teststreifen']]}],
    ['text',{key:'plan',label:'Unser Plan: In welcher Reihenfolge untersuchen wir die Proben?',ph:'Zuerst … dann …',h:90}],
    ['hilfen',[['Erinnerung','Schau auf deine Heftseiten aus Stunde 2 und 3: Dort stehen alle Nachweise.'],['Tipp','Jede Probe enthält eine andere Kombination von Nährstoffen. Wenn ihr alle vier Nachweise macht, könnt ihr jede Probe eindeutig erkennen.']]]
  ]},
  {label:'Labor 1', title:'Labor 1: Stärke und Fett', blocks:[
    ['auftrag',{nr:2,text:'Untersucht alle vier Proben auf Stärke und auf Fett. Deutet die Beobachtungen im Laborbuch.'}],
    ['lab',{key:'l4a',mode:'pip',type:'dish',goggles:true,reagents:[IOD],react:iodReact,deut:['enthält Stärke','enthält keine Stärke'],targets:P4}],
    ['lab',{key:'l4b',mode:'paper',deut:['enthält Fett','enthält kein Fett'],targets:P4}]
  ]},
  {label:'Labor 2', title:'Labor 2: Zucker und Eiweiß', blocks:[
    ['auftrag',{nr:3,text:'Untersucht alle vier Proben auf Zucker und auf Eiweiß.'}],
    ['lab',{key:'l4c',mode:'pip',type:'tube',goggles:true,reagents:[BEN],react:benReact,heat:{temp:70,min:10},ready:(t,a,h)=>h&&(a.ben||0)>=3,deut:['enthält Zucker','enthält keinen Zucker'],targets:P4.map(p=>Object.assign({},p,{base:'#e8eef0'}))}],
    ['lab',{key:'l4d',mode:'strip',neg:'#f2d34a',pos:'#3f9d5a',deut:['enthält Eiweiß','enthält kein Eiweiß'],targets:P4.map(p=>Object.assign({},p,{col:'#e8eef0'}))}]
  ]},
  {label:'Fall lösen', title:'Den Fall lösen', blocks:[
    ['auftrag',{nr:4,text:'Welche Probe ist welches Lebensmittel? Ordnet zu.'}],
    ['match',{key:'loes',pairs:[['Probe 1','Honig'],['Probe 2','Speiseöl'],['Probe 3','Milch'],['Probe 4','Speisestärke']]}],
    ['auftrag',{nr:5,text:'Schreibt einen kurzen Detektivbericht für den Hausmeister. Begründet für eine Probe, woran ihr sie erkannt habt.'}],
    ['text',{key:'bericht',ph:'Lieber Hausmeister, …',h:150}],
    ['hilfen',[['Satzbausteine','„Probe … ist …, weil …“ · „Beim … färbte sich …“ · „Das bedeutet, dass …“'],['Beispiel','„Probe 4 ist Speisestärke, weil sich die Iod-Kaliumiodid-Lösung blauviolett gefärbt hat. Alle anderen Nachweise waren negativ. Das bedeutet, dass die Probe nur Stärke enthält.“']]],
    ['sprint',{text:'Ein neuer Becher taucht auf: Benedict-Reagenz wird orange-rot und die Fettfleckprobe zeigt einen Fleck. Was könnte darin sein?',loes:'Etwas mit Zucker und Fett – zum Beispiel Kakao mit Vollmilch oder Schokoladenpudding. Ein Eiweißtest würde weiterhelfen.'}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Forschen wie die Profis: das Versuchsprotokoll',sections:[
      ['p','Forscherinnen und Forscher schreiben ihre Versuche in einem {{Versuchsprotokoll}} auf. So kann jeder den Versuch genau nachmachen.'],
      ['table',{head:['Schritt','Was schreibe ich auf?'],rows:[['❓ Versuchsfrage','Was will ich herausfinden?'],['💭 {{Vermutung}}','Was glaube ich, was passiert?'],['🧪 Material','Was brauche ich?'],['✋ Durchführung','Wie gehe ich {{Schritt}} für Schritt vor?'],['👀 {{Beobachtung}}','Was sehe ich – ohne es zu erklären?'],['💡 Deutung','Was {{bedeutet}} meine Beobachtung?']]}],
      ['h','Unser Fall: die vier Proben'],
      ['table',{head:['Probe','Stärke','Fett','Zucker','Eiweiß','Lebensmittel'],rows:[['1','–','–','✔','–','{{Honig}}'],['2','–','✔','–','–','{{Speiseöl}}'],['3','–','✔','✔','✔','{{Milch}}'],['4','✔','–','–','–','{{Speisestärke}}']]}],
      ['row',{cols:'1.3fr 1fr',items:[['box',{t:'Merke',ic:'⭐',col:'#FFD65C',x:'Bei der Beobachtung beschreibe ich nur, was ich sehe. Erst in der {{Deutung}} erkläre ich es.'}],['svg',{svg:svgCase}]]}],
      ['free',{t:'Unser Detektiv-Tipp für die nächste Ermittlung:',h:80}]
    ]}]
  ]}
 ]});
})();
