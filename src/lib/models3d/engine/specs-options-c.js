// Pictures for the answers of: stemcol, stemtone, core, press, edge, gap. Same neutral mushroom as specs-options-a.js.
import {THREE,mesh,mat,surface,vertexMat,C,noise,rng,clamp,lerp,smooth,capModel,instanced} from './kit.js';
const cam=(az,el,at,w,h=w)=>({az,el,at,w,h});
const col=(a,b,c)=>({of:'_stemc',stem:{color:[[0,a],[.35,b],[1,c]]}});

// ---- cottony pith: fine tangled threads and loose tufts in the cavity of the cut stem ----
const H=6.6,HOL=.52,capEnd=q=>Math.sqrt(clamp(q)*(2-clamp(q))),wall=(sr,y)=>HOL*sr(y/H)*capEnd((y-.05*H)/(.07*H))*capEnd((.97*H-y)/(.1*H));
const pith=g=>{const sr=g.userData.sr,xz=g.userData.xz,rn=rng(4),L=[],geo=new THREE.CylinderGeometry(.5,.5,1,4,1),up=new THREE.Vector3(0,1,0),d=new THREE.Vector3(),q=new THREE.Quaternion();
 // fluff height: soft lumps with a few empty pockets
 const f=(x,y)=>.55*noise(x*2.1+3,y*1.5,1)+.32*noise(x*5.2,y*4.4,5)+.16*noise(x*12,y*11,8),dep=(x,y,w)=>{const e=f(x,y);return Math.min(.9*Math.sqrt(Math.max(0,w*w-x*x)),.16-.42*e+1.1*smooth(-.2,-.5,e))};
 g.add(mesh(surface(150,44,(u,v)=>{const y=H*lerp(.052,.968,u),w=wall(sr,y),x=(v-.5)*2*w,b=xz(y,0,0);return[b[0]+x,y,-Math.max(.015,dep(x,y,w))]},(u,v,p)=>C('#f1e0bd').clone().multiplyScalar(clamp(1.04+p[2]*.95,.25,1))),vertexMat({roughness:1}),'cut'));
 for(let i=0;i<2600;i++){const y=H*(.06+.9*rn()),w=wall(sr,y),x=(rn()*2-1)*w*.97,z=dep(x,y,w);if(z>.5&&rn()<.8)continue;const l=.12+rn()*.26;d.set((rn()-.5)*1.6,(rn()-.5)*1.6,(rn()-.5)*.9).normalize();if(Math.abs(x+d.x*l*.5)>w)continue;q.setFromUnitVectors(up,d);L.push({m:new THREE.Matrix4().compose(new THREE.Vector3(x,y,-z+.03),q.clone(),new THREE.Vector3(.016,l,.016)),c:C('#fbeed2').clone().multiplyScalar(clamp(1.06-z*.9,.3,1)*(.86+.14*rn()))})}
 const th=instanced(geo,mat({roughness:1}),'cut',L);th.userData.noshadow=1;g.add(th)};
const darkTube=g=>g.traverse(m=>{if(m.isMesh&&m.userData.part==='cut'&&m.geometry.attributes.position.count===121*33){const k=m.geometry.attributes.color;for(let i=0;i<k.count;i++){const s=lerp(.85,.3,Math.pow(Math.sin((i%33)/32*Math.PI),.7));k.setXYZ(i,k.getX(i)*s,k.getY(i)*s*.92,k.getZ(i)*s*.78)}}});

