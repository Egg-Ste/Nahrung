/* Mission Pausenbrot – Wachsender Apfelbaum pro Stunde + Baum-Tafel für die Lehrkraft
   - Jede Stunde hat einen eigenen Baum pro iPad.
   - Er wächst mit richtig gelösten Aufgaben (Stamm, Krone), mit richtig beantworteten Baumfragen (Blüten)
     und ist abgeschlossen, wenn die Schülerin / der Schüler aufschreibt, was sie/er gelernt hat (Äpfel).
   - Freitexte werden NUR auf dem iPad über Schlüsselbegriffe geprüft. An die Tafel gehen nur
     Vorname, Lerngruppe, Stunde und Baumstufe – keine Antworttexte. */
(function(){
'use strict';
const {esc,$,store}=MP, cfg=MP.cfg;

/* ---------- Text normalisieren ---------- */
const nz=t=>String(t||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[„“"'!?;:()]/g,' ').replace(/\s+/g,' ').trim();
const g=(r,tip)=>({r,tip});

/* =================== BAUMFRAGEN =================== */
/* k: Gruppen von Schlüsselbegriffen (Regex auf kleingeschriebenem Text, ä→ae, ö→oe, ü→ue, ß→ss)
   min: wie viele Gruppen nötig sind (Standard: alle) · bad: typische Fehlvorstellungen · s: Satzanfang als Hilfe
   fb: Fachbegriffe der Stunde für „Was habe ich gelernt?“ */
const KH=/kohlenhydrat|staerke|zucker/, FE=/fett/, EI=/eiweiss|protein/;
const BAUM={
1:{fb:['Nährstoff','Kohlenhydrat','Fett','Eiweiß','Vitamin','Mineralstoff','Ballaststoff','Wasser','Baustoff','Betriebsstoff','Energie','Schutzstoff'],q:[
 {q:'Nenne die drei Nährstoffe und erkläre, welche davon dem Körper vor allem Energie liefern.',s:'Die drei Nährstoffe heißen … Energie liefern vor allem …',
  k:[g(KH,'Welcher Nährstoff steckt in Brot, Nudeln und Kartoffeln?'),g(FE,'Welcher Nährstoff steckt in Butter und Öl?'),g(EI,'Welcher Nährstoff steckt in Quark, Eiern und Fisch?'),g(/energie|betriebsstoff|treibstoff|kraft|power|antrieb/,'Du hast die Nährstoffe genannt. Schreib jetzt noch, welche davon Energie liefern.')]},
 {q:'Erkläre, warum Eiweiße für dich in deinem Alter besonders wichtig sind.',s:'Eiweiße sind Baustoffe. Daraus baut der Körper …',
  k:[g(/baustoff|bau|muskel|haut|haar|organ|knochen/,'Wofür nutzt der Körper Eiweiße: als Energie oder als Baumaterial? Woraus wird etwas gebaut?'),g(/wachs|groesser|entwickl|erneuer/,'Was passiert in deinem Alter gerade mit deinem Körper?')],
  bad:[{r:/eiweiss\w* (liefer|gib)\w* (vor allem |viel |am meisten )?energie/,tip:'Eiweiße sind vor allem Baustoffe – Energie liefern vor allem Kohlenhydrate und Fette.'}]},
 {q:'Beschreibe die Aufgabe von zwei weiteren Nahrungsbestandteilen: Vitamine, Mineralstoffe, Ballaststoffe oder Wasser.',min:2,s:'Vitamine sind … Ballaststoffe …',
  k:[g(/vitamin.{0,80}(schutz|abwehr|immun|krank|gesund)|(schutz|abwehr|immun).{0,80}vitamin/,'Vitamine: Welche Aufgabe haben sie für die Abwehrkräfte?'),g(/mineral.{0,80}(knochen|zaehne|zahn|blut|calcium|eisen)|(knochen|zaehne|calcium|eisen).{0,80}mineral/,'Mineralstoffe: Was braucht Calcium, was braucht Eisen?'),g(/ballast.{0,80}(satt|darm|verdau)|(satt|darm).{0,80}ballast/,'Ballaststoffe: Was bewirken sie im Bauch?'),g(/wasser.{0,80}(transport|kuehl|schwitz|blut|ueberleb)|(transport|kuehl|schwitz).{0,80}wasser/,'Wasser: Was macht es im Blut und beim Schwitzen?')],
  bad:[{r:/vitamin\w*.{0,30}(liefer|gib|geben|hab)\w*.{0,15}energie/,u:/kein\w* energie|nicht/,tip:'Vorsicht: Vitamine liefern keine Energie. Sie sind Schutzstoffe.'}]}
]},
2:{fb:['Stärke','Fett','Nachweis','Iod','blauviolett','Fettfleck','durchscheinend','Kontrollversuch','Wasser','Vermutung','Beobachtung'],q:[
 {q:'Beschreibe, wie du Stärke in einem Lebensmittel nachweist und woran du das Ergebnis erkennst.',s:'Ich tropfe … auf die Probe. Wenn Stärke darin ist, …',
  k:[g(/iod|jod|lugol/,'Welchen Nachweisstoff tropfst du auf die Probe?'),g(/blau|violett|lila|dunkel|schwarz/,'Welche Farbe zeigt an, dass Stärke da ist?')]},
 {q:'Beschreibe die Fettfleckprobe: Was machst du, und was siehst du, wenn Fett in der Probe ist?',s:'Ich reibe die Probe auf … und halte es gegen …',
  k:[g(/papier/,'Worauf reibst du die Probe?'),g(/durchschein|durchsichtig|fleck|licht/,'Was bleibt auf dem Papier zurück, wenn Fett drin ist? Halte es gegen das Licht.')]},
 {q:'Erkläre, warum man beim Nachweis auch einen Kontrollversuch mit Wasser macht.',s:'Im Wasser ist keine … Deshalb kann man …',
  k:[g(/vergleich|unterschied|ohne staerke|keine staerke|kein\w* fett|ohne fett|nichts drin|nicht drin|negativ|wie es aussieht|gegenprobe|sicher/,'Im Wasser ist weder Stärke noch Fett. Wozu ist das Ergebnis vom Wasser dann nützlich?')]}
]},
3:{fb:['Zucker','Eiweiß','Benedict','Reagenz','Wasserbad','orange','Teststreifen','Nachweis','Kontroll','Farbe'],q:[
 {q:'Beschreibe den Zuckernachweis: Was brauchst du, was tust du und was zeigt dir, dass Zucker in der Probe ist?',s:'Ich gebe … zur Probe und stelle das Glas … Wenn Zucker darin ist, …',
  k:[g(/benedi|reagenz|fehling/,'Welchen Nachweisstoff brauchst du für Zucker?'),g(/wasserbad|erwaerm|erhitz|heiss|warm|heizplatte/,'Was musst du mit dem Reagenzglas machen, damit etwas passiert?'),g(/orange|rot|ziegel|braun|gelb/,'Welche Farbe zeigt an, dass Zucker da ist?')]},
 {q:'Beschreibe, wie du Eiweiß nachweist.',s:'Ich tauche einen … in die Probe und …',
  k:[g(/teststreifen|streifen|stäbchen|staebchen|testfeld/,'Womit hast du Eiweiß nachgewiesen?'),g(/farbe|faerb|gruen|verfaerb|wechsel/,'Woran erkennst du auf dem Testfeld, dass Eiweiß da ist?')]},
 {q:'Ein Mitschüler sagt: „Die Lösung ist blau geblieben, also hat der Versuch nicht geklappt.“ Erkläre, was eine blau bleibende Lösung beim Zuckernachweis bedeutet.',s:'Wenn die Lösung blau bleibt, dann …',
  k:[g(/kein\w* zucker|ohne zucker|nicht.{0,25}zucker|zucker.{0,25}nicht|zuckerfrei/,'Die Farbe ändert sich nur, wenn ein bestimmter Stoff da ist. Was fehlt also in der Probe?')]}
]},
4:{fb:['Versuchsprotokoll','Versuchsfrage','Vermutung','Material','Durchführung','Beobachtung','Deutung','Nachweis','Probe'],q:[
 {q:'Nenne die Schritte eines Versuchsprotokolls in der richtigen Reihenfolge.',min:5,s:'Versuchsfrage, …',
  k:[g(/frage/,'Womit beginnt ein Protokoll? Was will ich herausfinden?'),g(/vermut|hypothes/,'Was glaubst du, bevor du anfängst?'),g(/material/,'Was brauchst du für den Versuch?'),g(/durchfuehr/,'Wie heißt der Schritt, in dem du beschreibst, wie du vorgehst?'),g(/beobacht/,'Was siehst du während des Versuchs?'),g(/deut|auswert|ergebnis/,'Wie heißt der letzte Schritt, in dem du erklärst, was deine Beobachtung bedeutet?')]},
 {q:'Erkläre den Unterschied zwischen Beobachtung und Deutung.',s:'Bei der Beobachtung schreibe ich auf, was ich … Bei der Deutung …',
  k:[g(/seh|sieht|wahrnehm|beschreib|was passiert|riech|hoer|bemerk/,'Was machst du bei der Beobachtung mit deinen Augen?'),g(/bedeut|erklaer|warum|schluss|folger|heisst das|auswert/,'Und was fragst du dich bei der Deutung?')]},
 {q:'Probe 3 war Milch. Begründe mit den Nachweisen, woran ihr das erkannt habt.',min:3,s:'In Probe 3 waren … nachweisbar, deshalb …',
  k:[g(FE,'Welcher Nachweis bei Probe 3 hat einen durchscheinenden Fleck gezeigt?'),g(/zucker/,'Welcher Nachweis hat sich orange-rot gefärbt?'),g(EI,'Welcher Nachweis hat das Testfeld verfärbt?')]}
]},
5:{fb:['Energie','Grundumsatz','Leistungsumsatz','Gesamtumsatz','Kilojoule','Kohlenhydrat','Fett','Puls','Bewegung','Ruhe'],q:[
 {q:'Erkläre den Unterschied zwischen Grundumsatz und Leistungsumsatz.',s:'Der Grundumsatz ist die Energie, die der Körper … Der Leistungsumsatz …',
  k:[g(/ruhe|schlaf|nichts tun|still|liegen|herz|atm|gehirn|koerperwaerme/,'Wofür braucht dein Körper Energie, auch wenn du nur still liegst oder schläfst?'),g(/beweg|sport|lern|arbeit|lauf|aktiv|zusaetzlich|spiel/,'Wofür braucht der Körper zusätzlich Energie?')]},
 {q:'Nenne die Nährstoffe, die dem Körper vor allem Energie liefern.',s:'Energie liefern vor allem …',
  k:[g(KH,'Welcher Nährstoff steckt in Brot und Nudeln?'),g(FE,'Welcher Nährstoff ist ein Energievorrat?')],
  bad:[{r:/vitamin/,u:/kein|nicht/,tip:'Vorsicht: Vitamine liefern keine Energie. Sie sind Schutzstoffe.'}]},
 {q:'Erkläre, warum dein Körper sogar im Schlaf Energie braucht.',s:'Auch im Schlaf arbeiten … Dafür braucht der Körper …',
  k:[g(/herz|atm|gehirn|hirn|waerme|warm|temperatur|organ|lunge|blut|verdau|grundumsatz|lebensvorg|zellen|wachs/,'Was arbeitet in deinem Körper weiter, auch wenn du schläfst?')]}
]},
6:{fb:['Ernährungsdreieck','Getreide','Gemüse','Obst','Vollkorn','Wasser','Zucker','Fett','abwechslungsreich','Süßigkeit'],q:[
 {q:'Nenne je ein Beispiel: Wovon solltest du viel essen und wovon nur wenig?',s:'Viel essen sollte ich …, wenig …',
  k:[g(/gemuese|obst|getreide|brot|kartoffel|nudel|reis|vollkorn|apfel|wasser|salat/,'Was steht ganz unten im Ernährungsdreieck, wovon darfst du viel essen?'),g(/suess|schokolade|chips|snack|fett|oel|butter|zucker|kuchen|gummi|cola|limo|fast ?food|pommes/,'Was steht ganz oben im Ernährungsdreieck?')]},
 {q:'Erkläre, warum Wasser als Getränk besser ist als Cola oder Saft.',s:'In Cola und Saft steckt viel …, in Wasser …',
  k:[g(/zucker|kalorien|energie|suess/,'Was steckt in Cola und Saft, aber nicht in Wasser?')]},
 {q:'Gib zwei Regeln für gesundes Essen an.',min:2,s:'1. Iss … 2. Trinke …',
  k:[g(/abwechslung|bunt|vielfaelt|verschieden/,'Sollte man immer dasselbe essen?'),g(/vollkorn/,'Welches Brot ist besonders wertvoll?'),g(/wasser|trink/,'Was solltest du vor allem trinken?'),g(/obst|gemuese/,'Was gehört zu jeder Mahlzeit dazu?'),g(/(wenig|selten|nicht so viel|nicht viel|kaum).{0,30}(suess|zucker|fett|snack|chips)|(suess|zucker|fett|snack|chips).{0,30}(wenig|selten|nicht so viel|nicht viel|kaum)/,'Wovon solltest du nur selten essen?')]}
]},
7:{fb:['Vollkorn','Weißmehl','Ballaststoff','Mehlkörper','Keimling','Schale','Zutatenliste','Nährwerttabelle','100 g','Zucker'],q:[
 {q:'Erkläre, warum Vollkornmehl wertvoller ist als Weißmehl.',s:'Vollkornmehl enthält das ganze Korn, also auch … Darin stecken …',
  k:[g(/ganze\w* korn|ganzes korn|schale|keim|randschicht|alles vom korn|alle teile/,'Welche Teile des Korns stecken im Vollkornmehl, aber nicht im Weißmehl?'),g(/ballast|vitamin|mineral/,'Welche wertvollen Stoffe stecken in Schale und Keimling?')]},
 {q:'Beschreibe, was die Reihenfolge in der Zutatenliste verrät.',s:'Was in der Zutatenliste zuerst steht, …',
  k:[g(/menge|am meisten|meiste|anteil|viel/,'Warum steht eine Zutat ganz vorne? Denk an die Menge.')]},
 {q:'Ein Brot ist dunkelbraun. Beurteile, ob man daran sicher erkennt, dass es ein Vollkornbrot ist.',s:'Man erkennt es nicht sicher an der Farbe, weil … Besser ist es, …',
  k:[g(/nein|nicht|kein|falsch/,'Kann man sich auf die Farbe verlassen?'),g(/zutat|verpackung|lesen|liste|gefaerbt|faerb|malz|sirup|etikett|nachschau|fragen/,'Wo kannst du nachlesen, ob wirklich Vollkorn drin ist?')]}
]},
8:{fb:['Körper','unterschiedlich','Schönheitsideal','bearbeitet','Filter','Hunger','satt','Sättigung','Hilfe','reden','Medien'],q:[
 {q:'Erkläre, warum Bilder in sozialen Medien oft kein guter Vergleich für deinen eigenen Körper sind.',s:'Viele Bilder sind …',
  k:[g(/bearbeit|filter|photoshop|retusch|app|fake|veraendert|licht|pose|unecht|nicht echt|perfekt|ausgesucht|beste/,'Was kann man mit Fotos auf dem Handy alles machen, bevor man sie hochlädt?')]},
 {q:'Nenne zwei Signale, die dir dein Körper beim Essen gibt.',min:2,s:'Mein Körper zeigt mir … und …',
  k:[g(/hunger|hungrig|magen knurr|knurr/,'Was spürst du, bevor du isst?'),g(/satt|saettig|voll/,'Was spürst du, wenn du genug gegessen hast?'),g(/durst/,'Und beim Trinken?')]},
 {q:'Was kann jemand tun, dem Essen oder Aussehen große Sorgen machen?',s:'Er oder sie kann …',
  k:[g(/red|sprech|erzaehl|hilfe|anvertrau|kummer|116|eltern|lehrer|freund|arzt|beratung|vertrau/,'Mit wem könnte man über so etwas sprechen?')]}
]},
9:{fb:['Pausenfrühstück','Vollkorn','Obst','Gemüse','Eiweiß','Wasser','Ballaststoff','satt','Energie','Empfehlung','weil'],q:[
 {q:'Beschreibe, was in ein gesundes Pausenfrühstück gehört.',min:3,s:'In ein gesundes Pausenfrühstück gehören …',
  k:[g(/vollkorn|brot|broetchen|haferflocken|muesli/,'Was macht lange satt und liefert Energie?'),g(/obst|gemuese|apfel|gurke|paprika|karotte|moehre|banane|tomate|birne|trauben/,'Was liefert Vitamine?'),g(/wasser|tee/,'Was trinkst du am besten?'),g(/eiweiss|kaese|quark|joghurt|\bei\b|milch/,'Was liefert Baustoffe für deine Muskeln?')]},
 {q:'Gib eine Empfehlung für ein Pausenfrühstück und begründe sie.',s:'Ich empfehle …, weil …',
  k:[g(/weil|denn|\bda\b|deshalb|darum/,'Begründe deine Empfehlung mit „weil …“.'),g(/satt|energie|vitamin|ballast|eiweiss|konzentr|gesund|wachs|zucker|fit|muede/,'Nutze in deiner Begründung einen Fachbegriff, z. B. Ballaststoffe, Vitamine oder Energie.')]},
 {q:'Erkläre, warum ein Schokoriegel als Pausenfrühstück nicht ideal ist.',min:2,s:'Ein Schokoriegel enthält viel … Deshalb …',
  k:[g(/zucker|suess|fett/,'Was steckt in einem Schokoriegel besonders viel?'),g(/schnell|kurz|nicht lange|bald|wieder hunger|muede|konzentr|kaum vitamin|wenig vitamin|ballast|zaehne|karies|keine vitamin/,'Wie lange hält die Energie aus dem Schokoriegel an? Was fehlt ihm?')]}
]},
10:{fb:['Mund','Speiseröhre','Magen','Dünndarm','Dickdarm','Enddarm','Speichel','Verdauung','Blut','Stärke','Zucker'],q:[
 {q:'Nenne die Stationen der Nahrung durch den Körper in der richtigen Reihenfolge.',min:5,s:'Mund, …',
  k:[g(/mund|zaehne/,'Wo beginnt die Reise?'),g(/speiseroehre/,'Wie heißt der Schlauch zwischen Mund und Magen?'),g(/magen/,'Wo wird die Nahrung mit saurem Saft durchgeknetet?'),g(/duenndarm/,'Wo gelangen die Nährstoff-Bausteine ins Blut?'),g(/dickdarm/,'Wo wird dem Brei Wasser entzogen?'),g(/enddarm|after/,'Wo werden die Reste gesammelt?')]},
 {q:'Beschreibe, was im Dünndarm mit der Nahrung passiert.',s:'Im Dünndarm werden die Nährstoffe … und gelangen …',
  k:[g(/blut/,'Wohin gelangen die Bausteine der Nährstoffe?'),g(/baustein|naehrstoff|zerleg|verdau|klein/,'Was passiert vorher mit den Nährstoffen?')]},
 {q:'Erkläre, warum Brot nach langem Kauen süßlich schmeckt.',min:3,s:'Im Speichel …',
  k:[g(/speichel|spucke/,'Was ist in deinem Mund, das beim Kauen mit dem Brot vermischt wird?'),g(/staerke/,'Welcher Nährstoff steckt im Brot?'),g(/zucker/,'Was schmeckt süß?')]}
]},
11:{fb:['Enzym','Werkzeug','Baustein','Amylase','Pepsin','Lipase','Stärke','Eiweiß','Fett','Speichel','Blut'],q:[
 {q:'Erkläre, was Enzyme bei der Verdauung tun.',s:'Enzyme zerlegen …',
  k:[g(/zerleg|spalt|zerkleiner|abbau|abgebaut|schneid|zertrenn|aufspalt|teilen/,'Was machen Enzyme mit den Nährstoffen?'),g(/baustein|klein|teil|einzel/,'In was werden die Nährstoffe zerlegt?')]},
 {q:'Erkläre mit dem Werkzeug-Vergleich, warum der Körper verschiedene Enzyme braucht.',s:'Jedes Enzym ist wie ein Werkzeug, das …',
  k:[g(/spezial|nur ein|nur fuer|nur stärke|nur staerke|bestimmt|passt|schluessel|eigen|jede\w* .{0,30}(eine|einen|ein) |nicht alles|nicht jede/,'Kann ein Werkzeug jede Arbeit erledigen? Was kann ein Enzym?')]},
 {q:'Deute den Speichel-Versuch: Warum verschwindet die blauviolette Farbe?',s:'Die blauviolette Farbe zeigt … Im Speichel …',
  k:[g(/staerke.{0,70}(abgebaut|zerlegt|weg|verschwund|gespalten|zucker|nicht mehr|aufgeloest)|(abgebaut|zerlegt|gespalten|abbau|zerleg).{0,70}staerke/,'Die blauviolette Farbe zeigt Stärke an. Was ist mit der Stärke passiert?'),g(/speichel|amylase|enzym/,'Wer hat die Arbeit gemacht?')]}
]},
12:{fb:['Oberfläche','Würfel','Falten','Zotten','Dünndarm','Blut','Modell','Wirklichkeit','vergrößert'],q:[
 {q:'Erkläre, was mit der Oberfläche passiert, wenn man einen Würfel in kleinere Würfel zerteilt.',s:'Wenn man den Würfel zerteilt, wird die Oberfläche …',
  k:[g(/oberflaeche|flaeche/,'Um welche Größe geht es? Nutze den Fachbegriff.'),g(/groesser|mehr|vergroesser|verdoppel|steigt|nimmt zu|waechst/,'Wird die Oberfläche größer oder kleiner? Schau in deine Tabelle.')],
  bad:[{r:/oberflaeche\w* (wird|ist) (kleiner|weniger)/,tip:'Schau noch einmal in deine Tabelle: 96 cm² → 192 cm² → 384 cm². Was passiert mit der Oberfläche?'}]},
 {q:'Erkläre, warum die Dünndarmwand Falten und Zotten hat.',s:'Durch die Falten und Zotten wird die Oberfläche … So können …',
  k:[g(/oberflaeche|flaeche|groesser|vergroesser|mehr platz/,'Was bewirken Falten und Zotten? Denk an deine Würfel.'),g(/blut|aufnehm|aufgenommen|baustein|naehrstoff|schnell|gleichzeitig/,'Was gelangt durch die Dünndarmwand und wohin?')]},
 {q:'Nenne eine Grenze des Papiermodells: Was zeigt es nicht so wie in Wirklichkeit?',s:'Das Modell zeigt nicht …',
  k:[g(/zotte|blutgefaess|ader|blut|lebendig|beweg|groesse|material|papier|echt|nass|feucht|zelle|laenge/,'Vergleiche das Modell mit dem echten Dünndarm: Was fehlt, was ist anders?')]}
]},
13:{fb:['Nährstoff','Kohlenhydrat','Fett','Eiweiß','Nachweis','Energie','Ernährungsdreieck','Vollkorn','Enzym','Dünndarm','Oberfläche','Blut','Verdauung'],q:[
 {q:'Nenne die drei Nährstoffe und je ein Lebensmittel, in dem viel davon steckt.',s:'Kohlenhydrate stecken zum Beispiel in …',
  k:[g(KH,'Welcher Nährstoff steckt in Brot und Nudeln?'),g(FE,'Welcher Nährstoff steckt in Butter?'),g(EI,'Welcher Nährstoff steckt in Quark und Fisch?')]},
 {q:'Erkläre in eigenen Worten, wie man sich gesund ernährt.',min:2,s:'Man sollte …',
  k:[g(/abwechslung|bunt|vielfaelt|verschieden/,'Sollte man immer dasselbe essen?'),g(/obst|gemuese/,'Was gehört zu jeder Mahlzeit?'),g(/vollkorn/,'Welches Brot ist am wertvollsten?'),g(/wasser|trink/,'Was solltest du vor allem trinken?'),g(/(wenig|selten|nicht so viel|nicht viel|kaum).{0,30}(suess|zucker|fett|snack)|(suess|zucker|fett|snack).{0,30}(wenig|selten|nicht so viel|nicht viel|kaum)/,'Wovon solltest du nur selten essen?')]},
 {q:'Beschreibe, wie aus deinem Pausenbrot Energie für deine Muskeln wird.',min:3,s:'Zuerst zerkleinern die Zähne … Dann …',
  k:[g(/zerkleiner|kau|zaehne|mund/,'Was passiert zuerst im Mund?'),g(/enzym|zerleg|verdau|baustein/,'Was passiert mit den Nährstoffen im Magen und Darm?'),g(/duenndarm|darm/,'Wo gelangen die Bausteine durch die Wand?'),g(/blut/,'Womit werden die Bausteine zu den Muskeln transportiert?')]}
]}
};
MP.BAUM=BAUM; MP._chk=(q,t)=>check(q,t);

/* =================== PROFIL (Vorname + Gruppe) =================== */
const IKEY='mp3-ich';
const ich=()=>store.get(IKEY,{});
const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
function setIch(name,klasse){ const old=ich(); const same=old.name&&nz(old.name)===nz(name)&&old.klasse===klasse;
  const v={name:name.trim().slice(0,24), klasse, id:same?old.id:rid(), t:Date.now()}; store.set(IKEY,v); return v; }

/* =================== BAUM-ZUSTAND =================== */
const bkey=n=>'mp3-baum'+n;
function bstate(n){ const me=ich(); let s=store.get(bkey(n),null); if(!s||s.id!==me.id) s={id:me.id,a:{},r:{}}; return s; }
const bsave=(n,s)=>{ store.set(bkey(n),s); onChange(n); };

/* Punkte aus den Aufgaben der Stunde (nur geprüfte Ergebnisse zählen, damit der Baum keine Lösungen verrät) */
function heftG(c,n,id){ return MP.heftGaps(n,id) || [...JSON.stringify(c.sections).matchAll(/\{\{([^}]+)\}\}/g)].map(m=>m[1]); }
function aufgaben(n){
  const def=MP.lessons[n-1], st=MP.state(n); const parts=[]; let bonus=0;
  def.steps.forEach((s,i)=>s.blocks.forEach((b,k)=>{ const [type,c]=b; if(!c||typeof c!=='object'||Array.isArray(c)) return;
    const id=c.key||`b${i}_${k}`, d=st.b[id]||{}; let r=null;
    try{ switch(type){
      case 'quiz': r=[c.qs.filter((q,j)=>d.a&&d.a[j]===q.a).length, c.qs.length]; break;
      case 'tf': r=[c.items.filter((it,j)=>d.a&&d.a[j]===(it[1]?0:1)).length, c.items.length]; break;
      case 'choice': if(c.a!==undefined) r=[d.a===c.a?1:0,1]; break;
      case 'sort': r=[d.chk?c.items.filter((it,j)=>d.p&&d.p[j]===it.c).length:0, c.items.length]; break;
      case 'match': r=[d.chk?c.pairs.filter((_,j)=>d.p&&d.p[j]===j).length:0, c.pairs.length]; break;
      case 'order': r=[d.chk&&d.s&&d.s.length===c.items.length&&d.s.every((v,j)=>v===j)?1:0,1]; break;
      case 'memory': r=[d.found&&d.found.length===c.pairs.length?1:0,1]; break;
      case 'wissen': r=[Object.keys(d.seen||{}).length, c.items.length]; break;
      case 'lab': if(c.targets&&c.targets.length){ const res=d.res||{}; r=[c.targets.filter((t,j)=>res[j]&&res[j].deut!==undefined&&res[j].deut===(res[j].pos?0:1)).length, c.targets.length]; } break;
      case 'textchk': if(c.sprint){ if(d.ok) bonus+=0.1; } else r=[d.ok?1:0,1]; break;
      case 'heft': { const G=heftG(c,n,id); if(G.length) r=[d.chk?G.filter((w,j)=>d.g&&d.g[j]===w).length:0, G.length]; } break;
    } }catch(e){}
    if(r&&r[1]>0 && step0(s)) parts.push(r[0]/r[1]); }));
  return Math.min(1,(parts.length?parts.reduce((a,b)=>a+b,0)/parts.length:0)+bonus);
}
const step0=s=>!s.baum; // Baum-Schritt selbst nicht mitzählen

function summary(n){
  const B=BAUM[n]; if(!B) return null;
  const s=bstate(n), st=MP.state(n), nq=B.q.length;
  const ok=B.q.filter((q,i)=>s.a[i]&&s.a[i].ok).length, refl=!!(s.r&&s.r.ok);
  const started=(st.step||0)>0 || Object.keys(st.b||{}).length>0;
  const auf=aufgaben(n);
  let gr=(started?0.08:0)+0.47*auf+0.3*(ok/nq)+(refl?0.15:0);
  if(refl&&ok===nq) gr=1;
  const stuckI=B.q.findIndex((q,i)=>s.a[i]&&!s.a[i].ok&&(s.a[i].tries||0)>=3);
  return {g:Math.min(1,gr), auf, ok, nq, refl, done:refl&&ok===nq, stuck:stuckI+1, bl:B.q.map((q,i)=>!!(s.a[i]&&s.a[i].ok))};
}
MP.baumSummary=summary;

/* =================== DER BAUM (SVG) =================== */
function prng(seed){ let x=(seed>>>0)||7; return ()=>{ x^=x<<13; x>>>=0; x^=x>>17; x^=x<<5; x>>>=0; return x/4294967296; }; }
function treeSVG(o){
  const gr=Math.max(0,Math.min(1,o.g||0)), R=prng(MP.hash(String(o.seed||'baum'))), W=200, H=230, GY=212;
  let s=`<ellipse cx="100" cy="${GY+4}" rx="78" ry="12" fill="#8C6A43"/><ellipse cx="100" cy="${GY}" rx="74" ry="9" fill="#7FBF5A"/>`;
  if(gr<0.06){ return svgWrap(s+`<ellipse cx="100" cy="${GY+3}" rx="9" ry="6" fill="#6B4A2B"/><path d="M96 ${GY+2} q4 -5 8 0" stroke="#C9A36B" stroke-width="1.5" fill="none"/>`,W,H,o); }
  if(gr<0.14){ const h=14+gr*120;
    s+=`<path d="M100 ${GY} C100 ${GY-h*0.5} 101 ${GY-h*0.8} 100 ${GY-h}" stroke="#4E9A3A" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M100 ${GY-h} q-14 -8 -20 2 q12 6 20 -2z" fill="#6CC25A"/><path d="M100 ${GY-h} q14 -10 21 0 q-12 7 -21 0z" fill="#5BAE4B"/>`;
    return svgWrap(s,W,H,o); }
  const h=40+gr*112, tw=5+gr*11, top=GY-h;
  s+=`<path d="M${100-tw} ${GY} Q${100-tw*0.55} ${GY-h*0.5} ${100-tw*0.35} ${top} L${100+tw*0.35} ${top} Q${100+tw*0.55} ${GY-h*0.5} ${100+tw} ${GY} Z" fill="#8B5A2B"/>`;
  if(gr>0.3){ const by=GY-h*0.62; s+=`<path d="M100 ${by} Q${78} ${by-14} ${66-gr*10} ${by-28-gr*10}" stroke="#8B5A2B" stroke-width="${2+gr*5}" fill="none" stroke-linecap="round"/><path d="M100 ${by+6} Q${122} ${by-10} ${136+gr*10} ${by-24-gr*10}" stroke="#8B5A2B" stroke-width="${2+gr*5}" fill="none" stroke-linecap="round"/>`; }
  const Rc=16+gr*56, cy=top-Rc*0.25, greens=['#5BAE4B','#4C9A3F','#6CC25A','#57A84A'], spots=[];
  const nC=5+Math.round(gr*5);
  let crown=`<circle cx="100" cy="${cy}" r="${Rc*0.8}" fill="${greens[1]}"/>`;
  for(let i=0;i<nC;i++){ const a=(i/nC)*Math.PI*2+R()*0.5, d=Rc*(0.45+R()*0.25), x=100+Math.cos(a)*d*1.15, y=cy+Math.sin(a)*d*0.85, r=Rc*(0.42+R()*0.18);
    crown+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${greens[i%4]}"/>`; spots.push([x,y,r]); }
  crown+=`<circle cx="${100-Rc*0.25}" cy="${cy-Rc*0.3}" r="${Rc*0.35}" fill="#7CCF66" opacity=".55"/>`;
  s+=crown;
  const pick=()=>{ const sp=spots[Math.floor(R()*spots.length)]; const a=R()*Math.PI*2, d=R()*sp[2]*0.7; return [sp[0]+Math.cos(a)*d, sp[1]+Math.sin(a)*d]; };
  (o.bl||[]).forEach((on,qi)=>{ for(let k=0;k<4;k++){ const [x,y]=pick(); if(!on||o.done) continue; s+=blossom(x,y,3+gr*2); } });
  if(o.done){ for(let k=0;k<8;k++){ const [x,y]=pick(); s+=apple(x,y,4+gr*3); } }
  return svgWrap(s,W,H,o);
}
function blossom(x,y,r){ let p=''; for(let i=0;i<5;i++){ const a=i*Math.PI*2/5; p+=`<circle cx="${(x+Math.cos(a)*r*0.7).toFixed(1)}" cy="${(y+Math.sin(a)*r*0.7).toFixed(1)}" r="${(r*0.55).toFixed(1)}" fill="#FFD3E2"/>`; } return p+`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*0.35).toFixed(1)}" fill="#F7B733"/>`; }
function apple(x,y,r){ return `<path d="M${x} ${y-r} q1 -${r*0.7} ${r*0.6} -${r*0.9}" stroke="#5a3a1a" stroke-width="1.4" fill="none"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#E03A2F"/><circle cx="${(x-r*0.35).toFixed(1)}" cy="${(y-r*0.35).toFixed(1)}" r="${(r*0.28).toFixed(1)}" fill="#fff" opacity=".55"/>`; }
function svgWrap(inner,W,H,o){ return `<svg class="tree-svg" viewBox="0 -45 ${W} ${H+45}" role="img" aria-label="${o.label?esc(o.label):'Baum'}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`; }
MP.treeSVG=treeSVG;

/* =================== PRÜFEN =================== */
/* Flexible Prüfung: Reihenfolge und Satzbau egal, Wortformen und kleine Tippfehler werden erkannt */
function lev(a,b){ const m=a.length,n=b.length; let p=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; }
function alts(re){ if(!re._alts) re._alts=re.source.split('|').map(a=>a.replace(/\\w\*|\\b|[()^$?]/g,'')).filter(a=>/^[a-z]{5,}$/.test(a)); return re._alts; }
function hasGroup(re,t,tokens){ if(re.test(t)) return true;
  for(const a of alts(re)){ const tol=a.length>=9?2:1;
    for(const w of tokens){ if(w.length<a.length-1) continue;
      for(const L of [a.length-1,a.length,a.length+1]){ if(L<=w.length && lev(w.slice(0,L),a)<=tol) return true; } } }
  return false; }
const toks=t=>t.split(/[^a-z0-9]+/).filter(Boolean);
function check(q,txt){
  const t=nz(txt), tk=toks(t), words=tk.length, minW=q.minW||5;
  if(words<minW) return {ok:false,msgs:[q.frei?`Schreib noch etwas mehr – mindestens ${minW} Wörter.`:`Schreib einen ganzen Satz – mindestens ${minW} Wörter.`]};
  for(const b of q.bad||[]) if(b.r.test(t) && !(b.u&&b.u.test(t))) return {ok:false,msgs:[b.tip],bad:true};
  const ks=q.k||[]; const miss=ks.filter(x=>!hasGroup(x.r,t,tk)), need=q.min??ks.length, hit=ks.length-miss.length;
  if(hit>=need) return {ok:true};
  return {ok:false,hit,msgs:miss.slice(0,Math.max(1,Math.min(2,need-hit))).map(x=>x.tip)};
}
function checkRefl(n,txt){
  const t=nz(txt), words=t.split(' ').filter(w=>/[a-z0-9]/.test(w)).length;
  const fb=BAUM[n].fb, tk=toks(t), found=fb.filter(f=>{ const x=nz(f).replace(/e$/,''); return t.includes(x)||(x.length>=5&&hasGroup(new RegExp(x),t,tk)); });
  if(words<10) return {ok:false,msgs:['Schreib mindestens zwei Sätze (10 Wörter oder mehr). Was weißt du jetzt, was du vorher nicht wusstest?']};
  if(found.length<2) return {ok:false,msgs:[`Nutze mindestens zwei Fachbegriffe aus der Stunde, zum Beispiel: ${fb.filter(f=>!found.includes(f)).slice(0,4).join(', ')}.`]};
  return {ok:true,found};
}

/* =================== BAUM-SCHRITT IN JEDER STUNDE =================== */
function stageText(S){ if(S.done) return '🍎 Dein Baum trägt Äpfel – Stunde abgeschlossen!';
  if(S.g<0.06) return '🌰 Noch ein Samen. Löse die Aufgaben der Stunde!';
  if(S.g<0.14) return '🌱 Dein Baum keimt!';
  if(S.ok<S.nq) return `🌳 Dein Baum wächst. Beantworte die Baumfragen, dann blüht er (${S.ok} von ${S.nq}).`;
  return '🌸 Dein Baum blüht! Schreib zum Schluss auf, was du gelernt hast – dann trägt er Früchte.'; }
const baumBlock={
  html:ctx=>{ const n=ctx.n, B=BAUM[n], s=bstate(n), S=summary(n), me=ich();
    const qcard=(q,i)=>{ const a=s.a[i]||{}; return `<div class="card bq ${a.ok?'ok':''}" data-bq="${i}"><span class="tag">Baumfrage ${i+1}</span><p class="qq">${esc(q.q)}</p>
      <textarea class="ta" ${a.ok?'readonly':''} placeholder="Schreib deine Antwort in ganzen Sätzen.">${esc(a.v||'')}</textarea>
      ${a.ok?'<div class="feedback ok">✓ Richtig! Dein Baum bekommt Blüten. 🌸</div>':`<div class="row"><button class="btn" data-bchk="${i}">🌱 Antwort prüfen</button>${a.tries?`<span class="note">Versuch ${a.tries}</span>`:''}</div>`}
      <div class="bfb">${!a.ok&&a.fb?fbHTML(a.fb,a.tries,q):''}</div></div>`; };
    const all=S.ok===S.nq, r=s.r||{};
    return `<div class="baum-top"><div class="baum-big">${treeSVG({g:S.g,bl:S.bl,done:S.done,seed:me.id+'-'+n,label:'Dein Baum'})}</div>
      <div><h3>${me.name?esc(me.name)+'s':'Dein'} Baum für Stunde ${n}</h3><p class="lead" style="margin:.2em 0 .6em">${stageText(S)}</p>
      <div class="baum-meter"><span style="width:${Math.round(S.g*100)}%"></span></div>
      <ul class="baum-how"><li>🌳 <b>Aufgaben der Stunde</b> richtig lösen, auch die Schreibaufgaben → Stamm und Krone wachsen (${Math.round(S.auf*100)} %)</li><li>🌸 <b>Baumfragen</b> richtig beantworten → Blüten (${S.ok}/${S.nq})</li><li>🍎 <b>Was habe ich gelernt?</b> aufschreiben → Äpfel</li></ul></div></div>
      <div class="card auftrag"><span class="tag">Arbeitsauftrag</span><p>Beantworte die Baumfragen in ganzen Sätzen. Ist deine Antwort noch unvollständig, bekommst du einen Tipp. Überdenke sie und verbessere sie.</p></div>
      ${B.q.map(qcard).join('')}
      <div class="card bq refl ${r.ok?'ok':''} ${all?'':'locked'}" data-refl><span class="tag">🍎 Zum Schluss</span><p class="qq">Was habe ich heute gelernt? Schreib es mit eigenen Worten und nutze mindestens zwei Fachbegriffe.</p>
      ${all?`<textarea class="ta" ${r.ok?'readonly':''} style="min-height:120px" placeholder="Heute habe ich gelernt, dass …">${esc(r.v||'')}</textarea>
      ${r.ok?`<div class="feedback ok">🍎 Super! Dein Baum ist fertig und trägt Äpfel. Du hast diese Fachbegriffe benutzt: ${esc((r.found||[]).join(', '))}.</div>`:`<div class="row"><button class="btn" data-rchk>🍎 Fertig – Baum abschließen</button></div><div class="bfb">${r.fb?fbHTML(r.fb,r.tries):''}</div>`}`
      :'<p class="note">🔒 Wird frei, sobald alle Baumfragen richtig beantwortet sind.</p>'}</div>
      <div class="sprint"><h3>🏃 Schon fertig?</h3><p>Erkläre deiner Nachbarin oder deinem Nachbarn eine Baumfrage, ohne deine Antwort vorzulesen. Oder: Schreib selbst eine neue Baumfrage zur Stunde auf und lass sie beantworten.</p></div>`; },
  mount:(el,ctx)=>{ const n=ctx.n, re=()=>{ el.innerHTML=baumBlock.html(ctx); };
    el.addEventListener('input',e=>{ const ta=e.target.closest('textarea'); if(!ta) return; const s=bstate(n);
      const q=ta.closest('[data-bq]'); if(q){ const i=+q.dataset.bq; s.a[i]=Object.assign(s.a[i]||{}, {v:ta.value}); store.set(bkey(n),s); }
      else if(ta.closest('[data-refl]')){ s.r=Object.assign(s.r||{}, {v:ta.value}); store.set(bkey(n),s); } });
    el.addEventListener('click',e=>{ const s=bstate(n);
      const b=e.target.closest('[data-bchk]'); if(b){ const i=+b.dataset.bchk, q=BAUM[n].q[i], a=s.a[i]=s.a[i]||{}; a.v=el.querySelector(`[data-bq="${i}"] textarea`).value;
        const r=check(q,a.v); a.tries=(a.tries||0)+1; a.ok=r.ok; a.fb=r.ok?null:r; bsave(n,s); if(r.ok) MP.confetti(); re(); return; }
      if(e.target.closest('[data-rchk]')){ const r0=s.r=s.r||{}; r0.v=el.querySelector('[data-refl] textarea').value; const r=checkRefl(n,r0.v); r0.tries=(r0.tries||0)+1; r0.ok=r.ok; r0.found=r.found; r0.fb=r.ok?null:r; bsave(n,s); if(r.ok) MP.confetti(); re(); } });
  }
};
function fbHTML(r,tries,q){ return `<div class="feedback no"><b>${r.hit?'Du bist auf einem guten Weg, aber deine Antwort ist noch unvollständig.':'Überdenke deine Antwort noch einmal.'}</b><ul>${r.msgs.map(m=>`<li>${esc(m)}</li>`).join('')}</ul></div>
  ${q&&q.s&&tries>=2?`<div class="hilfe-inline">✏️ <b>Formulierungshilfe:</b> ${esc(q.s)}</div>`:''}${tries>=3?'<p class="note">💡 Tipp: Schau noch einmal in die Wissensbausteine und auf deine Heftseite dieser Stunde.</p>':''}`; }
/* =================== SCHREIBAUFGABEN IN DEN STUNDEN =================== */
const FREI={frei:true,minW:6,k:[]};
const CHECKS={
 2:{nachweis:{s:'Mit einem Nachweis kann man zeigen, ob in einem Lebensmittel … enthalten ist.',k:[g(/zeig|sichtbar|erkenn|herausfind|feststell|beweis|test|pruef|sehen|sieht/,'Was kann man mit einem Nachweis herausfinden oder sichtbar machen?'),g(/stoff|staerke|fett|zucker|eiweiss|naehrstoff|drin|enthalt|steckt/,'Wonach sucht man mit einem Nachweis? Nenne einen Stoff als Beispiel.')]},
   sprint:{s:'Man spült die Reibschale, damit … Den Versuch mit Wasser macht man, um …',min:2,k:[g(/rest|verfaelsch|vermisch|falsch|vorherig|sauber|dreck|reste|misch/,'Was könnte passieren, wenn noch etwas von der letzten Probe in der Schale ist?'),g(/vergleich|ohne fett|kontroll|wie es ohne|unterschied/,'Wozu ist das Ergebnis mit Wasser nützlich?')]}},
 3:{sprint:{s:'Zuerst … dann tauche ich … Zum Schluss …',min:2,k:[g(/teststreifen|streifen|testfeld/,'Womit weist du Eiweiß nach?'),g(/zerreib|wasser|aufloes|zerklein|misch|reibschale/,'Käse ist fest. Was musst du vorher mit ihm machen?'),g(/farbe|faerb|vergleich|warten|gruen/,'Woran erkennst du das Ergebnis?')]}},
 4:{plan:{s:'Zuerst testen wir mit …, dann …',min:3,k:[g(/zuerst|erst|dann|danach|anschliessend|zum schluss|als naechstes|am ende|\d/,'Schreib die Reihenfolge auf: zuerst, dann, danach …'),g(/staerke|iod|jod/,'Wie findet ihr Stärke?'),g(/fett|fleck/,'Wie findet ihr Fett?'),g(/zucker|benedi/,'Wie findet ihr Zucker?'),g(/eiweiss|protein|streifen/,'Wie findet ihr Eiweiß?')]},
   bericht:{s:'Lieber Hausmeister, Probe … ist …, weil …',minW:12,k:[g(/honig|oel|milch|staerke/,'Nenne, welches Lebensmittel in einer Probe war.'),g(/zucker|fett|eiweiss|staerke|fleck|orange|blau|violett|streifen|benedi|iod|jod/,'Nenne den Nachweis oder das Ergebnis, an dem ihr es erkannt habt.'),g(/weil|denn|\bda\b|deshalb|darum|erkannt|zeigt|nachgewiesen|positiv|gefaerbt|daran/,'Begründe: Woran habt ihr es erkannt? Nutze „weil …“.')]},
   sprint:{s:'In dem Becher könnte … sein, weil …',min:2,k:[g(/zucker/,'Was zeigt das orange-rote Benedict-Reagenz an?'),g(/fett/,'Was zeigt der Fleck an?'),g(/kakao|pudding|schoko|milch|sahne|eis|kuchen|keks|nutella|joghurt|nuss|creme/,'Welches Lebensmittel enthält beides? Nenne ein Beispiel.')]}},
 1:{sprint:{s:'Ohne Essen hält man länger durch, weil … Ohne Trinken …',min:2,k:[g(/fett|vorrat|speicher|polster|reserve/,'Was hat der Körper als Energievorrat?'),g(/wasser.{0,60}(verlier|schwitz|vorrat|speicher|atm|urin|pipi|brauch)|(verlier|schwitz|atm|urin|pipi).{0,60}wasser|wasservorrat|kein\w* vorrat|nicht speicher|verdunst|schwitz/,'Was passiert jeden Tag mit dem Wasser in deinem Körper?')]}},
 5:{pulsdeut:{s:'Beim Hampelmann arbeiten meine Muskeln … Deshalb …',k:[g(/muskel|beweg|anstreng|sport|hampel|bein|arm|spring/,'Welcher Teil deines Körpers arbeitet beim Hampelmann?'),g(/energie|sauerstoff|naehrstoff|blut|zucker|luft/,'Was brauchen die Muskeln dann mehr? Was bringt das Blut zu ihnen?')]},
   sprint:{s:'Das Kind, das Rad fährt, hat einen größeren …',min:2,k:[g(/leistungsumsatz|beweg|sport|rad|fussball|aktiv|anstreng/,'Was macht das erste Kind anders als das zweite?'),g(/energie|gesamtumsatz|verbrauch|verbrenn|kalorie|mehr essen/,'Was braucht das aktive Kind deshalb mehr?')]}},
 6:{sprint:{s:'Getränke stehen ganz unten, weil …',min:2,k:[g(/wasser|fluessigkeit|trink|getraenk/,'Um welchen Stoff geht es bei den Getränken?'),g(/verlier|jeden tag|viel|braucht|lebenswichtig|ueberleb|grundlage|schwitz|wichtig|tage/,'Warum braucht man davon am meisten?')]}},
 7:{sprint:{minW:3,s:'Das Lebensmittel … hat … g Zucker. Das sind etwa … Würfel.',min:2,k:[g(/\d/,'Schreib die Zahl auf: Gramm Zucker geteilt durch 3.'),g(/wuerfel|zucker|gramm|\bg\b/,'Schreib dazu, ob es Gramm oder Würfel sind.')]}},
 8:{gedanke:FREI,eigen:FREI,sprint:{frei:true,minW:8,k:[g(/gut|schoen|toll|mag|wichtig|bearbeit|filter|red|hilfe|freund|so wie du bist|anders|super|stark|lieb/,'Schreib etwas Aufmunterndes: Was magst du an deiner Freundin oder deinem Freund?')]}},
 9:{feedback:FREI},
 10:{sprint:{s:'Beim Kauen wird die Nahrung … Dadurch …',min:2,k:[g(/oberflaeche|kleiner|zerklein|stueck|zerkau|klein/,'Was passiert beim Kauen mit der Größe der Stücke und ihrer Oberfläche?'),g(/speichel|verdau|enzym|spucke|schlucken/,'Was kann dann besser an die Nahrung herankommen?')]}},
 11:{sprint:{s:'Pepsin ist ein Werkzeug für …, deshalb …',min:2,k:[g(/eiweiss|protein/,'Wofür ist Pepsin zuständig?'),g(/spezial|nur|passt nicht|bestimmt|werkzeug|amylase|nicht fuer/,'Kann ein Werkzeug jede Arbeit machen? Welches Enzym bräuchte man für Stärke?')]}},
 12:{beschr:{s:'Mit Falten wird die Oberfläche …, mit Zotten …',k:[g(/falte|zotte/,'Nenne die Falten oder die Zotten.'),g(/groesser|mehr|vergroesser|zunimmt|nimmt zu|waechst|riesig|enorm|verdoppel/,'Wird die Oberfläche größer oder kleiner?')]},
   sprint:{minW:8,s:'Mein Modell: … Es zeigt die Zotten, weil …',k:[g(/oberflaeche|flaeche|groesser|mehr|aufnehm|saug/,'Erkläre, warum dein Modell eine größere Oberfläche hat.')]}}
};
MP.lessons.forEach(l=>{ const C=CHECKS[l.n]; if(!C) return; let si=0;
  l.steps.forEach(st=>st.blocks.forEach(b=>{ const [type,c]=b;
    if(type==='text'&&c.key&&C[c.key]){ b[0]='textchk'; b[1]=Object.assign({},c,{chk:C[c.key]}); }
    else if(type==='sprint'&&!c.noText){ const q=si===0?C.sprint:null; si++; if(q){ b[0]='textchk'; b[1]=Object.assign({},c,{sprint:true,chk:q}); } } })); });
MP.block('textchk',{
  html:(c,ctx)=>{ const d=ctx.data(), q=c.chk;
    const inner=`${!c.sprint&&c.label?`<h3>${c.label}</h3>`:''}${c.sprint?`<h3>🏃 Schon fertig?</h3><p>${c.text}</p>${c.extra||''}`:''}
      <textarea class="ta" ${d.ok?'readonly':''} style="min-height:${c.h||100}px" placeholder="${esc(c.ph||'')}">${esc(d.v||'')}</textarea>
      ${d.ok?`<div class="feedback ok">✓ ${q.frei?'Danke, gut aufgeschrieben!':'Gut erklärt!'} Dein Baum wächst. 🌳 <button class="btn alt sm" data-tedit>Ändern</button></div>`
        :`<div class="row"><button class="btn" data-tchk>🌱 Antwort prüfen</button>${d.tries?`<span class="note">Versuch ${d.tries}</span>`:''}</div><div class="bfb">${d.fb?fbHTML(d.fb,d.tries,q):''}</div>`}
      ${c.sprint&&c.loes&&(d.ok||(d.tries||0)>=3)?`<details class="loes"><summary>Lösungsvorschlag zeigen</summary><p>${c.loes}</p></details>`:''}`;
    return c.sprint?`<div class="sprint">${inner}</div>`:`<div class="tchk">${inner}</div>`; },
  mount:(el,c,ctx)=>{ const re=()=>{ MP.rerender(el,'textchk',c,ctx); };
    el.addEventListener('input',e=>{ const t=e.target.closest('textarea'); if(!t) return; ctx.data().v=t.value; ctx.save(); });
    el.addEventListener('click',e=>{ const d=ctx.data();
      if(e.target.closest('[data-tchk]')){ d.v=el.querySelector('textarea').value; const r=check(c.chk,d.v); d.tries=(d.tries||0)+1; d.ok=r.ok; d.fb=r.ok?null:r; ctx.save(); if(r.ok) MP.confetti(); re(); }
      if(e.target.closest('[data-tedit]')){ d.ok=false; d.fb=null; ctx.save(); re(); } }); }
});
MP.lessons.forEach(l=>{ if(BAUM[l.n]) l.steps.push({label:'🌳 Mein Baum', baum:true, title:'Lass deinen Baum wachsen!', blocks:[['custom',{key:'baum',html:baumBlock.html,mount:baumBlock.mount}]]}); });

/* =================== Name-Abfrage, Mini-Baum, Sync =================== */
function askName(n,confirmOnly){
  if(MP.isTeacher()) return; const me=ich(), ov=$('#overlay'); ov.hidden=false;
  const ks=cfg.KLASSEN||[];
  ov.innerHTML=confirmOnly?`<div class="ov-card name-card"><div style="font-size:52px">🌱</div><h2>Bist du ${esc(me.name)}?</h2><p>Für deinen Baum an der Tafel.</p>
    <div class="row center"><button class="btn big" id="ich-ja">Ja, das bin ich</button><button class="btn alt" id="ich-nein">Nein, ich bin jemand anderes</button></div></div>`
  :`<div class="ov-card name-card"><div style="font-size:52px">🌱</div><h2>Pflanze deinen Baum!</h2><p>In jeder Stunde wächst ein Apfelbaum für dich – je besser du die Aufgaben verstehst, desto größer wird er. Deine Lehrerin sieht die Bäume an der Tafel.</p>
    <label class="lbl">Dein Vorname<input id="ich-name" class="inp" maxlength="24" autocomplete="off" value="${esc(me.name||'')}" placeholder="nur der Vorname"></label>
    <p class="note">Gibt es den Vornamen zweimal in der Klasse? Dann hänge den ersten Buchstaben deines Nachnamens an, z. B. „Lea M.“</p>
    ${ks.length>1?`<div class="lbl">Deine Gruppe</div><div class="row center klassen">${ks.map(k=>`<button class="choice ${me.klasse===k?'sel':''}" data-kl="${esc(k)}">${esc(k)}</button>`).join('')}</div>`:''}
    <p id="ich-out" class="code-out"></p><div class="row center"><button class="btn big" id="ich-ok">Los geht's 🌱</button></div></div>`;
  let kl=me.klasse||(ks.length===1?ks[0]:'');
  ov.onclick=e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.id==='ich-ja'){ const v=ich(); v.t=Date.now(); store.set(IKEY,v); close(); }
    else if(b.id==='ich-nein'){ store.set(IKEY,{klasse:me.klasse}); askName(n,false); }
    else if(b.dataset.kl){ kl=b.dataset.kl; ov.querySelectorAll('[data-kl]').forEach(x=>x.classList.toggle('sel',x===b)); }
    else if(b.id==='ich-ok'){ const nm=$('#ich-name').value.trim(); if(nm.length<2){ $('#ich-out').textContent='Bitte gib deinen Vornamen ein.'; return; }
      if(ks.length>1&&!kl){ $('#ich-out').textContent='Bitte wähle deine Gruppe.'; return; } setIch(nm,kl); close(); }
  };
  function close(){ ov.hidden=true; ov.innerHTML=''; ov.onclick=null; MP.show(n?'stunde-'+n:'start'); }
  const i=$('#ich-name'); if(i){ i.focus(); i.onkeydown=e=>{ if(e.key==='Enter') $('#ich-ok').click(); }; }
}
MP.askName=askName;

let curN=0;
MP.afterShow=(tab,n)=>{ curN=n||0; renderFab();
  if(n && !MP.isTeacher()){ const me=ich(); if(!me.name) askName(n,false); else if(Date.now()-(me.t||0)>3*3600e3) askName(n,true); else push(n); }
  if(tab==='start') renderStartBadge(); };
MP.afterStep=()=>renderFab();
MP.onSave=n=>onChange(n);
MP.onResetAll=()=>{ MP.lessons.forEach(l=>store.del(bkey(l.n))); };
function onChange(n){ if(n===curN) renderFab(); push(n); }

function renderFab(){
  let f=$('#baum-fab'); if(!curN||!BAUM[curN]){ if(f) f.remove(); return; }
  const S=summary(curN), me=ich(); if(!f){ f=document.createElement('button'); f.id='baum-fab'; f.className='baum-fab'; document.body.appendChild(f);
    f.onclick=()=>{ const def=MP.lessons[curN-1]; MP.goStep(def.steps.length-1); }; }
  f.title='Zu meinem Baum'; f.innerHTML=`${treeSVG({g:S.g,bl:S.bl,done:S.done,seed:me.id+'-'+curN,label:'Mein Baum'})}<span>${S.done?'🍎 fertig':Math.round(S.g*100)+' %'}${SY.state==='err'?' ⚠️':''}</span>`;
}
function renderStartBadge(){
  if(MP.isTeacher()) return; const me=ich(), hero=$('.hero > div'); if(!hero||!me.name||$('.ich-badge')) return;
  hero.insertAdjacentHTML('beforeend',`<p class="ich-badge">🌱 Angemeldet als <b>${esc(me.name)}</b>${me.klasse?' · '+esc(me.klasse):''} <button class="btn alt sm" id="ich-edit">ändern</button></p>`);
  $('#ich-edit').onclick=()=>askName(0,false);
}

/* ---------- Übertragung an die Tafel (Supabase, nur Vorname + Baumstufe) ---------- */
const SY={timers:{},state:''};
const on=()=>!!(cfg.TAFEL_URL&&cfg.TAFEL_KEY);
const base=()=>cfg.TAFEL_URL.replace(/\/+$/,'')+'/rest/v1/baeume';
function hdrs(x){ const h=Object.assign({apikey:cfg.TAFEL_KEY},x||{}); if(/^eyJ/.test(cfg.TAFEL_KEY)) h.Authorization='Bearer '+cfg.TAFEL_KEY; return h; }
function push(n){ if(!on()||MP.isTeacher()||!BAUM[n]) return; const me=ich(); if(!me.name||!me.id) return;
  clearTimeout(SY.timers[n]); SY.timers[n]=setTimeout(()=>send(n),1200); }
function send(n){ const me=ich(), S=summary(n);
  const row={id:me.id+'-'+n, klasse:me.klasse||'', stunde:n, name:me.name, wachstum:+S.g.toFixed(3), aufgaben:+S.auf.toFixed(2), fragen:S.ok, fragen_max:S.nq, fertig:S.done, haengt:S.stuck, aktualisiert:new Date().toISOString()};
  fetch(base(),{method:'POST',headers:hdrs({'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'}),body:JSON.stringify(row)})
   .then(r=>{ SY.state=r.ok?'ok':'err'; if(n===curN) renderFab(); }).catch(()=>{ SY.state='err'; if(n===curN) renderFab(); }); }

/* =================== BAUM-TAFEL (Lehrkraft) =================== */
MP.tafelPanel=()=>`<h3>🌳 Baum-Tafel</h3><p>Zeigt für eine Lerngruppe und eine Stunde alle Bäume live – zum Beispiel am Beamer. Es werden nur Vorname und Baumstufe übertragen, keine Antworten.</p>
  <div class="row"><button class="btn" id="tafel-open">🌳 Baum-Tafel öffnen</button></div>
  ${on()?'':'<p class="note">Die Tafel ist noch nicht verbunden. Trage oben in <code>js/core.js</code> <code>TAFEL_URL</code> und <code>TAFEL_KEY</code> ein (Anleitung: <code>TAFEL-EINRICHTEN.md</code> im Repository). Bis dahin zeigt die Tafel eine Vorschau mit Beispielbäumen.</p>'}`;
const TF={timer:null,klasse:'',n:1,names:true,rows:[],err:''};
document.addEventListener('click',e=>{ if(e.target.closest('#tafel-open')) openTafel(); });
function openTafel(){
  const ov=$('#overlay'); ov.hidden=false; ov.classList.add('tafel-ov');
  TF.klasse=TF.klasse||(cfg.KLASSEN||[''])[0]; const unl=store.get('mp3-app',{}).unlocked||{};
  if(!TF.set){ const ks=Object.keys(unl).map(Number); TF.n=ks.length?Math.max(...ks):1; TF.set=true; }
  ov.onclick=e=>{ const b=e.target.closest('button'); if(!b) return;
    if(b.id==='tf-close'){ clearInterval(TF.timer); TF.timer=null; ov.hidden=true; ov.innerHTML=''; ov.onclick=null; ov.classList.remove('tafel-ov'); return; }
    if(b.dataset.tk!==undefined){ TF.klasse=b.dataset.tk; load(); }
    if(b.dataset.tn){ TF.n=Math.max(1,Math.min(MP.lessons.length,TF.n+(+b.dataset.tn))); load(); }
    if(b.id==='tf-names'){ TF.names=!TF.names; draw(); }
    if(b.id==='tf-full'){ const d=document.documentElement; try{ (d.requestFullscreen||d.webkitRequestFullscreen).call(d); }catch(err){} } };
  load(); clearInterval(TF.timer); TF.timer=setInterval(load,4000);
}
function load(){
  if(!on()){ TF.rows=demoRows(); TF.err=''; draw(); return; }
  const since=new Date(Date.now()-3*3600e3).toISOString();
  const q=`?select=*&stunde=eq.${TF.n}&klasse=eq.${encodeURIComponent(TF.klasse)}&aktualisiert=gte.${encodeURIComponent(since)}&order=name.asc`;
  fetch(base()+q,{headers:hdrs()}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(rows=>{ TF.rows=rows; TF.err=''; draw(); })
   .catch(err=>{ TF.err='Keine Verbindung zur Tafel ('+err+'). Prüfe das WLAN und die Einstellungen in js/core.js.'; draw(); });
}
function demoRows(){ const g=[0,.1,.35,.5,.62,.7,.78,.85,1,1,.45,.9]; return g.map((v,i)=>({id:'demo'+i,name:'Beispiel '+(i+1),wachstum:v,aufgaben:Math.min(1,v*1.2),fragen:v>=1?3:Math.max(0,Math.round((v-.5)*6)),fragen_max:3,fertig:v>=1,haengt:i===4?2:0})); }
function draw(){
  const ov=$('#overlay'); if(ov.hidden) return; const L=MP.lessons[TF.n-1], rows=TF.rows||[];
  const done=rows.filter(r=>r.fertig).length, stuck=rows.filter(r=>r.haengt&&!r.fertig).length;
  const avg=rows.length?Math.round(rows.reduce((a,r)=>a+(+r.wachstum||0),0)/rows.length*100):0;
  ov.innerHTML=`<div class="tafel"><header class="tafel-head"><div><span class="kicker">Stunde ${TF.n} · ${esc(L.title)}</span><h1>🌳 Unser Obstgarten</h1><p class="tafel-frage">${esc(L.frage)}</p></div>
    <div class="tafel-stats"><div><b>${rows.length}</b>Bäume</div><div><b>${avg} %</b>gewachsen</div><div><b>${done}</b>🍎 fertig</div>${stuck?`<div class="warn"><b>${stuck}</b>🤔 brauchen Hilfe</div>`:''}</div></header>
    <div class="tafel-bar row">${(cfg.KLASSEN||[]).map(k=>`<button class="choice sm ${TF.klasse===k?'sel':''}" data-tk="${esc(k)}">${esc(k)}</button>`).join('')}
      <span class="sep"></span><button class="btn alt sm" data-tn="-1">◀</button><b>Stunde ${TF.n}</b><button class="btn alt sm" data-tn="1">▶</button>
      <span class="sep"></span><button class="btn alt sm" id="tf-names">${TF.names?'🙈 Namen ausblenden':'👀 Namen zeigen'}</button><button class="btn alt sm" id="tf-full">⛶ Vollbild</button><button class="btn sm" id="tf-close">Schließen</button></div>
    ${on()?'':'<p class="feedback no">Vorschau mit Beispielbäumen – die Tafel ist noch nicht verbunden.</p>'}${TF.err?`<p class="feedback no">${esc(TF.err)}</p>`:''}
    <div class="garden">${rows.length?rows.map((r,i)=>{ const S={g:+r.wachstum||0,done:!!r.fertig,bl:Array.from({length:r.fragen_max||3},(_,j)=>j<(r.fragen||0))};
      return `<div class="gtree ${r.fertig?'done':''} ${r.haengt&&!r.fertig?'stuck':''}">${treeSVG(Object.assign(S,{seed:r.id,label:TF.names?r.name:'Baum'}))}<div class="gname">${TF.names?esc(r.name):'🌳'}</div>
        <div class="gmeta">✏️ ${Math.round((+r.aufgaben||0)*100)} % · ${r.fertig?'🍎 fertig':`🌸 ${r.fragen||0}/${r.fragen_max||3}`}${r.haengt&&!r.fertig?` · 🤔 Frage ${r.haengt}`:''}</div></div>`; }).join('')
      :'<p class="note" style="grid-column:1/-1;text-align:center;font-size:20px">Noch keine Bäume. Sobald die SuS die Stunde öffnen und ihren Vornamen eingeben, erscheinen sie hier.</p>'}</div>
    <p class="note tafel-legend">✏️ Aufgaben der Stunde richtig gelöst → Baum wächst · 🌸 Baumfragen richtig → Blüten · 🍎 „Was habe ich gelernt?“ → Äpfel · 🤔 = mehrere Versuche bei einer Baumfrage</p></div>`;
}
})();
