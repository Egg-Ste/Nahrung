/* Thema C: Der Weg der Nahrung – Stunden 10–12 und Abschluss Stunde 13 */
(function(){
'use strict';
const {esc}=MP;
const rr=(el,c,ctx)=>{ const y=scrollY; MP.rerender(el,'custom',c,ctx); scrollTo(0,y); };
const V=M3.v;

/* =================== STUNDE 10: 3D-Verdauung =================== */
const ORG={
 mund:{n:'Mund mit Zähnen und Zunge',t:'Die Zähne zerkleinern die Nahrung – so wird ihre Oberfläche größer. Die Zunge mischt sie mit Speichel. Der Speichel macht den Bissen gleitfähig.'},
 speichel:{n:'Speicheldrüsen',t:'Sie bilden den Speichel. Darin steckt ein Wirkstoff, der schon im Mund beginnt, Stärke abzubauen.'},
 speiseroehre:{n:'Speiseröhre',t:'Sie transportiert den Bissen mit Muskelbewegungen in den Magen. Der Kehldeckel sorgt dafür, dass keine Nahrung in die Luftröhre gelangt.'},
 magen:{n:'Magen',t:'Saurer Magensaft tötet Bakterien. Die muskulöse Magenwand knetet die Nahrung zu einem Brei. Er bleibt ein bis fünf Stunden im Magen.'},
 leber:{n:'Leber',t:'Das größte Organ im Bauch. Sie bildet die Gallenflüssigkeit, die bei der Verdauung von Fett hilft.'},
 galle:{n:'Gallenblase',t:'Sie speichert die Gallenflüssigkeit und gibt sie bei Bedarf in den Darm ab. Die Galle zerteilt Fett in winzige Tröpfchen.'},
 bsd:{n:'Bauchspeicheldrüse',t:'Sie bildet Verdauungssäfte für den Dünndarm, die Kohlenhydrate, Fette und Eiweiße zerlegen.'},
 duenndarm:{n:'Dünndarm',t:'Hier wird die Nahrung in ihre Bausteine zerlegt. Die Bausteine gelangen durch die stark gefaltete Darmwand ins Blut. Der Brei bleibt etwa zwei bis vier Stunden hier.'},
 dickdarm:{n:'Dickdarm',t:'Hier wird dem Brei Wasser entzogen. Das Wasser gelangt zurück ins Blut.'},
 enddarm:{n:'Enddarm',t:'Hier werden die unverdaulichen Reste gesammelt, bis sie ausgeschieden werden – manchmal erst nach bis zu drei Tagen.'}};
MP.scenes.verdauung=({canvas,hud,ui,info,ctx})=>{
  const d=ctx.data(); d.seen=d.seen||{};
  const S=M3.scene(canvas,{dist:12.5,pitch:0.12,yaw:0.0,target:[0,0.5,0],autoSpeed:0.15,minPitch:-0.6,maxPitch:0.8});
  const sk={color:'#e8b796',alpha:0.13,pick:false};
  S.add(M3.sphere(1,16,10,Object.assign({pos:[0,4.25,0],scl:[0.85,1.05,0.95]},sk)));
  S.add(M3.cyl(0.38,0.38,0.7,12,Object.assign({pos:[0,3.1,0],caps:false},sk)));
  S.add(M3.sphere(1,18,12,Object.assign({pos:[0,0.2,0],scl:[2.05,3.3,1.15]},sk)));
  const add=(m)=>S.add(m);
  add(M3.sphere(1,12,8,{color:'#d9534f',name:'mund',pos:[0,3.95,0.62],scl:[0.32,0.13,0.2]}));
  add(M3.sphere(0.16,10,6,{color:'#f2c14e',name:'speichel',pos:[0.48,3.82,0.28]})); add(M3.sphere(0.16,10,6,{color:'#f2c14e',name:'speichel',pos:[-0.48,3.82,0.28]}));
  const pE=M3.spline([[0,3.85,0.4],[0,3.3,0.12],[0,2.3,0.0],[0.12,1.4,0.0],[0.4,0.95,0.06]],6); add(M3.tube(pE,0.12,8,{color:'#e98a8a',name:'speiseroehre'}));
  const pM=M3.spline([[0.4,0.95,0.06],[1.05,0.7,0.12],[1.2,0.05,0.18],[0.7,-0.38,0.22],[0.15,-0.3,0.22]],7); add(M3.tube(pM,t=>0.16+0.38*Math.sin(Math.PI*Math.min(1,t*1.15)),10,{color:'#e47c8a',name:'magen'}));
  add(M3.sphere(1,16,10,{color:'#8b2e2e',name:'leber',pos:[-0.75,0.72,0.2],scl:[1.15,0.55,0.62],rot:[0,0,-0.28]}));
  add(M3.sphere(0.19,10,6,{color:'#4f9a5f',name:'galle',pos:[-0.5,0.2,0.58]}));
  add(M3.tube(M3.spline([[-0.25,-0.18,-0.25],[0.45,-0.05,-0.25],[1.0,0.12,-0.2]],5),t=>0.17-0.08*t,8,{color:'#f2c14e',name:'bsd'}));
  const dd=[[0.15,-0.3,0.22],[-0.25,-0.5,0.3]]; for(let j=0;j<6;j++){ const y=-0.75-j*0.27, dir=j%2?1:-1; for(let k=0;k<=4;k++){ const x=dir*(-0.8+k*0.4); dd.push([x,y+0.07*Math.sin(k*1.7),0.18+0.16*((k+j)%2)]); } } dd.push([-0.95,-2.05,0.2]);
  const pD=M3.spline(dd,4); add(M3.tube(pD,0.13,7,{color:'#f4a7a0',name:'duenndarm'}));
  const pC=M3.spline([[-1.05,-2.1,0.15],[-1.22,-1.3,0.12],[-1.2,-0.5,0.12],[-0.9,-0.32,0.18],[0,-0.38,0.2],[0.9,-0.32,0.18],[1.2,-0.5,0.12],[1.2,-1.4,0.1],[1.05,-2.1,0.1],[0.6,-2.35,0.08],[0.25,-2.4,0.05]],5); add(M3.tube(pC,0.22,9,{color:'#c9876b',name:'dickdarm'}));
  const pR=M3.spline([[0.25,-2.4,0.05],[0.06,-2.75,-0.05],[0,-3.15,-0.1]],5); add(M3.tube(pR,0.2,9,{color:'#a8664c',name:'enddarm'}));
  const crumb=add(M3.sphere(0.2,10,6,{color:'#d9a55b',visible:false,pick:false,order:5}));
  const path=[...pE,...pM,...pD,...pC,...pR], stages=[[pE.length,'speiseroehre','Speiseröhre: in wenigen Sekunden in den Magen'],[pE.length+pM.length,'magen','Magen: 1 bis 5 Stunden'],[pE.length+pM.length+pD.length,'duenndarm','Dünndarm: etwa 2 bis 4 Stunden – Bausteine gehen ins Blut'],[pE.length+pM.length+pD.length+pC.length,'dickdarm','Dickdarm: Wasser wird entzogen'],[path.length,'enddarm','Enddarm: Reste werden gesammelt – bis zu etwa 3 Tage']];
  const cum=[0]; for(let i=1;i<path.length;i++) cum.push(cum[i-1]+Math.hypot(...V.sub(path[i],path[i-1]))); const total=cum[cum.length-1];
  let travel=-1;
  const glow=name=>{ S.meshes.forEach(m=>m.glow=m.name===name?1:0); };
  S.onFrame=dt=>{ if(travel<0) return false; travel+=dt*total/16; if(travel>=total){ travel=-1; crumb.visible=false; glow(''); hud.textContent='Geschafft! Die Reise des Pausenbrots ist zu Ende.'; render(); return true; }
    let i=cum.findIndex(c=>c>=travel); i=Math.max(1,i); const k=(travel-cum[i-1])/((cum[i]-cum[i-1])||1); crumb.pos=V.add(path[i-1],V.mul(V.sub(path[i],path[i-1]),k));
    const st=stages.find(s=>i<s[0])||stages[stages.length-1]; if(hud.dataset.st!==st[1]){ hud.dataset.st=st[1]; hud.textContent='🍞 '+st[2]; glow(st[1]); } return true; };
  const render=()=>{ const n=Object.keys(d.seen).length; ui.innerHTML=`<button class="btn" data-go>🍞 Reise des Pausenbrots starten</button><button class="btn alt" data-front>Von vorne</button><button class="btn alt" data-side>Von der Seite</button><span class="note" style="align-self:center">🧩 ${n} von 10 Organen entdeckt</span>`; };
  ui.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return;
    if(b.dataset.go!==undefined){ travel=0; crumb.visible=true; S.auto=false; S.yaw=0; S.pitch=0.1; hud.textContent='🍞 Mund: Die Zähne zerkleinern das Brot'; glow('mund'); }
    if(b.dataset.front!==undefined){ S.auto=false; S.yaw=0; S.pitch=0.12; S.render(); }
    if(b.dataset.side!==undefined){ S.auto=false; S.yaw=Math.PI/2; S.pitch=0.12; S.render(); } });
  S.onPick=m=>{ if(!m||!ORG[m.name])return; glow(m.name); S.render(); d.seen[m.name]=1; ctx.save(); render(); const o=ORG[m.name];
    info.innerHTML=`<div class="card info" style="--ic:${m.color}"><h3>${o.n}</h3><p style="margin:0">${o.t}</p>${Object.keys(d.seen).length===10?'<div class="feedback ok">🎉 Alle 10 Organe entdeckt!</div>':''}</div>`; };
  render(); hud.textContent='Tippe auf ein Organ!';
  return S;
};
const svgVerd=`<svg viewBox="0 0 400 470" xmlns="http://www.w3.org/2000/svg"><path d="M200 18 c-38 0 -58 28 -58 62 c0 26 12 44 30 54 l0 26 c-60 8 -110 40 -118 100 l-10 210 l312 0 l-10 -210 c-8 -60 -58 -92 -118 -100 l0 -26 c18 -10 30 -28 30 -54 c0 -34 -20 -62 -58 -62z" fill="#f6e3d3" stroke="#d9b99a" stroke-width="2"/>
<ellipse cx="200" cy="104" rx="20" ry="7" fill="#d9534f"/><circle cx="174" cy="112" r="7" fill="#f2c14e"/><circle cx="226" cy="112" r="7" fill="#f2c14e"/>
<path d="M200 112 L200 214 Q202 232 214 238" stroke="#e98a8a" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M214 232 C262 222 286 248 276 280 C268 304 232 310 206 300" stroke="#e47c8a" stroke-width="34" fill="none" stroke-linecap="round"/>
<path d="M120 236 C150 214 214 222 206 252 C200 270 150 280 112 268 Z" fill="#8b2e2e"/><circle cx="160" cy="276" r="8" fill="#4f9a5f"/>
<path d="M176 300 C206 296 236 296 262 286" stroke="#f2c14e" stroke-width="12" fill="none" stroke-linecap="round"/>
<path d="M130 318 C130 304 274 304 274 318 L274 392 C274 404 130 404 130 392 Z" fill="#c9876b"/>
<path d="M150 330 q16 -12 32 0 t32 0 t32 0 t26 0 M146 350 q16 12 32 0 t32 0 t32 0 t30 0 M150 370 q16 -12 32 0 t32 0 t32 0 t26 0 M156 386 q16 10 32 0 t32 0 t32 0" stroke="#f4a7a0" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M266 400 Q262 418 236 422 L212 426 L206 452" stroke="#a8664c" stroke-width="16" fill="none" stroke-linecap="round"/></svg>`;
const VL=[[18,15,'Mund',200,104],[84,15,'Speicheldrüse',226,112],[84,36,'Speiseröhre',202,170],[88,52,'Magen',270,265],[14,45,'Leber',150,245],[14,60,'Gallenblase',160,276],[84,68,'Bauchspeicheldrüse',245,292],[12,76,'Dickdarm',136,350],[50,92,'Dünndarm',200,360],[84,96,'Enddarm',210,440]];
const svgVerdL=svgVerd.replace('</svg>',VL.map(([x,y,w,tx,ty])=>`<line x1="${x*4}" y1="${y*4.7}" x2="${tx}" y2="${ty}" stroke="#555" stroke-width="1.5"/><circle cx="${tx}" cy="${ty}" r="3" fill="#333"/>`).join('')+'</svg>');
MP.lesson({n:10, th:'C', code:'MAGEN', title:'Die Reise des Pausenbrots', frage:'Was geschieht mit der Nahrung auf ihrem Weg durch den Körper?',
 teacher:`<ol><li><b>Brot-Kau-Versuch</b> (6 Min.): Weißbrot ohne Belag 2 Minuten kauen – Allergien/Unverträglichkeiten (Gluten) vorher abfragen, freiwillig</li><li><b>3D-Verdauungssystem</b> (15 Min.): Organe entdecken, Reise starten</li><li><b>Torso-Modell</b> (10 Min.): Organe herausnehmen, benennen, wieder einsetzen</li><li><b>Spiel</b> (5 Min.)</li><li><b>Heftseite</b> (9 Min.)</li></ol><p>Material: Weißbrot, Torso-Modell.</p>`,
 steps:[
  {label:'Kau-Versuch', title:'Der Brot-Kau-Versuch', intro:'Ein Selbstversuch – nur mit Brot, das deine Lehrerin verteilt, und nur, wenn du Brot verträgst.', blocks:[
    ['versuch',{title:'So geht der Versuch',col:'#E9B95B',steps:['Nimm ein kleines Stück Weißbrot ohne Belag in den Mund.','Kaue es 2 Minuten lang, ohne zu schlucken (Timer unten).','Achte darauf, wie sich der Geschmack verändert.']}],
    ['timer',{sec:120,label:'2 Minuten kauen',done:'Stopp! Wie schmeckt es jetzt?'}],
    ['choice',{key:'kau',q:'Wie schmeckt das Brot nach 2 Minuten Kauen?',o:['salzig','süßlich','sauer','bitter','unverändert'],a:1,after:'Viele schmecken: süßlich! Im Speichel steckt ein Wirkstoff, der die Stärke im Brot in Zucker zerlegt. Die Verdauung beginnt also schon im Mund.'}],
    ['frage']
  ]},
  {label:'3D-Körper', title:'Die Verdauungsorgane in 3D', blocks:[
    ['auftrag',{nr:1,text:'Tippe auf alle zehn Organe und lies, was sie tun. Starte dann die Reise des Pausenbrots und verfolge den Weg.'}],
    ['scene',{key:'verd',name:'verdauung',h:520}],
    ['hilfen',[['Wo ist was?','Ganz oben: Mund und Speicheldrüsen. Die Speiseröhre führt zum Magen (links im Körper). Die große dunkle Leber liegt rechts im Körper. Unten in der Mitte: der lange, gewundene Dünndarm, eingerahmt vom dicken Dickdarm.']]]
  ]},
  {label:'Torso & Spiel', title:'Torso-Modell und Spiel', blocks:[
    ['auftrag',{nr:2,text:'Arbeitet am Torso-Modell: Nehmt die Verdauungsorgane heraus, benennt sie und setzt sie wieder richtig ein.'}],
    ['auftrag',{nr:3,text:'Bringe die Stationen der Nahrung in die richtige Reihenfolge.'}],
    ['order',{items:['👄 Mund','⬇️ Speiseröhre','🫃 Magen','〰️ Dünndarm','🟫 Dickdarm','🚪 Enddarm'],after:'Super! So reist dein Pausenbrot durch den Körper.'}],
    ['auftrag',{nr:4,text:'Ordne jedem Organ seine Aufgabe zu.'}],
    ['match',{pairs:[['Zähne','zerkleinern die Nahrung'],['Magen','Säure tötet Bakterien, Brei wird geknetet'],['Leber','bildet die Gallenflüssigkeit'],['Dünndarm','Bausteine gelangen ins Blut'],['Dickdarm','entzieht dem Brei Wasser'],['Enddarm','sammelt unverdauliche Reste']]}],
    ['sprint',{text:'Erkläre, warum man gründlich kauen sollte. Denke an die Oberfläche der Nahrung und an den Speichel.',loes:'Beim Kauen wird die Nahrung zerkleinert. Dadurch wird ihre Oberfläche größer, und mehr Speichel kommt mit ihr in Kontakt. Die Verdauung kann besser beginnen.'}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Der Weg der Nahrung',sections:[
      ['row',{cols:'1.05fr 1fr',items:[['lsvg',{svg:svgVerdL,labels:VL.map(([x,y,w])=>[x,y,w])}],
        ['list',['<b>Mund:</b> Die Zähne {{zerkleinern}} die Nahrung, Speichel macht sie gleitfähig.','<b>Speiseröhre:</b> transportiert den Bissen in den Magen.','<b>Magen:</b> Saurer Magensaft tötet {{Bakterien}}. Die Nahrung wird zu Brei geknetet.','<b>Dünndarm:</b> Die Bausteine der Nährstoffe gelangen ins {{Blut}}.','<b>Dickdarm:</b> Dem Brei wird {{Wasser}} entzogen.','<b>Enddarm:</b> Unverdauliche Reste werden gesammelt.']]]}],
      ['box',{t:'Brot-Kau-Versuch',ic:'🍞',col:'#E9B95B',x:'Kaut man Brot lange, schmeckt es {{süßlich}}: Der Speichel zerlegt Stärke in Zucker. Die Verdauung beginnt schon im {{Mund}}.'}]
,
      ['free',{t:'Platz für Notizen und Zeichnungen:',h:90}]
    ]}]
  ]}
 ]});

