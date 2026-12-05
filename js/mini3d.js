/* Mini3D – kleine 3D-Darstellung auf Canvas (ohne externe Bibliothek) */
(function(){
'use strict';
const M3 = window.M3 = {};
const hexRgb = h => { h=String(h).replace('#',''); if(h.length===3) h=h.split('').map(c=>c+c).join(''); const n=parseInt(h,16); return [(n>>16)&255,(n>>8)&255,n&255]; };
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]};
M3.v={sub,add,mul,dot,cross,nrm};
function rot(p,r){ let [x,y,z]=p; const [a,b,c]=r;
  if(a){const ca=Math.cos(a),sa=Math.sin(a);[y,z]=[y*ca-z*sa,y*sa+z*ca]}
  if(b){const cb=Math.cos(b),sb=Math.sin(b);[x,z]=[x*cb+z*sb,-x*sb+z*cb]}
  if(c){const cc=Math.cos(c),sc=Math.sin(c);[x,y]=[x*cc-y*sc,x*sc+y*cc]}
  return [x,y,z]; }
M3.rot=rot;
class Mesh{
  constructor(v,f,o={}){ this.v=v; this.f=f; this.setColor(o.color||'#cccccc'); this.alpha=o.alpha??1; this.pos=o.pos||[0,0,0]; this.rot=o.rot||[0,0,0]; this.scl=o.scl||[1,1,1];
    this.visible=o.visible??true; this.name=o.name||''; this.pick=o.pick??!!o.name; this.glow=0; this.data=o.data||{}; this.order=o.order||0; this.fc=o.fc||null; this.flat=o.flat||false; }
  setColor(c){ this.color=c; this.rgb=hexRgb(c); }
}
M3.Mesh=Mesh;
M3.box=(w,h,d,o={})=>{ const x=w/2,y=h/2,z=d/2; return new Mesh([[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],[[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,3,7,4]],o); };
M3.cyl=(r1,r2,h,seg=16,o={})=>{ const v=[],f=[],off=o.angle||0;
  for(let k=0;k<2;k++) for(let i=0;i<seg;i++){ const a=off+i/seg*Math.PI*2, r=k?r2:r1; v.push([Math.cos(a)*r,k?h/2:-h/2,Math.sin(a)*r]); }
  for(let i=0;i<seg;i++){ const j=(i+1)%seg; f.push([i,j,seg+j,seg+i]); }
  if(o.caps!==false){ if(r1>0) f.push([...Array(seg).keys()]); if(r2>0) f.push([...Array(seg).keys()].map(i=>seg+i)); }
  return new Mesh(v,f,o); };
M3.sphere=(r,seg=16,rings=10,o={})=>{ const t0=o.t0||0, tl=o.tl||Math.PI*2, full=tl>=Math.PI*2-1e-6, cols=full?seg:seg+1, v=[], f=[];
  for(let i=0;i<=rings;i++){ const ph=i/rings*Math.PI; for(let j=0;j<cols;j++){ const th=t0+j/seg*tl; v.push([r*Math.sin(ph)*Math.cos(th), r*Math.cos(ph), r*Math.sin(ph)*Math.sin(th)]); } }
  for(let i=0;i<rings;i++) for(let j=0;j<seg;j++){ const j2=full?(j+1)%seg:j+1; f.push([i*cols+j,i*cols+j2,(i+1)*cols+j2,(i+1)*cols+j]); }
  return new Mesh(v,f,o); };
M3.disc=(rx,ry,seg=24,o={})=>{ const v=[]; for(let i=0;i<seg;i++){ const a=i/seg*Math.PI*2; v.push([Math.cos(a)*rx,Math.sin(a)*ry,0]); } return new Mesh(v,[[...Array(seg).keys()]],o); };
M3.spline=(P,per=8)=>{ const out=[]; const g=i=>P[Math.max(0,Math.min(P.length-1,i))];
  for(let i=0;i<P.length-1;i++){ const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);
    for(let s=0;s<per;s++){ const t=s/per,t2=t*t,t3=t2*t; out.push([0,1,2].map(k=>0.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3))); } }
  out.push(P[P.length-1]); return out; };
