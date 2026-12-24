// Custom scenes for the hands-on comparison pairs.
import {THREE,surface,vertexMat,mat,mesh,C,mix,noise,cells,clamp,lerp,smooth,stemR,capModel,ramp,clodGeo,curve} from './kit.js';
const PI=Math.PI,TAU=PI*2,V3=(x,y,z)=>new THREE.Vector3(x,y,z);
// Exact camera. Both spellings of the half sizes are given.
export const cam=(az,el,at,w,h)=>({az,el,at,w,h,r:[w,h]});
const G=()=>{const g=new THREE.Group();g.userData.stains=[];g.userData.anchor={};return g};
const without=(s,o)=>{const r={...s};for(const k of o)delete r[k];return r};
// Registers a second colour that the viewer fades in as the stain grows.
const stainable=(root,m,f)=>{const p=m.geometry.attributes.position,k=m.geometry.attributes.color,b=k.array.slice(),e=b.slice();for(let i=0;i<p.count;i++){const q=f(p.getX(i),p.getY(i),p.getZ(i));if(!q||q[1]<=0)continue;const c=new THREE.Color(b[i*3],b[i*3+1],b[i*3+2]).lerp(C(q[0]),q[1]);e[i*3]=c.r;e[i*3+1]=c.g;e[i*3+2]=c.b}root.userData.stains.push({k,b,e})};
// Painted cut face: g is a 2D context in cm (x right, y up), clipped by the outline.
function painted(outline,draw,z=.01,px=150){const xs=outline.map(p=>p[0]),ys=outline.map(p=>p[1]),x0=Math.min(...xs)-.05,x1=Math.max(...xs)+.05,y0=Math.min(...ys)-.05,y1=Math.max(...ys)+.05,c=document.createElement('canvas');c.width=Math.ceil((x1-x0)*px);c.height=Math.ceil((y1-y0)*px);const g=c.getContext('2d');g.setTransform(px,0,0,-px,-x0*px,y1*px);g.lineCap=g.lineJoin='round';draw(g,{x0,x1,y0,y1});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const s=new THREE.Shape();outline.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const geo=new THREE.ShapeGeometry(s),p=geo.attributes.position,u=geo.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)-x0)/(x1-x0),(p.getY(i)-y0)/(y1-y0));geo.translate(0,0,z);return mesh(geo,mat({map:t,roughness:.85}),'cut')}
const spline=(p,n=90,closed=false)=>new THREE.CatmullRomCurve3(p.map(q=>V3(q[0],q[1],0)),closed,'catmullrom',.5).getPoints(n).map(q=>[q.x,q.y]);
const both=r=>[...r,...r.map(p=>[-p[0],p[1]]).reverse()];
const path=(g,p,close=true)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));if(close)g.closePath()};
const speck=(g,b,cols,n=900)=>{for(let i=0;i<n;i++){const x=lerp(b.x0,b.x1,noise(i*7.3,1)*.5+.5),y=lerp(b.y0,b.y1,noise(i*3.1,9)*.5+.5);g.globalAlpha=.10;g.strokeStyle=cols[i%cols.length];g.lineWidth=.02;g.beginPath();g.moveTo(x,y);g.lineTo(x+.03*noise(i,2),y+.12);g.stroke()}g.globalAlpha=1};
const halfShell=(right,col,lump=.03)=>mesh(surface(right.length-1,64,(u,v)=>{const[r,y]=right[Math.round(u*(right.length-1))],a=v*PI,k=1+lump*noise(Math.cos(a)*2,y*1.2,Math.sin(a)*2)*Math.sin(a);return[r*k*Math.cos(a),y,-r*k*Math.sin(a)]},(u,v,p)=>col(p[1],v*PI).multiplyScalar(1+.05*noise(p[0]*3,p[1]*3,p[2]*3))),vertexMat({roughness:.85}),'cap');
// Gill plates in a cut face: lines from the cap flesh to the free edge between two curves.
const gills=(g,A,B,col,line,n=26)=>{path(g,[...A,...[...B].reverse()]);g.fillStyle=col;g.fill();g.strokeStyle=line;for(let i=1;i<n;i++){const a=A[Math.round(i/n*(A.length-1))],b=B[Math.round(i/n*(B.length-1))];g.lineWidth=.014;g.globalAlpha=.45;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}g.globalAlpha=1};
const flip=p=>p.map(q=>[-q[0],q[1]]);