/* =================== STUNDE 11: Enzyme =================== */
const IOD=MP.IOD;
const SPE={id:'spe',short:'Speichel',l1:'Speichel-',l2:'lösung',col:'#f1ecd9',glass:'#c7d3d9',cap:'#5a6b73',need:3,bulb:'#4a86c5'};
const WAS={id:'was',short:'Wasser',l1:'Wasser',l2:'',col:'#d6ecf7',glass:'#c7d3d9',cap:'#2b6fa8',need:3,bulb:'#4a86c5'};
const enzReact=(t,a,h)=>{ if(!a.iod) return (a.spe||a.was)?{col:'#f4f4ef'}:null; if(h&&(a.spe||0)>=3) return {col:'#ead9a2',obs:'Die blauviolette Farbe verschwindet',pos:true}; return {col:'#3a2470',obs:'Die Lösung bleibt blauviolett',pos:false}; };
MP.scenes.kette=({canvas,hud,ui,info,ctx})=>{
  const S=M3.scene(canvas,{dist:11,pitch:0.25,yaw:0.25,target:[0,0,0],auto:false});
  const N=12, beads=[]; const home=i=>[-3.3+i*0.6,0.45*Math.sin(i*0.8),0.35*Math.cos(i*0.8)];
  for(let i=0;i<N;i++){ const m=S.add(M3.sphere(0.32,12,8,{color:'#F39A3D',name:'perle',pos:home(i)})); m.data.from=home(i); m.data.to=home(i); beads.push(m); }
  const vessel=S.add(M3.tube([[-5,-2.6,0],[0,-2.5,0],[5,-2.6,0]],0.55,14,{color:'#c0392b',alpha:0.55,pick:false,visible:false}));
  let stage='kette', tool=null, t=1;
  const go=fn=>{ beads.forEach((m,i)=>{ m.data.from=m.pos.slice(); m.data.to=fn(i); }); t=0; };
  S.onFrame=dt=>{ if(t>=1) return false; t=Math.min(1,t+dt*1.2); const k=M3.ease(t); beads.forEach(m=>{ m.pos=[0,1,2].map(j=>M3.lerp(m.data.from[j],m.data.to[j],k)); }); return true; };
  const say=(x,ok)=>{ info.innerHTML=`<div class="feedback ${ok?'ok':'no'}">${x}</div>`; };
  function apply(){ if(!tool){ say('Wähle zuerst ein Werkzeug (Enzym) aus.'); return; }
    if(tool==='pepsin'){ say('Pepsin passt nicht! Es zerlegt Eiweiß – nicht Stärke. Jedes Enzym ist auf eine Arbeit spezialisiert.'); return; }
    if(stage==='kette'){ if(tool!=='amylase'){ say('Maltase passt nicht zur langen Stärkekette. Sie zerlegt nur Malzzucker (Zweier-Bausteine).'); return; }
      stage='paare'; go(i=>{ const p=Math.floor(i/2); return [-4+p*1.6+(i%2)*0.62, 0.2*Math.sin(p), 0]; }); hud.textContent='Amylase hat die Stärke in Malzzucker zerlegt: Zweier-Bausteine.'; say('✓ Richtig! Amylase (aus Speichel und Bauchspeicheldrüse) zerlegt Stärke in Malzzucker.',true); }
    else if(stage==='paare'){ if(tool!=='maltase'){ say('Die Amylase hat ihre Arbeit schon getan. Welches Enzym zerlegt Malzzucker?'); return; }
      stage='einzeln'; go(i=>[-4.4+i*0.8, 0.6*Math.sin(i*1.3), 0]); hud.textContent='Maltase hat den Malzzucker in Traubenzucker zerlegt: einzelne Bausteine!'; say('✓ Richtig! Maltase aus der Dünndarmwand zerlegt Malzzucker in Traubenzucker.',true); }
    else if(stage==='einzeln'){ say('Die Bausteine sind schon einzeln. Jetzt können sie ins Blut!'); } render(); }
  function render(){ ui.innerHTML=`<div style="width:100%"><p style="margin:0 0 6px;font-weight:800">Werkzeug wählen, dann auf die Kette tippen:</p><div class="row">${[['amylase','✂️ Amylase'],['maltase','✂️ Maltase'],['pepsin','✂️ Pepsin']].map(([k,n])=>`<button class="btn ${tool===k?'':'alt'}" data-tool="${k}">${n}</button>`).join('')}
    ${stage==='einzeln'?'<button class="btn" data-blut>🩸 Bausteine ins Blut</button>':''}<button class="btn alt" data-reset>Neu</button></div></div>`; }
  ui.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return;
    if(b.dataset.tool){ tool=b.dataset.tool; render(); hud.textContent=`Werkzeug: ${b.textContent.replace('✂️ ','')} – tippe auf die Kette!`; }
    if(b.dataset.blut!==undefined){ vessel.visible=true; go(i=>[-4+i*0.75,-2.55+0.25*Math.sin(i),0.1*Math.cos(i)]); stage='blut'; hud.textContent='Die Traubenzucker-Bausteine gelangen durch die Dünndarmwand ins Blut.'; say('✓ Geschafft! Erst einzelne Bausteine sind klein genug, um ins Blut zu gelangen.',true); render(); }
    if(b.dataset.reset!==undefined){ stage='kette'; tool=null; vessel.visible=false; go(home); hud.textContent='Stärke: eine lange Kette aus Zucker-Bausteinen.'; info.innerHTML=''; render(); } });
  S.onPick=m=>{ if(m&&m.name==='perle') apply(); };
  render(); hud.textContent='Stärke: eine lange Kette aus Zucker-Bausteinen.'; return S;
};
const svgKette=`<svg viewBox="0 0 680 150" xmlns="http://www.w3.org/2000/svg">${Array.from({length:8},(_,i)=>`<circle cx="${26+i*24}" cy="40" r="11" fill="#F39A3D"/>`).join('')}<text x="110" y="78" text-anchor="middle" font-size="13" font-weight="800">Stärke</text>
<text x="250" y="46" font-size="26">✂️</text><text x="262" y="72" text-anchor="middle" font-size="11" font-weight="800">Amylase</text>
${Array.from({length:4},(_,i)=>`<circle cx="${300+i*54}" cy="40" r="11" fill="#F39A3D"/><circle cx="${322+i*54}" cy="40" r="11" fill="#F39A3D"/>`).join('')}<text x="380" y="78" text-anchor="middle" font-size="13" font-weight="800">Malzzucker</text>
<text x="510" y="46" font-size="26">✂️</text><text x="522" y="72" text-anchor="middle" font-size="11" font-weight="800">Maltase</text>
${Array.from({length:4},(_,i)=>`<circle cx="${566+i*30}" cy="40" r="11" fill="#F39A3D"/>`).join('')}<text x="610" y="78" text-anchor="middle" font-size="13" font-weight="800">Traubenzucker</text>
<path d="M20 118 H660" stroke="#c0392b" stroke-width="16" stroke-linecap="round" opacity=".55"/><text x="340" y="123" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">Blut</text><path d="M610 86 L610 104" stroke="#333" stroke-width="2" marker-end="url(#ar)"/><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="#333"/></marker></defs></svg>`;
MP.lesson({n:11, th:'C', code:'SPEICHEL', title:'Werkzeuge der Verdauung', frage:'Wie zerlegt der Körper die Nährstoffe?',
 teacher:`<ol><li><b>Speichel-Versuch</b> (virtuell, 10 Min.): Stärkelösung + Iod-Lösung, dann Speichel bzw. Wasser, Wasserbad 37 °C</li><li><b>Wissensbausteine</b> (8 Min.)</li><li><b>3D-Werkzeugmodell</b> (10 Min.): Kette mit dem richtigen Enzym schneiden</li><li><b>Spiel + Modellkritik</b> (7 Min.)</li><li><b>Heftseite</b> (10 Min.)</li></ol><p>Der Speichel-Versuch kann als Realversuch durchgeführt werden (eigener Speichel, Hygiene beachten) – die virtuelle Version ist die Alternative.</p>`,
 steps:[
  {label:'Speichel-Versuch', title:'Der Speichel-Versuch', intro:'Erinnerst du dich? Brot schmeckt nach langem Kauen süßlich. Jetzt prüfst du im Labor, was der Speichel mit Stärke macht.', blocks:[
    ['auftrag',{tag:'Dein Auftrag',text:'Gib in beide Gläser mit Stärkelösung 3 Tropfen Iod-Lösung. Gib dann in Glas 1 Speichellösung und in Glas 2 Wasser (Kontrollversuch). Stelle beide ins Wasserbad (37 °C – so warm wie im Mund).'}],
    ['lab',{key:'lab',mode:'pip',type:'tube',goggles:true,reagents:[IOD,SPE,WAS],react:enzReact,heat:{temp:37,min:3},deut:['Stärke wurde abgebaut','Stärke ist noch da'],
      ready:(t,a,h)=>h&&(a.iod||0)>=3&&((a.spe||0)>=3||(a.was||0)>=3),targets:[{n:'Glas 1: Stärkelösung',base:'#f4f4ef'},{n:'Glas 2: Stärkelösung',base:'#f4f4ef'}]}],
    ['choice',{key:'deut',q:'Was hat der Speichel mit der Stärke gemacht?',o:['Er hat die Stärke blau gefärbt.','Er hat die Stärke abgebaut – deshalb ist die Farbe verschwunden.','Nichts.'],a:1,after:'Genau! Im Speichel steckt ein Wirkstoff, der Stärke zerlegt. Ohne Stärke kann sich die Iod-Lösung nicht blauviolett färben.'}],
    ['frage']
  ]},
  {label:'Wissen', title:'Wissensbausteine: Enzyme', blocks:[
    ['auftrag',{nr:1,text:'Entdecke die Wissensbausteine. Ordne danach jedes Enzym seiner Aufgabe zu.'}],
    ['wissen',{items:[
      {ic:'🛠️',t:'Enzyme',col:'#1F6F5C',x:'Enzyme sind Wirkstoffe der Verdauung. Sie zerlegen die Nährstoffe in kleine <b>Bausteine</b>. Sie arbeiten wie Werkzeuge: Man braucht nur wenig davon, und sie können immer wieder arbeiten.'},
      {ic:'🎯',t:'Spezialisten',col:'#9B7FD4',x:'Jedes Enzym ist auf eine Arbeit <b>spezialisiert</b> – so wie man für eine Schraube den passenden Schraubenzieher braucht.'},
      {ic:'👄',t:'Amylase',col:'#F39A3D',x:'Aus den Speicheldrüsen und der Bauchspeicheldrüse. Sie zerlegt <b>Stärke</b> in Malzzucker.'},
      {ic:'🫃',t:'Pepsin',col:'#E0607E',x:'Wird im Magen gebildet und zerlegt <b>Eiweiß</b>.'},
      {ic:'🧈',t:'Lipasen',col:'#F2CB3A',x:'Aus der Bauchspeicheldrüse. Sie zerlegen <b>Fett</b>. Die Galle hilft, weil sie das Fett vorher in winzige Tröpfchen zerteilt.'},
      {ic:'🍬',t:'Maltase',col:'#E9B95B',x:'Sitzt in der Dünndarmwand und zerlegt <b>Malzzucker</b> in Traubenzucker.'},
      {ic:'🩸',t:'Bausteine ins Blut',col:'#c0392b',x:'Nur ganz kleine Bausteine passen durch die Dünndarmwand ins Blut. Das Blut verteilt sie im ganzen Körper.'}
    ]}],
    ['match',{pairs:[['Amylase','zerlegt Stärke'],['Pepsin','zerlegt Eiweiß'],['Lipase','zerlegt Fett'],['Maltase','zerlegt Malzzucker in Traubenzucker'],['Galle','zerteilt Fett in kleine Tröpfchen']]}]
  ]},
  {label:'3D-Modell', title:'Das Werkzeugmodell in 3D', blocks:[
    ['auftrag',{nr:2,text:'Die orange Kette ist Stärke. Zerlege sie mit dem richtigen Werkzeug (Enzym) bis in einzelne Bausteine und bringe sie ins Blut. Probiere auch, was mit dem falschen Werkzeug passiert!'}],
    ['scene',{key:'kette',name:'kette',h:400}],
    ['auftrag',{nr:3,text:'Modell und Wirklichkeit: Was stimmt am Werkzeugmodell?'}],
    ['tf',{labels:['stimmt','stimmt nicht'],items:[['Ein Enzym kann immer wieder arbeiten – wie ein Werkzeug.',true,'Enzyme werden beim Arbeiten nicht verbraucht.'],['Jedes Enzym passt nur zu einer bestimmten Arbeit.',true,'Amylase zerlegt Stärke, aber kein Eiweiß.'],['Enzyme sind kleine Scheren aus Metall in unserem Körper.',false,'Das Modell vergleicht nur. Enzyme sind winzige Stoffe, keine Metallwerkzeuge.'],['Erst einzelne Bausteine gelangen ins Blut.',true,'Große Ketten sind zu groß für die Darmwand.']]}],
    ['sprint',{text:'Erkläre mit dem Werkzeugmodell, warum Pepsin die Stärke nicht zerlegen kann.',loes:'Pepsin ist auf Eiweiß spezialisiert – wie ein Werkzeug, das nur zu einer bestimmten Schraube passt. Für Stärke braucht man Amylase.'}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Enzyme – die Werkzeuge der Verdauung',sections:[
      ['p','Enzyme zerlegen die Nährstoffe in kleine {{Bausteine}}. Sie arbeiten wie {{Werkzeuge}}: Jedes Enzym ist auf eine Arbeit spezialisiert.'],
      ['svg',{svg:svgKette,cap:'Werkzeugmodell: Stärke wird Schritt für Schritt zerlegt'}],
      ['table',{head:['Enzym','zerlegt','wird gebildet in'],rows:[['Amylase','{{Stärke}}','Speicheldrüsen, Bauchspeicheldrüse'],['Pepsin','{{Eiweiß}}','Magen'],['Lipase','{{Fett}}','Bauchspeicheldrüse'],['Maltase','Malzzucker','{{Dünndarmwand}}']]}],
      ['row',{items:[['box',{t:'Speichel-Versuch',ic:'🧪',col:'#9B7FD4',x:'Stärkelösung + Iod-Lösung + Speichel, 37 °C: Die blauviolette Farbe {{verschwindet}}. Die Stärke wurde abgebaut.'}],
        ['box',{t:'Ins Blut',ic:'🩸',col:'#c0392b',x:'Nur einzelne Bausteine gelangen durch die Dünndarmwand ins {{Blut}}.'}]]}]
,
      ['free',{t:'Platz für Notizen und Zeichnungen:',h:90}]
    ]}]
  ]}
 ]});