M3.tube=(pts,r,seg=8,o={})=>{ const v=[],f=[],n=pts.length; let pn=null;
  for(let i=0;i<n;i++){ const t=nrm(sub(pts[Math.min(i+1,n-1)],pts[Math.max(i-1,0)]));
    let N; if(!pn){ const up=Math.abs(t[1])<0.9?[0,1,0]:[1,0,0]; N=nrm(cross(t,up)); } else { N=sub(pn,mul(t,dot(pn,t))); if(Math.hypot(...N)<1e-6){ const up=Math.abs(t[1])<0.9?[0,1,0]:[1,0,0]; N=cross(t,up);} N=nrm(N); }
    pn=N; const B=cross(t,N), rr=typeof r==='function'?r(i/(n-1),i):r;
    for(let j=0;j<seg;j++){ const a=j/seg*Math.PI*2; v.push(add(pts[i],add(mul(N,Math.cos(a)*rr),mul(B,Math.sin(a)*rr)))); } }
  for(let i=0;i<n-1;i++) for(let j=0;j<seg;j++){ const j2=(j+1)%seg; f.push([i*seg+j,i*seg+j2,(i+1)*seg+j2,(i+1)*seg+j]); }
  if(o.caps){ f.push([...Array(seg).keys()]); f.push([...Array(seg).keys()].map(j=>(n-1)*seg+j)); }
  return new Mesh(v,f,o); };

function pip(x,y,pts){ let c=false; for(let i=0,j=pts.length-1;i<pts.length;j=i++){ const [xi,yi]=pts[i],[xj,yj]=pts[j]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) c=!c; } return c; }