// Young closed field mushroom, halved.
export function campButton(){const g=G(),out=spline([[.02,0],[.45,.03],[.72,.22],[.82,.7],[.86,1.25],[.9,1.62],[1.12,1.66],[1.5,1.62],[1.82,1.72],[2.08,2.1],[2.18,2.7],[2.0,3.4],[1.5,4.0],[.85,4.29],[.35,4.42],[.0,4.44]],110);
 g.add(halfShell(out,(y)=>mix('#efe8da','#fbf8f0',smooth(0,1.6,y))));
 const top=spline([[.84,2.5],[.98,2.98],[1.3,3.16],[1.62,2.9],[1.84,2.42],[1.86,2.06]],50),low=spline([[.83,2.12],[1.0,2.24],[1.2,2.2],[1.42,2.05],[1.6,1.96],[1.76,1.94]],50),cav=spline([[.81,2.36],[.86,1.96],[1.1,1.84],[1.5,1.77],[1.8,1.86],[1.88,2.1]],40);
 g.add(painted(both(out),(c,b)=>{const f=c.createLinearGradient(0,0,0,4.4);f.addColorStop(0,'#f1e9d8');f.addColorStop(.4,'#fbf7ee');f.addColorStop(1,'#fdfbf5');c.fillStyle=f;c.fillRect(b.x0,b.y0,9,9);speck(c,b,['#cfc2a8','#ffffff']);
  // stem outline inside the cap, faintly stuffed centre
  c.strokeStyle='#e6dcc6';c.lineWidth=.05;c.globalAlpha=.6;for(const s of[-1,1]){path(c,[[.8*s,1.5],[.74*s,2.2],[.78*s,2.7]],false);c.stroke()}c.globalAlpha=.35;c.fillStyle='#e9dfca';path(c,both(spline([[.02,.4],[.22,.6],[.24,2],[.02,2.7]],20)));c.fill();c.globalAlpha=1;
  for(const m of[p=>p,flip]){path(c,m([...top,...[...cav].reverse()]));c.fillStyle='#8e6a5c';c.fill();gills(c,m(top),m(low),'#e79a92','#a8564f',30);c.strokeStyle='#c96f69';c.lineWidth=.03;path(c,m(top),false);c.stroke()}
  c.strokeStyle='#ddd2ba';c.lineWidth=.07;path(c,both(out));c.stroke()}));
 return g}