/* =================== STUNDE 12: Oberflächenvergrößerung =================== */
const aufl={html:ctx=>{ const d=ctx.data();
  return `<div class="card"><div class="row" style="justify-content:space-around;align-items:flex-end">${[['wuerfel','Würfelzucker'],['streu','Streuzucker']].map(([k,n])=>`<div style="text-align:center"><svg viewBox="0 0 120 150" width="140" aria-label="Glas mit ${n}"><path d="M10 10 L18 140 L102 140 L110 10" fill="rgba(220,240,250,.6)" stroke="#8fa7b5" stroke-width="3"/><rect x="16" y="40" width="88" height="98" fill="#d9eef8"/>${k==='wuerfel'?`<rect class="zu" x="44" y="104" width="32" height="32" fill="#fff" stroke="#ccc" style="transition:opacity ${d.go?'8s':'0s'} linear;opacity:${d.go?0:1}"/>`:`<g class="zu" style="transition:opacity ${d.go?'2.5s':'0s'} linear;opacity:${d.go?0:1}">${Array.from({length:40},(_,i)=>`<circle cx="${24+(i*37)%72}" cy="${126+(i*13)%12}" r="2.6" fill="#fff" stroke="#ddd"/>`).join('')}</g>`}</svg><div style="font-weight:800">${n}</div></div>`).join('')}</div>
  <p style="text-align:center">${d.go?'<b>Beobachte: Welcher Zucker löst sich schneller auf?</b>':'<button class="btn big" data-aufl>Zucker ins Wasser geben</button>'}</p>${d.go?'<p class="note" style="text-align:center">Simulation – im echten Versuch dauert es länger.</p>':''}</div>`},
 mount:(el,ctx)=>{ el.addEventListener('click',e=>{ if(!e.target.closest('[data-aufl]'))return; ctx.data().go=1; ctx.save(); rr(el,aufl,ctx); }); }};