M3.scene=(canvas,o={})=>{
  const g=canvas.getContext('2d');
  const S={meshes:[],labels:[],yaw:o.yaw??0.6,pitch:o.pitch??0.35,dist:o.dist??10,zoom:1,target:o.target||[0,0,0],fov:o.fov||1,auto:o.auto??true,autoSpeed:o.autoSpeed??0.25,
    onPick:o.onPick||null,onFrame:o.onFrame||null,dirty:true,alive:true,light:nrm([-0.45,0.7,-0.55]),minPitch:o.minPitch??-1.3,maxPitch:o.maxPitch??1.3,ambient:o.ambient??0.42};
  let W=1,H=1,dpr=1, polys=[], vis=true;
  function resize(){ const r=canvas.getBoundingClientRect(); dpr=Math.min(2,window.devicePixelRatio||1); W=Math.max(1,r.width); H=Math.max(1,r.height); canvas.width=Math.round(W*dpr); canvas.height=Math.round(H*dpr); S.dirty=true; }
  const ro=new ResizeObserver(resize); ro.observe(canvas); resize();
  let io=null; if('IntersectionObserver' in window){ io=new IntersectionObserver(es=>{ vis=es[0].isIntersecting; if(vis) S.dirty=true; }); io.observe(canvas); }
  function view(p){ let x=p[0]-S.target[0],y=p[1]-S.target[1],z=p[2]-S.target[2];
    const cy=Math.cos(S.yaw),sy=Math.sin(S.yaw); [x,z]=[x*cy-z*sy,x*sy+z*cy];
    const cp=Math.cos(S.pitch),sp=Math.sin(S.pitch); [y,z]=[y*cp+z*sp,-y*sp+z*cp];
    return [x,y,z+S.dist/S.zoom]; }
  function proj(v){ const f=Math.min(W,H)*S.fov*1.15; return [W/2+f*v[0]/v[2], H/2-f*v[1]/v[2]]; }
  function world(m,p){ let q=[p[0]*m.scl[0],p[1]*m.scl[1],p[2]*m.scl[2]]; q=rot(q,m.rot); return [q[0]+m.pos[0],q[1]+m.pos[1],q[2]+m.pos[2]]; }
  S.project=p=>{ const v=view(p); return v[2]>0.05?proj(v):null; };
  S.world=world;
  S.add=m=>{ S.meshes.push(m); S.dirty=true; return m; };
  S.remove=m=>{ S.meshes=S.meshes.filter(x=>x!==m); S.dirty=true; };
  S.label=(p,text,opt={})=>{ const L={p,text,col:opt.col||'#1D2B27',bg:opt.bg||'rgba(255,255,255,.92)',hidden:false,size:opt.size||14}; S.labels.push(L); S.dirty=true; return L; };
  function render(){
    g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H); polys=[];
    for(const m of S.meshes){ if(!m.visible) continue; const vv=m.v.map(p=>view(world(m,p)));
      for(let fi=0;fi<m.f.length;fi++){ const F=m.f[fi]; let zs=0, bad=false; const pts=[];
        for(const i of F){ const p=vv[i]; if(p[2]<0.05){ bad=true; break; } zs+=p[2]; pts.push(proj(p)); }
        if(bad) continue;
        let a=vv[F[0]],b=vv[F[1]],c=vv[F[2]], n=cross(sub(b,a),sub(c,a)), l=Math.hypot(n[0],n[1],n[2]);
        if(l<1e-9 && F.length>3){ c=vv[F[3]]; n=cross(sub(c,a),sub(vv[F[2]],a)); l=Math.hypot(n[0],n[1],n[2]); if(l<1e-9){ n=cross(sub(vv[F[2]],b),sub(vv[F[3]],b)); l=Math.hypot(n[0],n[1],n[2]); } }
        const lam=l>1e-9?Math.abs(dot(n,S.light)/l):0.6;
        const rgb=m.fc?hexRgb(m.fc[fi]):m.rgb, sh=m.flat?1:(S.ambient+(1-S.ambient)*lam)+(m.glow?0.22:0);
        polys.push({z:zs/F.length-m.order*0.05,pts,m,col:`rgba(${Math.min(255,rgb[0]*sh)|0},${Math.min(255,rgb[1]*sh)|0},${Math.min(255,rgb[2]*sh)|0},${m.alpha})`}); } }
    polys.sort((p,q)=>q.z-p.z);
    for(const p of polys){ g.beginPath(); g.moveTo(p.pts[0][0],p.pts[0][1]); for(let i=1;i<p.pts.length;i++) g.lineTo(p.pts[i][0],p.pts[i][1]); g.closePath(); g.fillStyle=p.col; g.fill();
      if(p.m.alpha>=0.99){ g.strokeStyle=p.col; g.lineWidth=0.7; g.stroke(); }
      if(p.m.glow){ g.strokeStyle='rgba(255,230,80,.9)'; g.lineWidth=1.2; g.stroke(); } }
    g.font=`800 14px Nunito, system-ui, sans-serif`; g.textBaseline='middle';
    for(const L of S.labels){ if(L.hidden) continue; const v=view(L.p); if(v[2]<0.05) continue; const [x,y]=proj(v);
      g.font=`800 ${L.size}px Nunito, system-ui, sans-serif`; const w=g.measureText(L.text).width+14, h=L.size+10;
      g.fillStyle=L.bg; g.beginPath(); if(g.roundRect) g.roundRect(x-w/2,y-h/2,w,h,8); else g.rect(x-w/2,y-h/2,w,h); g.fill();
      g.fillStyle=L.col; g.textAlign='center'; g.fillText(L.text,x,y+1); }
  }
  S.render=()=>{ S.dirty=true; };
  S.pickAt=(x,y)=>{ for(let i=polys.length-1;i>=0;i--){ const p=polys[i]; if(!p.m.pick) continue; if(pip(x,y,p.pts)) return p.m; } return null; };
  let drag=null;
  const down=e=>{ try{canvas.setPointerCapture(e.pointerId)}catch(_){} drag={x:e.clientX,y:e.clientY,m:0,yaw:S.yaw,pitch:S.pitch}; S.auto=false; };
  const move=e=>{ if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.m=Math.max(drag.m,Math.abs(dx)+Math.abs(dy)); S.yaw=drag.yaw+dx*0.01; S.pitch=Math.max(S.minPitch,Math.min(S.maxPitch,drag.pitch+dy*0.01)); S.dirty=true; };
  const up=e=>{ if(drag && drag.m<8 && S.onPick){ const r=canvas.getBoundingClientRect(); S.onPick(S.pickAt(e.clientX-r.left,e.clientY-r.top)); } drag=null; };
  canvas.addEventListener('pointerdown',down); canvas.addEventListener('pointermove',move); canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',()=>drag=null);
  canvas.addEventListener('wheel',e=>{ e.preventDefault(); S.zoom=Math.max(0.6,Math.min(2.5,S.zoom*(e.deltaY<0?1.08:0.93))); S.dirty=true; },{passive:false});
  let last=performance.now();
  function loop(t){ if(!S.alive) return; const dt=Math.min(0.05,(t-last)/1000); last=t;
    if(S.auto){ S.yaw+=dt*S.autoSpeed; S.dirty=true; }
    if(S.onFrame && S.onFrame(dt,t)) S.dirty=true;
    if(S.dirty && vis){ render(); S.dirty=false; }
    requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  S._polys=()=>polys;
  S.destroy=()=>{ S.alive=false; ro.disconnect(); if(io) io.disconnect(); };
  return S;
};
/* kleine Hilfen für Szenen */
M3.btns=(ui,list)=>{ ui.innerHTML=list.map(([id,t,alt])=>`<button class="btn ${alt?'alt':''}" data-b="${id}">${t}</button>`).join(''); };
M3.lerp=(a,b,t)=>a+(b-a)*t;
M3.ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
})();