// Unopened death-cap group egg, halved. o: {skin, w, h}
export function amanitaEgg(o={}){const g=G(),k=o.w||1,q=o.h||1,S=p=>p.map(([x,y])=>[x*k,y*q]),out=S(spline([[0,-.12],[.35,-.11],[.8,0],[1.55,.4],[1.98,1.15],[2.06,2.1],[1.92,3.1],[1.52,4.0],[.85,4.6],[.35,4.79],[0,4.82]],110));
 g.add(halfShell(out,(y)=>mix('#e9e0cb','#fbf8ef',smooth(0,1.4,y)),.05));
 const inn=S(spline([[0,.47],[.5,.5],[1.1,.72],[1.42,1.3],[1.5,1.9],[1.6,2.4],[1.62,3.0],[1.4,3.75],[.8,4.24],[.35,4.38],[0,4.41]],110)),
  capO=S(spline([[1.42,2.0],[1.56,2.35],[1.56,3.0],[1.33,3.7],[.76,4.17],[.33,4.31],[0,4.34]],70)),capI=S(spline([[1.42,2.0],[1.36,2.6],[1.12,3.1],[.75,3.4],[.5,3.46]],50)),gE=S(spline([[1.26,1.98],[1.08,2.3],[.88,2.62],[.7,2.92],[.56,3.2]],50)),
  stem=S(spline([[.02,.55],[.6,.55],[1.12,.8],[1.32,1.25],[1.18,1.7],[.82,2.05],[.6,2.5],[.5,3.0],[.48,3.5]],70));
 g.add(painted(both(out),(c,b)=>{c.fillStyle='#fffdf6';c.fillRect(b.x0,b.y0,9,9);speck(c,b,['#d8ceb8','#ffffff'],700);
  path(c,both(inn));c.fillStyle='#8d8674';c.fill();
  path(c,both([...capO].reverse().concat(capI).concat([[0,3.5*q]])));c.fillStyle='#fcfaf2';c.fill();
  path(c,both([...stem,[0,3.7*q]]));const f=c.createLinearGradient(-1.3,0,1.3,0);f.addColorStop(0,'#eee8d8');f.addColorStop(.5,'#fdfbf4');f.addColorStop(1,'#eee8d8');c.fillStyle=f;c.fill();
  for(const m of[p=>p,flip]){gills(c,m(capI),m(gE),'#fbf9f1','#a9a18c',26);c.strokeStyle='#c9c1ac';c.lineWidth=.025;path(c,m(capI),false);c.stroke();c.strokeStyle=o.skin||'#8f9850';c.lineWidth=.12;path(c,m(capO),false);c.stroke();
   // partial veil lying on the gills
   c.strokeStyle='#f3eedf';c.lineWidth=.07;path(c,m(gE.map(p=>[p[0]-.03,p[1]-.04])),false);c.stroke()}
  c.strokeStyle='#857d69';c.lineWidth=.035;path(c,both(inn));c.stroke();c.strokeStyle='#d9ceb4';c.lineWidth=.06;path(c,both(out));c.stroke()}));
 return g}

// A mushroom with a slice taken off the very bottom; foot towards the viewer. color null = no change.
export function footSlice(X,id,o){const g=G(),q0=X.resolve(id),s={...q0,stem:{...q0.stem,color:o.stem||q0.stem.color}},m=X.buildOne(without(s,['base'])),y=o.y??.5,sr=stemR(s),h=s.stem.h,R=sr(y/h),hold=G();
 const lim=[];m.traverse(q=>{if(q.isMesh&&!q.isInstancedMesh&&q.userData.part==='stem'){const p=q.geometry.attributes.position;let r=0;for(let i=0;i<p.count;i++){if(p.getY(i)<y+.12)r=Math.max(r,Math.hypot(p.getX(i),p.getZ(i)));if(p.getY(i)<y)p.setY(i,y)}lim.push(r||R);q.geometry.computeVertexNormals();if(o.stain)stainable(g,q,(x,yy,z)=>yy>y+.001?[o.stain,.8*(1-smooth(y,y+1.5+.5*noise(x*2,z*2),yy))]:null)}});
 const r0=lim[0]||R,disc=(yy)=>{const d=mesh(surface(26,90,(u,v)=>[u*r0*Math.cos(v*TAU),yy+.007*noise(u*5*Math.cos(v*TAU)+3,u*5*Math.sin(v*TAU)+3),-u*r0*Math.sin(v*TAU)],(u,v)=>mix('#fbf7ec','#efe6d2',smooth(.75,1,u)+.35*smooth(.35,.0,u)).multiplyScalar(1+.04*noise(u*9,v*20)),null,true),vertexMat({roughness:.8}),'cut');stainable(g,d,(x,_,z)=>{const q=Math.hypot(x,z)/r0,n=.5+.5*noise(x*3,z*3,2);return o.stain?[mix(o.stain,o.deep||o.stain,smooth(.55,.95,q)*.6),clamp(.72+.25*n+.1*q)]:o.faint?[o.faint,.35*n]:null});return d};
 m.add(disc(y-.06));hold.add(m);m.position.y=-y;hold.quaternion.setFromUnitVectors(V3(0,1,0),V3(-.42,.26,-.87).normalize());hold.position.set(-.75,.5,0);g.add(hold);
 // the slice itself, turned face up beside it
 const sl=G(),t=.42;sl.add(mesh(surface(8,90,(u,v)=>{const r=r0*lerp(1,.86,u*u);return[r*Math.cos(v*TAU),-u*t,-r*Math.sin(v*TAU)]},(u)=>mix('#f6f0e2','#cdbb98',u),null,true),vertexMat(),'stem'),disc(.05));sl.children[0].userData.part='stem';sl.quaternion.setFromUnitVectors(V3(0,1,0),V3(.12,.5,.86).normalize());sl.position.set(1.3,-.95,1.1);g.add(sl);hold.scale.setScalar(o.s||1);sl.scale.setScalar(o.s||1);return g}