MP.scenes.wuerfel=({canvas,hud,ui,info,ctx})=>{
  const S=M3.scene(canvas,{dist:9,pitch:0.45,yaw:0.6,target:[0,0,0],autoSpeed:0.2});
  const OUT='#F2CB3A', NEW='#E9512F'; let boxes=[], stage=0, gap=0, tg=0;
  const ST=[{n:1,e:4,o:96},{n:8,e:2,o:192},{n:64,e:1,o:384}];
  function build(k){ boxes.forEach(b=>S.remove(b)); boxes=[]; const g=[1,2,4][k], sz=2/g;
    for(let i=0;i<g;i++)for(let j=0;j<g;j++)for(let l=0;l<g;l++){ const fc=[l===0?OUT:NEW,l===g-1?OUT:NEW,j===0?OUT:NEW,j===g-1?OUT:NEW,i===g-1?OUT:NEW,i===0?OUT:NEW];
      const m=M3.box(sz*0.999,sz*0.999,sz*0.999,{color:OUT,fc,pick:false}); m.data.c=[(i+.5)*sz-1,(j+.5)*sz-1,(l+.5)*sz-1]; m.pos=m.data.c.slice(); boxes.push(S.add(m)); } }
  S.onFrame=dt=>{ if(Math.abs(gap-tg)<0.002) return false; gap+=(tg-gap)*Math.min(1,dt*4); boxes.forEach(m=>{ m.pos=m.data.c.map(v=>v*(1+gap)); }); return true; };
  const show=()=>{ const s=ST[stage]; hud.innerHTML=`<span style="background:rgba(255,255,255,.85);border-radius:10px;padding:4px 10px">${s.n} Würfel · Kantenlänge ${s.e} cm · <span style="color:#b8860b">gelb = alte Oberfläche</span> · <span style="color:#E9512F">rot = neue Oberfläche</span></span>`;
    ui.innerHTML=`<button class="btn" data-cut ${stage===2?'disabled':''}>🔪 Würfel zerteilen</button><button class="btn alt" data-ex>${tg?'Zusammenschieben':'Auseinanderziehen'}</button><button class="btn alt" data-rs>Neu</button>`; };
  ui.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b)return;
    if(b.dataset.cut!==undefined&&stage<2){ stage++; build(stage); gap=0; tg=0.35; }
    if(b.dataset.ex!==undefined){ tg=tg?0:0.35; }
    if(b.dataset.rs!==undefined){ stage=0; build(0); gap=0; tg=0; }
    show(); S.render(); });
  build(0); show(); return S;
};
MP.scenes.zotten=({canvas,hud,ui,info,ctx})=>{
  const S=M3.scene(canvas,{dist:8.5,pitch:0.75,yaw:0.35,target:[0,-0.6,0],autoSpeed:0.12,minPitch:0.1,maxPitch:1.3});
  function trough(folds){ const v=[],f=[],nx=48,nt=14; for(let i=0;i<=nx;i++){ const x=-3+6*i/nx; const R=1.5-(folds?0.42*Math.pow(Math.max(0,Math.sin(x*3.1)),2):0); for(let j=0;j<=nt;j++){ const th=Math.PI+Math.PI*j/nt; v.push([x,R*Math.sin(th),R*Math.cos(th)]); } }
    for(let i=0;i<nx;i++)for(let j=0;j<nt;j++){ const a=i*(nt+1)+j; f.push([a,a+1,a+nt+2,a+nt+1]); } return new M3.Mesh(v,f,{color:'#e98a8a',pick:false}); }
  const smooth=S.add(trough(false)), folded=S.add(trough(true));
  const villi=[]; for(let i=0;i<26;i++)for(let j=1;j<12;j++){ const x=-2.9+5.8*i/25, th=Math.PI+Math.PI*j/12, R=1.5-0.42*Math.pow(Math.max(0,Math.sin(x*3.1)),2);
    const a=Math.atan2(-Math.cos(th),-Math.sin(th)); const n=[0,-Math.sin(th),-Math.cos(th)]; const p=[x,R*Math.sin(th),R*Math.cos(th)];
    const m=M3.cyl(0.07,0.035,0.34,4,{color:'#f4a7a0',pick:false,caps:false,rot:[a,0,0],pos:V.add(p,V.mul(n,0.17))}); villi.push(S.add(m)); }
  const vessel=S.add(M3.tube(M3.spline([[-3,-1.75,0],[0,-1.8,0.1],[3,-1.75,0]],6),0.12,8,{color:'#c0392b',pick:false}));
  let mode=0; const T=['Glatte Wand (Modell ohne Falten)','Mit Falten: Die Oberfläche wird größer','Mit Falten und Zotten: Die Oberfläche wird riesig!'];
  const set=k=>{ mode=k; smooth.visible=k===0; folded.visible=k>0; villi.forEach(v=>v.visible=k===2); S.render(); hud.innerHTML=`<span style="background:rgba(255,255,255,.85);border-radius:10px;padding:4px 10px">${T[k]}</span>`;
    ui.innerHTML=['glatt','+ Falten','+ Zotten'].map((n,i)=>`<button class="btn ${i===mode?'':'alt'}" data-zm="${i}">${n}</button>`).join(''); };
  ui.addEventListener('click',e=>{ const b=e.target.closest('[data-zm]'); if(b) set(+b.dataset.zm); });
  set(0); return S;
};
const svgCubes=`<svg viewBox="0 0 400 150" xmlns="http://www.w3.org/2000/svg"><defs><g id="cb"><polygon points="0,10 10,0 30,0 20,10" fill="#ffe07a" stroke="#b8860b"/><polygon points="20,10 30,0 30,20 20,30" fill="#e9b93a" stroke="#b8860b"/><rect x="0" y="10" width="20" height="20" fill="#F2CB3A" stroke="#b8860b"/></g></defs>
<g transform="translate(20,30) scale(3)"><use href="#cb"/></g><text x="65" y="140" text-anchor="middle" font-size="13" font-weight="800">1 Würfel</text>
<g transform="translate(150,30)">${[[0,0],[34,0],[0,34],[34,34]].map(([x,y])=>`<g transform="translate(${x},${y}) scale(1.5)"><use href="#cb"/></g>`).join('')}</g><text x="205" y="140" text-anchor="middle" font-size="13" font-weight="800">8 Würfel</text>
<g transform="translate(290,26)">${Array.from({length:16},(_,i)=>`<g transform="translate(${(i%4)*22},${Math.floor(i/4)*22}) scale(.72)"><use href="#cb"/></g>`).join('')}</g><text x="340" y="140" text-anchor="middle" font-size="13" font-weight="800">64 Würfel</text></svg>`;
const svgWand=`<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg"><path d="M10 120 ${Array.from({length:6},(_,i)=>`Q ${35+i*55} 20 ${62+i*55} 120`).join(' ')}" fill="#e98a8a" stroke="#b55" stroke-width="2"/>
${Array.from({length:30},(_,i)=>{ const x=20+i*11; return `<rect x="${x}" y="${78-Math.abs(Math.sin(i*0.55))*40}" width="5" height="18" rx="2.5" fill="#f4a7a0" stroke="#c77"/>`; }).join('')}
<path d="M10 135 H350" stroke="#c0392b" stroke-width="8" stroke-linecap="round" opacity=".7"/></svg>`;
MP.lesson({n:12, th:'C', code:'ZOTTEN', title:'Modelle bauen: Der Dünndarm', frage:'Warum ist die Dünndarmwand so stark gefaltet?',
 teacher:`<ol><li><b>Zucker-Wettlösen</b> (8 Min.): Simulation und/oder Realversuch mit Würfel- und Streuzucker in zwei Gläsern Wasser</li><li><b>3D-Würfelmodell</b> (10 Min.): Oberfläche berechnen</li><li><b>3D-Dünndarmwand</b> (7 Min.)</li><li><b>Modell bauen</b> (12 Min.): Papierstreifen falten und vergleichen, Modellkritik</li><li><b>Heftseite</b> (8 Min.)</li></ol><p>Material: Würfelzucker, Streuzucker, zwei Gläser Wasser, Löffel; Papierstreifen (z. B. 3 × 30 cm), Lineal, Klebestreifen.</p>`,
 steps:[
  {label:'Wettlösen', title:'Das Zucker-Wettlösen', blocks:[
    ['auftrag',{tag:'Dein Auftrag',text:'Gleich viel Zucker, gleich viel Wasser: einmal als Würfel, einmal als Streuzucker. Was vermutest du – welcher löst sich schneller auf?'}],
    ['choice',{key:'verm',q:'Meine Vermutung:',o:['Würfelzucker','Streuzucker','beide gleich schnell'],after:'Vermutung notiert! Jetzt testen.'}],
    ['custom',{key:'aufl',html:aufl.html,mount:aufl.mount}],
    ['versuch',{title:'Im echten Versuch',col:'#4EA3E0',mat:'2 Gläser mit gleich viel Wasser, 1 Stück Würfelzucker, die gleiche Menge Streuzucker, Stoppuhr',steps:['Gib gleichzeitig den Würfelzucker in Glas 1 und den Streuzucker in Glas 2.','Nicht umrühren!','Stoppe die Zeit, bis kein Zucker mehr zu sehen ist.']}],
    ['choice',{key:'warum',q:'Warum löst sich Streuzucker schneller auf?',o:['Er ist süßer.','Viele kleine Körner haben zusammen eine größere Oberfläche – das Wasser kommt überall heran.','Er ist leichter.'],a:1,after:'Genau: Je größer die Oberfläche, desto schneller geht es. Das nutzt auch dein Dünndarm!'}],
    ['frage']
  ]},
  {label:'Würfelmodell', title:'Das Würfelmodell in 3D', blocks:[
    ['auftrag',{nr:1,text:'Zerteile den Würfel im 3D-Modell zweimal. Berechne dann die Oberfläche: 1 Würfelseite = Kante × Kante; 1 Würfel hat 6 Seiten.'}],
    ['scene',{key:'wuerfel',name:'wuerfel',h:380}],
    ['quiz',{qs:[{q:'Großer Würfel (Kante 4 cm): Wie groß ist seine Oberfläche? (6 × 4 cm × 4 cm)',o:['16 cm²','64 cm²','96 cm²'],a:2,why:'6 × 16 cm² = 96 cm²'},{q:'8 Würfel mit 2 cm Kante: Wie groß ist die Oberfläche zusammen? (8 × 6 × 2 cm × 2 cm)',o:['96 cm²','192 cm²','384 cm²'],a:1,why:'8 × 24 cm² = 192 cm² – doppelt so viel!'},{q:'64 Würfel mit 1 cm Kante: Oberfläche zusammen?',o:['192 cm²','384 cm²','64 cm²'],a:1,why:'64 × 6 cm² = 384 cm² – viermal so viel wie am Anfang. Die Zuckermenge (das Volumen) bleibt aber gleich!'}]}],
    ['hilfen',[['Rechenweg','Eine Seite: Kante × Kante. Ein Würfel: 6 Seiten. Alle Würfel: Anzahl × Oberfläche eines Würfels.']]]
  ]},
  {label:'Dünndarmwand', title:'Die Dünndarmwand in 3D', blocks:[
    ['auftrag',{nr:2,text:'Schalte im Modell Falten und Zotten dazu. Beschreibe, wie sich die Oberfläche verändert.'}],
    ['scene',{key:'zotten',name:'zotten',h:400}],
    ['wissen',{items:[
      {ic:'〰️',t:'Falten',col:'#e98a8a',x:'Die Dünndarmwand ist in viele <b>Falten</b> gelegt. So passt auf kleinem Raum eine viel größere Fläche.'},
      {ic:'🌿',t:'Zotten',col:'#f4a7a0',x:'Auf den Falten sitzen winzige, fingerförmige <b>Zotten</b>. Sie vergrößern die Oberfläche noch einmal enorm.'},
      {ic:'🩸',t:'Blutgefäße',col:'#c0392b',x:'In der Darmwand liegen viele kleine <b>Blutgefäße</b>. Die Bausteine der Nährstoffe gelangen hinein und werden im Körper verteilt.'},
      {ic:'⚡',t:'Große Fläche',col:'#1F6F5C',x:'Je größer die Fläche, desto <b>mehr Bausteine</b> können gleichzeitig ins Blut gelangen.'}
    ]}],
    ['text',{key:'beschr',label:'So verändert sich die Oberfläche:',ph:'Mit Falten … mit Zotten …',h:80}]
  ]},
  {label:'Modell bauen', title:'Wir bauen ein Modell', blocks:[
    ['auftrag',{nr:3,text:'Baut ein Modell der Dünndarmwand aus Papier und vergleicht Modell und Wirklichkeit.'}],
    ['versuch',{title:'Papiermodell der Darmwand',col:'#E9B95B',mat:'2 Papierstreifen (je 30 cm lang), Lineal, Klebestreifen',steps:['Klebt einen Streifen glatt auf den Tisch: Das ist die glatte Darmwand.','Faltet den zweiten Streifen wie eine Ziehharmonika und klebt ihn so auf, dass er nur 10 cm Platz braucht.','Vergleicht: Beide Streifen haben dieselbe Fläche – aber der gefaltete braucht viel weniger Platz.','Überlegt: So passt im Bauch eine riesige Fläche auf kleinem Raum.']}],
    ['sort',{text:'Modell und Wirklichkeit: Sortiere die Aussagen.',cats:[{id:'g',t:'✅ Das zeigt das Modell gut',col:'#6DAE58'},{id:'u',t:'❌ Darin unterscheidet es sich',col:'#E9512F'}],
      items:[{t:'Falten vergrößern die Fläche auf kleinem Raum',c:'g'},{t:'Auf kleinem Platz passt viel Fläche',c:'g'},{t:'Das Papier hat keine Blutgefäße',c:'u'},{t:'Das Modell hat keine Zotten',c:'u'},{t:'Papier besteht nicht aus Zellen',c:'u'}]}],
    ['sprint',{text:'Erfinde ein anderes Modell für die Zotten. Tipp: Denke an ein Frottee-Handtuch und ein glattes Tuch.',loes:'Ein Frottee-Handtuch hat viele kleine Schlaufen wie Zotten. Es nimmt mehr Wasser auf als ein glattes Tuch – weil seine Oberfläche größer ist.'}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Oberflächenvergrößerung im Dünndarm',sections:[
      ['svg',{svg:svgCubes,cap:'Gleiches Volumen – immer größere Oberfläche'}],
      ['table',{head:['Anzahl Würfel','Kantenlänge','Oberfläche zusammen'],rows:[['1','4 cm','96 cm²'],['8','2 cm','{{192 cm²}}'],['64','1 cm','{{384 cm²}}']]}],
      ['p','Je kleiner man einen Körper zerteilt, desto größer wird seine {{Oberfläche}}. Deshalb löst sich Streuzucker schneller auf als Würfelzucker.'],
      ['row',{cols:'1fr 1.1fr',items:[['svg',{svg:svgWand,cap:'Dünndarmwand mit Falten und Zotten'}],
        ['box',{t:'Der Dünndarm',ic:'〰️',col:'#e98a8a',x:'Die Dünndarmwand ist durch {{Falten}} und {{Zotten}} stark vergrößert. So gelangen viele Bausteine gleichzeitig ins {{Blut}}.'}]]}],
      ['box',{t:'Modell und Wirklichkeit',ic:'🧩',col:'#E9B95B',x:'Ein {{Modell}} zeigt nur einen Teil der Wirklichkeit. Das Papiermodell zeigt die Falten, aber keine Zotten und keine Blutgefäße.'}]
,
      ['free',{t:'Platz für Notizen und Zeichnungen:',h:50}]
    ]}]
  ]}
 ]});