// ---- press the pores: a fingertip touches, lifts, and the mark comes up at its own pace (12 s loop) ----
const press=(color,t0,t1,es,en)=>({of:'_press',es,en,animated:true,poster:9,sway:true,build:({buildOne,resolve,ghost})=>{const G=new THREE.Group(),g=buildOne(resolve('_press'),{}),X=2.35,Z=2.1,P=[];let hitY=0,best=9;ghost(g,['under','stem']);G.add(g);const capY=g.children[0].position.y;
 g.traverse(m=>{if(m.isMesh&&m.userData.part==='under'){const p=m.geometry.attributes.position,k=m.geometry.attributes.color,b=k.array.slice(),e=b.slice();for(let i=0;i<p.count;i++){const x=p.getX(i)-X,z=p.getZ(i)-Z,u=(x*.8+z*.6)/1.12,v=(-x*.6+z*.8)/.88,d=Math.hypot(u,v),n=.16*noise(p.getX(i)*1.6,p.getZ(i)*1.6,3)+.08*noise(p.getX(i)*5,p.getZ(i)*5,8);if(d<best){best=d;hitY=p.getY(i)+capY}const w=1-smooth(.62,1.08,d+n),dent=1-.1*w;const c=color?new THREE.Color(b[i*3],b[i*3+1],b[i*3+2]).lerp(C(color),w*(.93+.3*n)):new THREE.Color(b[i*3]*dent,b[i*3+1]*dent,b[i*3+2]*dent);e.set([c.r,c.g,c.b],i*3)}P.push({k,b,e})}});
 const F=new THREE.Group(),tip=mesh(new THREE.CapsuleGeometry(.8,4.4,10,24),mat(),'prop'),nail=mesh(new THREE.SphereGeometry(.5,20,12),mat(),'prop');tip.position.y=-3;nail.scale.set(1.05,1.25,.3);nail.position.set(0,-.75,.72);F.add(tip,nail);ghost(F,[]);F.traverse(o=>o.userData.nobox=1);F.quaternion.setFromEuler(new THREE.Euler(-.95,.25,.5));G.add(F);
 const c0=new THREE.Vector3(X,hitY-.55,Z),away=new THREE.Vector3(1.6,-3.4,3);let last=-1;
 G.userData.tick=t=>{t%=12;const a=smooth(.2,1.1,t)*(1-smooth(1.7,2.5,t)),s=(color?smooth(t0,t1,t):smooth(1,1.2,t))*(1-smooth(11.2,11.9,t));F.visible=a>.01;F.position.copy(c0).addScaledVector(away,1-a);if(s!==last){last=s;for(const q of P){const n=q.k.array;for(let i=0;i<n.length;i++)n[i]=q.b[i]+(q.e[i]-q.b[i])*s;q.k.needsUpdate=true}}};
 G.userData.anchor=g.userData.anchor;return G}});

// ---- torn veil hanging from the margin ----
const shreds=(g,s)=>{const M=capModel(s),R=M.R,rn=rng(12),cap=g.children[0];let a=.1;while(a<6.2){const w=(.09+.2*rn()),L=(.4+.75*rn())*(rn()<.25?.45:1),sd=rn()*40,lean=(rn()-.5)*.5;const f=(u,v)=>{const x=(v-.5)*2,wd=1-.36*Math.pow(u,1.5)*(1+.5*noise(u*4+sd,1,1)),len=L*(1-.1*Math.pow(Math.abs(x),3)+.6*noise(v*4.5+sd,3,2)+.3*noise(v*11+sd,7,2)),aa=a+w/2+x*w/2*wd+lean*w*u*u,p=M.map(.992,M.top(1)-.02*R,aa),k=1-(.02+.05*u*u)*1.6+.025*noise(aa*22,u*3,sd);return[p[0]*k,p[1]-len*u,p[2]*k]};
 const m=mesh(surface(14,14,f,(u,v)=>C('#f7eed8').clone().multiplyScalar(1-.1*u+.09*noise(v*9+sd,u*2,1))),vertexMat({roughness:.95}),'surf');cap.add(m);a+=w+(rn()<.35?.22:.03)*(.5+rn())}};