// Strip cut across the underside, fold side up, cut edge facing the viewer.
// o: {kind:'folds'|'blades', color, dark, flesh, skin, gap, deep, thin}
export function strip(o){const g=G(),W=4.6,L=3,bendY=(x,z)=>-.055*x*x+.05*noise(x*.8,z*.8,4)-.03*z,th=o.thick||.55,sh=(x,z)=>[x+.12*Math.sin(z*1.3),z];
 const put=(m)=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)+bendY(x,z))}m.geometry.computeVertexNormals();g.add(m)};
 let H=()=>0,N=[60,40];
 if(o.kind==='folds'){N=[300,120];const T=[];for(let i=-4;i<=4;i++){const x=i*.72+.12*noise(i*3.3,1),f=.35+1.0*noise(i*5.1,2),k=.2+.03*noise(i,7);T.push({x,f,k,s:.05*noise(i*2,4)})}
  const at=(q,z)=>{const e=smooth(q.f-.75,q.f+.95,z);return[q.x+q.s*z-q.k*e*1.05,q.x+q.s*z+q.k*e*1.05,e]};
  H=(x,z)=>{x+=.07*noise(z*1.5,x*.8,3);let h=0;for(const q of T){const[a,b]=at(q,z);for(const c of[a,b]){const d=(x-c)/.19,v=d*d<1?Math.pow(1-d*d,.75):0;h=Math.max(h,v)+.12*Math.min(h,v)}}
   for(let i=0;i<9;i++){const zz=-1.4+i*.36+.2*noise(i*4,2),xx=-2.1+((i*1.7)%4.3),d=Math.abs(z-zz-.5*(x-xx)*(i%2?1:-1)),e=smooth(.42,.2,Math.abs(x-xx));h=Math.max(h,.55*e*Math.max(0,1-(d/.09)**2))}
   return Math.min(1.05,h)*(o.deep||.2)*(1+.2*noise(x*2,z*2,8))}}
 const col=C(o.color),dk=C(o.dark),fl=C(o.flesh),sk=C(o.skin);
 put(mesh(surface(N[1],N[0],(u,v)=>{const x=(v-.5)*W,z=(u-.5)*L;return[x,H(x,z),z]},(u,v,p)=>o.kind==='folds'?mix(dk,col,smooth(-.05,.75,p[1]/(o.deep||.2))):dk.clone()),vertexMat({roughness:.7}),'under'));
 // cut faces: front, back and sides
 for(const s of[1,-1])put(mesh(surface(18,N[0],(u,v)=>{const x=(v-.5)*W;return[x,lerp(-th*(1+.12*noise(x*1.2,s)),H(x,s*L/2),u),s*L/2]},(u,v,p)=>{const x=p[0],t=H(x,s*L/2)-p[1];return mix(fl,col,.75*smooth(.09,.0,t)).lerp(sk,smooth(.93,1,1-u)).multiplyScalar(1+.04*noise(x*5,p[1]*14))}),vertexMat({roughness:.85}),'cut'));
 for(const s of[1,-1])put(mesh(surface(12,40,(u,v)=>{const z=(v-.5)*L;return[s*W/2,lerp(-th,H(s*W/2,z),u),z]},(u)=>fl.clone().lerp(sk,smooth(.93,1,1-u))),vertexMat({roughness:.85}),'cut'));
 put(mesh(surface(20,30,(u,v)=>{const x=(v-.5)*W,z=(u-.5)*L;return[x,-th*(1+.12*noise(x*1.2,z>0?1:-1)),z]},()=>sk.clone()),vertexMat({roughness:.7}),'cap'));
 if(o.kind==='blades'){const n=Math.floor((W-.1)/o.gap);for(let i=0;i<=n;i++){const x0=-W/2+.06+i*o.gap+.12*o.gap*noise(i*3.7,1),short=o.short!==false&&i%2,D=o.deep*(1+.08*noise(i*2.3,5))*(short?.72:1),z0=short?-L/2+L*(.38+.15*noise(i*1.9,8)):-L/2,t=o.thin,lean=.12*noise(i*1.3,3),wv=(z,q)=>x0+lean*q*D+(o.wavy||.03)*Math.sin(z*2.1+i)*q+.05*noise(z*.9,i*.7);
   const dep=z=>D*(short?Math.sqrt(clamp((z-z0)/.7)):1);
   for(const s of[-1,1])put(mesh(surface(6,34,(q,v)=>{const z=lerp(z0,L/2,v);return[wv(z,q)+s*t*lerp(.75,.3,q),q*dep(z),z]},(q,v)=>mix(dk,col,smooth(-.1,.7,q)).multiplyScalar(1+.05*noise(v*7,i,q*3))),vertexMat({roughness:.75}),'under'));
   put(mesh(surface(1,34,(q,v)=>{const z=lerp(z0,L/2,v);return[wv(z,1)+(q*2-1)*t*.3,dep(z)+.004,z]},()=>col.clone().multiplyScalar(1.05)),vertexMat({roughness:.75}),'under'));
   put(mesh(surface(8,2,(q,v)=>[wv(L/2,q)+(v*2-1)*t*lerp(.75,.3,q),q*dep(L/2),L/2+.004],(q)=>mix(fl,col,.25+.5*q)),vertexMat({roughness:.85}),'cut'))}}
 return g}