/* =================== STUNDE 13: Abschluss =================== */
const STAMPS=[['🍱','Nahrung besteht aus Kohlenhydraten, Fetten, Eiweißen, Vitaminen, Mineralstoffen, Ballaststoffen und Wasser.'],['🟣','Iod-Kaliumiodid-Lösung färbt Stärke blauviolett. Fett hinterlässt einen durchscheinenden Fleck.'],['🧪','Benedict-Reagenz wird mit Zucker orange-rot. Teststreifen zeigen Eiweiß.'],['🕵️','Ein Versuchsprotokoll trennt Beobachtung und Deutung.'],['🔋','Gesamtumsatz = Grundumsatz + Leistungsumsatz.'],['🔺','Viel Getreide, Gemüse und Obst – wenig Fett und Süßes. Wasser trinken!'],['🌾','Vollkorn enthält das ganze Korn. Die Zutatenliste verrät, was drin ist.'],['💚','Viele Bilder sind bearbeitet. Jeder Körper ist anders. Hilfe holen ist mutig.'],['🍞','Ein gutes Pausenfrühstück: Vollkorn, Obst/Gemüse, Eiweiß, Wasser.'],['👄','Mund – Speiseröhre – Magen – Dünndarm – Dickdarm – Enddarm.'],['✂️','Enzyme zerlegen Nährstoffe in Bausteine – wie Werkzeuge.'],['〰️','Falten und Zotten vergrößern die Oberfläche des Dünndarms.']];
const pass={html:ctx=>{ const d=ctx.data(); d.o=d.o||{}; const n=Object.keys(d.o).length;
  return `<p class="wcount">🏅 ${n} von 12 Stempeln aufgedeckt</p><div class="wgrid">${STAMPS.map(([e,t],i)=>`<button class="wb ${d.o[i]?'open':''}" data-st="${i}" style="--wc:${MP.themen[MP.lessons[i].th].col}"><span class="wb-ic">${e}</span><span class="wb-t">Stunde ${i+1}: ${esc(MP.lessons[i].title)}</span><span class="wb-x">${t}</span><span class="wb-hint">Tippen: Was weißt du noch?</span></button>`).join('')}</div>`},
 mount:(el,ctx)=>{ el.addEventListener('click',e=>{ const b=e.target.closest('[data-st]'); if(!b)return; ctx.data().o[b.dataset.st]=1; ctx.save(); rr(el,pass,ctx); }); }};