const S={
// ---- main stem colour: whole stem, cap and gills ghosted ----
'_stemc':{of:'_base',focus:['stem'],view:'stem',cam:cam(18,1,[0,4,0],4.5),cap:{d:8.6},stem:{h:7.6,d:[[0,3.5],[.15,3.4],[.5,2.95],[1,2.7]],lumpy:.05}},
'stemcol/white':{...col('#e9e1d0','#f3eee2','#f8f5ec'),es:'Pie blanco o crema claro',en:'White to pale cream stem'},
'stemcol/yellow':{...col('#cf9f2e','#e2b93c','#ebca58'),es:'Pie amarillo',en:'Yellow stem'},
'stemcol/orange':{...col('#c66c22','#db8432','#e39a4e'),es:'Pie naranja',en:'Orange stem'},
'stemcol/red':{...col('#8f261f','#ab3227','#ba4433'),es:'Pie rojo',en:'Red stem'},
'stemcol/brown':{...col('#64401f','#80532f','#946640'),es:'Pie marrón',en:'Brown stem'},
'stemcol/grey':{...col('#6d6a66','#8b8883','#a09d97'),es:'Pie gris',en:'Grey stem'},

// ---- how the colour runs along the stem ----
'_tone':{of:'_stemc',stem:{color:'#c39a6c'}},
'stemtone/even':{of:'_tone',es:'Mismo color de arriba abajo',en:'Same colour from top to bottom'},
'stemtone/paletop':{of:'_tone',stem:{color:[[0,'#b98d5e'],[.55,'#c39a6c'],[.78,'#e9d8b8'],[1,'#f6eedb']]},es:'Más claro arriba, junto al sombrero',en:'Paler at the top, next to the cap'},
'stemtone/darkfoot':{of:'_tone',stem:{color:[[0,'#3d2415'],[.2,'#53321e'],[.42,'#c39a6c'],[1,'#c39a6c']]},es:'Base más oscura o de otro color',en:'Foot darker or another colour'},
'stemtone/dots':{of:'_tone',stem:{surf:{type:'dots',color:'#9a2f22',nx:42,ny:38,strength:.95}},es:'Puntitos o estrías de otro color',en:'Fine dots or streaks of another colour'},

// ---- stem cut lengthwise ----
'_core':{of:'_bruise',focus:['cut','stem'],cam:cam(0,3,[0,3.55,0],3.9),stem:{h:6.6,d:[[0,3.2],[.12,3.3],[.4,3.05],[1,2.8]],color:'#c39a6c'}},
'core/solid':{of:'_core',es:'Macizo: carne firme hasta el centro',en:'Solid: firm flesh right to the middle'},
'core/stuffed':{of:'_core',sway:true,build:({buildOne,resolve,ghost})=>{const g=buildOne({...resolve('_core'),flesh:{color:'#fbf7ec',hollow:.52,roundEnds:true}},{cut:1});darkTube(g);pith(g);ghost(g,['cut','stem']);return g},es:'Relleno: médula floja como algodón',en:'Stuffed: loose pith like cotton wool'},
'core/hollow':{of:'_core',sway:true,build:({buildOne,resolve,ghost})=>{const g=buildOne({...resolve('_core'),flesh:{color:'#fbf7ec',hollow:.52,roundEnds:true}},{cut:1});darkTube(g);ghost(g,['cut','stem']);return g},es:'Hueco: un tubo vacío por dentro',en:'Hollow: an empty tube inside'},

// ---- pores pressed, then waiting ----
'_press':{of:'_pore',under:{color:[[0,'#d9c766'],[1,'#d3c164']],perCm:4}},
'press/none':press(null,0,1,'Nada: sigue igual tras esperar','Nothing: still the same after waiting'),
'press/fast':press('#173c5c',1.15,2.3,'Azul oscuro al instante','Dark blue at once'),
'press/slow':press('#4a8580',3,8.2,'Verde azulado, poco a poco','Blue-green, little by little'),
'press/brown':press('#83502a',2.4,6,'La marca se vuelve marrón','The mark turns brown'),

// ---- cap margin ----
'_edge':{of:'_base',focus:['cap','under','surf'],view:'cap',cam:cam(14,-20,[0,7.75,3.4],2.85),cap:{d:9,seg:360,profile:[[0,.6],[.25,.585],[.5,.52],[.72,.4],[.88,.235],[.96,.1],[1,0]],wave:0,lobe:.015,color:[[0,'#9f7449'],[.6,'#b08355'],[1,'#ba8f61']]},under:{depth:.14,n:80}},
'edge/plain':{of:'_edge',es:'Borde liso y recto',en:'Plain, straight edge'},
'edge/inroll':{of:'_edge',cap:{curl:.135,rimColor:'#e2c79c'},es:'Borde enrollado hacia dentro',en:'Edge rolled inwards'},
'edge/lines':{of:'_edge',cap:{striate:110,striateDepth:.012,striateFrom:.78,striateColor:'#6d4828',striateAmount:.75,seg:1000},es:'Surcos finos en el borde, como un peine',en:'Fine grooves at the edge, like a comb'},
'edge/bits':{of:'_edge',build:({buildOne,resolve,ghost})=>{const s=resolve('_edge'),g=buildOne(s,{});shreds(g,s);ghost(g,['cap','under','surf']);return g},es:'Restos de velo colgando del borde',en:'Shreds of veil hanging from the edge'},

// ---- gill spacing ----
'_gap':{of:'_gill',under:{color:[[0,'#d9c39a'],[1,'#e0cda8']],edge:'#fbf3de',depth:.12}},
'gap/crowd':{of:'_gap',under:{n:100,width:.0045},es:'Muy juntas: casi no hay hueco',en:'Very close: hardly any gap'},
'gap/wide':{of:'_gap',under:{n:18,width:.017,tiers:1},es:'Muy separadas: huecos anchos',en:'Widely spaced: broad gaps'},
'gap/fork':{of:'_gap',under:{n:40,width:.0125,depth:.075,forks:1},es:'Se bifurcan en Y hacia el borde',en:'They fork like a Y towards the edge'}
};
for(const k in S){const p=S[S[k].of];if(p?.view&&!S[k].view)S[k].view=p.view}
for(const k in S)if(!S[k].view)S[k].view={_core:'cut',_press:'under',_gap:'under'}[k]||{core:'cut',press:'under',gap:'under'}[k.split('/')[0]];
const F='https://www.first-nature.com/fungi/';S['press/fast'].src=[F+'neoboletus-luridiformis.php'];S['stemtone/dots'].src=[F+'neoboletus-luridiformis.php'];S['press/slow'].src=[F+'imleria-badia.php'];S['gap/fork'].src=[F+'hygrophoropsis-aurantiaca.php'];
export default S;