// Upper stem with a net that really stands out from the surface.
export function netStem(X,id,o){const s=X.resolve(id),b=C(o.base),lo=C(o.low||o.base),n=C(o.net),sr=stemR(s),h=s.stem.h,m=X.buildOne({...s,stem:{...s.stem,color:o.base,surf:{type:'smooth'},bend:0,lumpy:0}}),k=o.k||3,y0=h*(o.from??.3),y1=h*.995;
 m.add(mesh(surface(230,330,(u,v)=>{const y=lerp(y0,y1,u),a=v*TAU,r=sr(y/h),w=.35*noise(Math.cos(a)*2,y*1.3,Math.sin(a)*2),[p,q]=cells(r*Math.cos(a)*k,y*k*(o.stretch||.5)+w,r*Math.sin(a)*k),e=(1-smooth(.04,o.wide||.2,q-p))*smooth(o.fade0??.3,o.fade1??.55,y/h);surface.e=e;const R=r*1.004+.012+(o.lift||.045)*e;return[R*Math.cos(a),y,-R*Math.sin(a)]},(u,v,p)=>mix(lo,b,u).multiplyScalar(1+.05*noise(p[0]*4,p[1]*1.5,p[2]*4)).lerp(n,surface.e*(o.strength||1)),null,true),vertexMat({roughness:.82}),'stem'));return m}