const LOCKS=[{q:'🔢 Zahlenschloss: Wie viele Zuckerwürfel stecken etwa in einer 0,5-l-Flasche Cola?',a:'18',type:'num'},{q:'🎨 Farbschloss: Welche Farbe zeigt Iod-Kaliumiodid-Lösung, wenn Stärke da ist?',o:['orange-rot','grün','blauviolett','gelb'],a:'blauviolett',type:'col'},{q:'🔤 Wortschloss: In welchem Organ gelangen die Bausteine der Nährstoffe ins Blut?',a:'DUENNDARM',type:'word'}];
const escape={html:ctx=>{ const d=ctx.data(); d.u=d.u||{}; const all=LOCKS.every((l,i)=>d.u[i]);
  return `<div class="card" style="text-align:center;background:${all?'linear-gradient(160deg,#fff4d9,#e2f1eb)':'#3b2a20'};color:${all?'inherit':'#fff'};border-color:#8a5a36"><div style="font-size:70px">${all?'🎁':'🧰'}</div><h3>${all?'Die Kiste ist offen!':'Die verschlossene Kiste'}</h3><p>${all?'Darin liegt deine Urkunde – schreibe deinen Namen darauf.':'Drei Schlösser – drei Fragen. Knackst du alle?'}</p></div>
  ${LOCKS.map((l,i)=>`<div class="qcard"><p class="qq">${d.u[i]?'🔓':'🔒'} ${l.q}</p>${d.u[i]?'<p class="qwhy ok">✓ Geöffnet!</p>':l.type==='col'?`<div class="qopts">${l.o.map(o=>`<button class="choice" data-lk="${i}" data-v="${o}">${o}</button>`).join('')}</div>`:`<div class="row"><input class="inp" data-li="${i}" ${l.type==='num'?'inputmode="numeric"':''} aria-label="Antwort"><button class="btn" data-lk="${i}">Öffnen</button></div>`}<p class="code-out" data-lo="${i}"></p></div>`).join('')}
  ${all?`<div class="card" style="border:6px double #1F6F5C;text-align:center;background:#fffefa;padding:28px"><div style="font-size:54px">🏅</div><h2 style="margin:4px 0">Urkunde</h2><p style="font-size:18px">Hiermit wird bestätigt, dass</p><input class="h-name" style="font-size:30px;width:min(100%,360px);text-align:center" data-uname value="${esc(d.name||'')}" placeholder="Dein Name" aria-label="Name"><p style="font-size:18px;margin-top:12px">die <b>Mission Pausenbrot</b> erfolgreich abgeschlossen hat und jetzt</p><h2 style="color:#1F6F5C">Pausenbrot-Profi</h2><p>ist. 🍞🧀🍎🥒💧</p></div>`:''}`},
 mount:(el,ctx)=>{ el.addEventListener('click',e=>{ const b=e.target.closest('[data-lk]'); if(!b)return; const i=+b.dataset.lk, l=LOCKS[i], d=ctx.data();
   let v=b.dataset.v!==undefined?b.dataset.v:(el.querySelector(`[data-li="${i}"]`)||{}).value||''; v=String(v).trim().toUpperCase().replace(/Ü/g,'UE').replace(/[^A-Z0-9-]/g,'');
   const ok=l.type==='col'?b.dataset.v===l.a:(v===l.a||(l.type==='num'&&Math.abs(parseInt(v,10)-18)<=1));
   if(ok){ d.u[i]=1; ctx.save(); rr(el,escape,ctx); if(LOCKS.every((x,k)=>d.u[k])) MP.confetti(); } else { el.querySelector(`[data-lo="${i}"]`).textContent='Das Schloss bleibt zu. Versuch es noch einmal!'; } });
   el.addEventListener('input',e=>{ if(e.target.matches('[data-uname]')){ ctx.data().name=e.target.value; ctx.save(); } }); }};
MP.lesson({n:13, th:'Z', code:'FINALE', title:'Mission erfüllt!', frage:'Was haben wir auf unserer Mission gelernt?',
 teacher:`<ol><li><b>Missions-Pass</b> (8 Min.): Stempel aufdecken, vorher erst selbst erinnern</li><li><b>Quiz-Show</b> (12 Min.): gern als Team-Wettbewerb</li><li><b>Fachbegriffe-Memory</b> (8 Min.)</li><li><b>Escape-Kiste + Urkunde</b> (8 Min.)</li><li><b>Heftseite</b> (9 Min.)</li></ol>`,
 steps:[
  {label:'Missions-Pass', title:'Dein Missions-Pass', intro:'Erinnere dich zuerst selbst an jede Stunde – dann decke den Stempel auf.', blocks:[
    ['custom',{key:'pass',html:pass.html,mount:pass.mount}],
    ['frage']
  ]},
  {label:'Quiz-Show', title:'Die große Pausenbrot-Quiz-Show', blocks:[
    ['auftrag',{tag:'Quiz-Show',text:'Beantworte alle 12 Fragen – eine zu jeder Stunde. Wie viele schaffst du?'}],
    ['quiz',{qs:[
      {q:'Welcher Nährstoff ist vor allem ein Baustoff?',o:['Fett','Eiweiß','Zucker'],a:1,why:'Aus Eiweißen baut der Körper Muskeln, Haut und Haare.'},
      {q:'Iod-Kaliumiodid-Lösung wird blauviolett. Was ist in der Probe?',o:['Fett','Stärke','Eiweiß'],a:1},
      {q:'Was braucht man für den Zuckernachweis mit Benedict-Reagenz?',o:['einen Föhn','ein heißes Wasserbad','Papier'],a:1},
      {q:'Was schreibt man in die „Beobachtung“ eines Protokolls?',o:['was man sieht','was man vermutet','was es bedeutet'],a:0},
      {q:'Wofür braucht der Körper auch im Schlaf Energie?',o:['für Herzschlag, Atmung und Körperwärme','für gar nichts','nur für Träume'],a:0,why:'Das ist der Grundumsatz.'},
      {q:'Was steht ganz oben im Ernährungsdreieck?',o:['Gemüse','Süßes und Snacks','Getreide'],a:1},
      {q:'Woran erkennst du sicher ein Vollkornbrot?',o:['an der dunklen Farbe','an der Zutatenliste','am Preis'],a:1},
      {q:'Was stimmt über Fotos in Werbung und Social Media?',o:['Sie sind oft bearbeitet.','Sie zeigen immer die Wirklichkeit.','Sie sind nie gestellt.'],a:0},
      {q:'Welches Getränk ist der beste Durstlöscher?',o:['Cola','Saft','Wasser'],a:2},
      {q:'Wo wird dem Nahrungsbrei Wasser entzogen?',o:['im Magen','im Dickdarm','in der Speiseröhre'],a:1},
      {q:'Welches Enzym zerlegt Stärke?',o:['Amylase','Pepsin','Lipase'],a:0},
      {q:'Warum ist die Dünndarmwand gefaltet und hat Zotten?',o:['damit sie schöner aussieht','damit die Oberfläche größer wird','damit der Brei langsamer fließt'],a:1}]}]
  ]},
  {label:'Memory', title:'Fachbegriffe-Memory', blocks:[
    ['memory',{key:'mem',pairs:[['Nachweisstoff','macht einen Stoff sichtbar'],['Grundumsatz','Energie in völliger Ruhe'],['Ballaststoffe','machen lange satt'],['Enzym','Werkzeug der Verdauung'],['Zotten','vergrößern die Darmoberfläche'],['Kontrollversuch','Vergleich mit Wasser'],['Vollkorn','das ganze Korn'],['Leber','bildet Gallenflüssigkeit']]}]
  ]},
  {label:'Escape-Kiste', title:'Die Escape-Kiste', blocks:[
    ['custom',{key:'escape',html:escape.html,mount:escape.mount}]
  ]},
  {label:'Heftseite', blocks:[
    ['frage',{label:'Zurück zur Stundenfrage'}],
    ['heft',{key:'heft',title:'Mission Pausenbrot – mein Rückblick',sections:[
      ['box',{t:'Thema A: Nahrung untersuchen',ic:'🔬',col:'#FFD65C',x:'Nahrung besteht aus Nährstoffen: Kohlenhydraten, Fetten und {{Eiweißen}} – dazu Vitamine, Mineralstoffe, Ballaststoffe und Wasser. Mit {{Nachweisstoffen}} machen wir sie sichtbar.'}],
      ['box',{t:'Thema B: Gesund essen',ic:'🔺',col:'#F7A98B',x:'Der Körper braucht ständig {{Energie}}. Das Ernährungsdreieck zeigt: viel Getreide, Gemüse und Obst, wenig Fett und {{Süßes}}. Bilder in Medien sind oft bearbeitet.'}],
      ['box',{t:'Thema C: Der Weg der Nahrung',ic:'〰️',col:'#86D3BB',x:'Mund – Speiseröhre – Magen – {{Dünndarm}} – Dickdarm – Enddarm. {{Enzyme}} zerlegen die Nährstoffe in Bausteine. Falten und Zotten vergrößern die {{Oberfläche}} des Dünndarms.'}],
      ['svg',{svg:`<svg viewBox="0 0 680 70" xmlns="http://www.w3.org/2000/svg">${['🍱','🟣','🧪','🕵️','🔋','🔺','🌾','💚','🍞','👄','✂️','〰️'].map((e,i)=>`<circle cx="${30+i*56}" cy="35" r="25" fill="#fffefa" stroke="${['#FFD65C','#FFD65C','#FFD65C','#FFD65C','#F7A98B','#F7A98B','#F7A98B','#F7A98B','#F7A98B','#86D3BB','#86D3BB','#86D3BB'][i]}" stroke-width="4"/><text x="${30+i*56}" y="44" text-anchor="middle" font-size="24">${e}</text>`).join('')}</svg>`,cap:'Meine 12 Missions-Stempel'}],
      ['free',{t:'Das fand ich am spannendsten:',h:110}],
      ['free',{t:'Das möchte ich mir für mein Essen merken:',h:110}]
    ]}]
  ]}
 ]});
})();