// Gills nicked with a blade, milk welling up along the nick.
export function nickedGills(X,id,o){const s=X.resolve(id),m=X.buildOne(without(s,['drops'])),M=capModel(s),h=s.stem.h,under=[],ray=new THREE.Raycaster();m.updateMatrixWorld(true);m.traverse(q=>{if(q.isMesh&&q.userData.part==='under'){under.push(q)}});
 const at=(r,a)=>{const x=r*M.R*Math.cos(a),z=-r*M.R*Math.sin(a);let y=9e9;for(let i=-5;i<=5;i++){ray.set(V3(x+i*.028,-30,z),V3(0,1,0));const hit=ray.intersectObjects(under,false)[0];if(hit)y=Math.min(y,hit.point.y)}return V3(x,y>1e9?h:y,z)};
 const a0=o.at??-1.45,sp=.95,N=60,L=[];for(let i=0;i<=N;i++){const t=i/N;L.push(at((o.r||.62)+.05*(t-.5),a0+(t-.5)*sp))}
 {const y=L.map(p=>p.y);L.forEach((p,i)=>{const w=y.slice(Math.max(0,i-9),i+10);p.y=Math.min(...w)});const z=L.map(p=>p.y);L.forEach((p,i)=>{const w=z.slice(Math.max(0,i-6),i+7);p.y=w.reduce((a,b)=>a+b)/w.length-.02})}
 // the nick: a dark slit with paler lips
 const rib=(w,dy,c)=>m.add(mesh(surface(N,1,(u,v)=>{const i=Math.round(u*N),p=L[i],q=L[Math.min(N,i+1)],o1=L[Math.max(0,i-1)],d=q.clone().sub(o1).setY(0).normalize(),e=w*Math.sin(PI*clamp(u*.98+.01))**.5;return[p.x-d.z*e*(v*2-1),p.y-dy,p.z+d.x*e*(v*2-1)]},()=>C(c)),vertexMat({roughness:.6}),'under'));rib(.15,.012,o.lip);rib(.06,.022,o.slit);
 const dm=mat({color:o.milk,roughness:.08}),D=new THREE.SphereGeometry(.5,24,18),beads=[];[[.12,.2],[.3,.3],[.47,.38],[.66,.24],[.83,.3]].forEach(([t,z],i)=>{const p=L[Math.round(t*N)],d=mesh(D,dm,'drops'),k=o.size||1;d.position.set(p.x,p.y,p.z);m.add(d);beads.push([d,z*k,p,i])});
 m.userData.tick=t=>{const f=t%6;for(const[d,z,p,i]of beads){const e=smooth(.1+i*.12,2.2+i*.12,f)*(1-smooth(5.6,5.95,f))||.01;d.scale.set(z*e*1.05,z*.8*e,z*e*(1.25+.35*(i%3)));d.position.y=p.y-z*.12*e;d.position.z=p.z-z*.18*e*(i%3)}};
 m.userData.anchor={};m.userData.nick=L[30];return m}

// Parasol whose ring is loose and slides along the stem.
export function slidingRing(X,id,o){const g=G(),s=X.resolve(id),m=X.buildOne(without(s,['ring'])),r=X.buildOne({...s,ring:{...s.ring,...(o.ring||{})}}),keep=[];r.traverse(q=>{if(q.userData.part==='ring')keep.push(q)});const R=G();keep.forEach(q=>R.add(q));r.traverse(q=>q.geometry&&!q.geometry.userData.keep&&q.geometry.dispose());g.add(m,R);const d=o.travel||2;g.userData.tick=t=>{R.position.y=-d*(.5-.5*Math.cos(t*1.5))};return g}

// Card, half white and half black, with a gill-by-gill spore print.
export function sporeCard(X,id,o){const g=G(),c=document.createElement('canvas'),S=1024;c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#cfd2d1';x.fillRect(0,0,S/2,S);x.fillStyle='#15181b';x.fillRect(S/2,0,S/2,S);x.translate(S/2,S/2);const k=S/15,R=o.d/2*k,r0=o.d*.085*k,n=o.n||110;
 const hal=x.createRadialGradient(0,0,r0,0,0,R*1.06);hal.addColorStop(0,o.color+'00');hal.addColorStop(.1,o.color+'90');hal.addColorStop(.85,o.color+'90');hal.addColorStop(.95,o.color+'55');hal.addColorStop(1,o.color+'00');x.fillStyle=hal;x.beginPath();x.arc(0,0,R*1.06,0,TAU);x.fill();
 x.lineCap='round';for(let p=0;p<2;p++)for(let i=0;i<n*2;i++){const a=(i+.5)/(n*2)*TAU+.006*noise(i*3,p),t=i%2?(i%4===1?.45:.68):0,a1=r0+(R-r0)*t+4*noise(i,3),a2=R*(1+.018*noise(i*.7,5)),w=(p?2.1:4.2);x.strokeStyle=i%7===0?o.deep:o.color;x.globalAlpha=p?.95:.6;x.lineWidth=w;x.beginPath();x.moveTo(a1*Math.cos(a),a1*Math.sin(a));x.lineTo(a2*Math.cos(a+.004),a2*Math.sin(a+.004));x.stroke()}
 for(let i=0;i<2600;i++){const a=(noise(i*3.1,1)*.5+.5)*TAU*2,q=r0*.8+R*1.03*Math.sqrt(noise(i*1.7,8)*.5+.5);if(q>R*1.08)continue;x.globalAlpha=.5;x.fillStyle=o.color;x.fillRect(q*Math.cos(a),q*Math.sin(a),2,2)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const card=mesh(new THREE.BoxGeometry(15,.12,15),[...Array(6)].map((_,i)=>i===2?mat({map:t,roughness:.95}):mat({color:'#c9cdcf'})),'prop');card.position.y=-.06;g.add(card);
 if(id){const s=X.resolve(id),m=X.buildOne({...without(s,['stem','ring','base','props']),stem:{h:.4,d:[[0,1],[1,1]],color:'#f3ead6'},cap:{...s.cap,d:o.d}}),w=G();m.position.y=-.4;w.add(m);w.rotation.set(-1.15,0,0);w.position.set(o.cx??0,3.6,-9.5);g.add(w)}
 return g}

// Snapped stem. The part above the break tilts away as the cap is rocked.
export function snapped(X,id,o){const g=G(),s=X.resolve(id),h=s.stem.h,yb=h*(o.at||.45),sr=stemR(s),R=sr(yb/h),jag=(x,z)=>.22*noise(x*2.2,z*2.2,3)+.12*noise(x*6,z*6,5)+.12*x,mtx=new THREE.Matrix4(),v=V3();
 const half=(up)=>{const m=X.buildOne(s);[...m.children].forEach(q=>{if(q.isGroup){if(!up)m.remove(q);return}if(q.isInstancedMesh){for(let i=0;i<q.count;i++){q.getMatrixAt(i,mtx);v.setFromMatrixPosition(mtx);if(up?v.y<yb:v.y>yb){mtx.makeScale(0,0,0);q.setMatrixAt(i,mtx)}}return}if(q.userData.part==='ring'){if((s.ring.y??.75)*h>yb!==up)m.remove(q);return}if(q.userData.part==='base'){if(up)m.remove(q);return}
   const p=q.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),c=yb+jag(x,z);if(up?p.getY(i)<c:p.getY(i)>c)p.setXYZ(i,x*R/Math.max(.05,Math.hypot(x,z)),c,z*R/Math.max(.05,Math.hypot(x,z)))}q.geometry.computeVertexNormals()});
  m.add(mesh(surface(20,70,(u,w)=>{const x=u*R*Math.cos(w*TAU),z=-u*R*Math.sin(w*TAU);return[x,yb+jag(x,z)+(up?-.015:.015)+.16*(1-u)*noise(x*9,z*9,7),z]},(u)=>mix('#fffdf6','#efe8d8',u),null,true),vertexMat({roughness:.95}),'cut'));return m};
 const lo=half(false),hi=half(true),piv=G();hi.position.set(-R,-yb,0);piv.position.set(R,yb,0);piv.add(hi);g.add(lo,piv);const rock=f=>{const e=smooth(1.2,2.2,f)*(1-smooth(5.5,5.95,f)),w=.03*Math.sin(f*9)*(1-smooth(.9,1.3,f));piv.rotation.z=-(w>0?w:0)-e*(o.tilt||.5);piv.position.y=yb+e*.12};rock(3);g.userData.tick=t=>rock(t%6);return g}
// Firm stem: cap and stem move together by a hair.
export function firm(X,id){const g=G(),m=X.buildOne(X.resolve(id));g.add(m);g.userData.tick=t=>{const f=t%6;m.rotation.z=.035*Math.sin(f*4)*(1-smooth(2.4,2.9,f))};return g}
