// Neutral mushroom used as the base of the option models. Hidden ids start with "_".
import {THREE,mesh,mat,surface,vertexMat,C,noise,rng,clamp} from './kit.js';
// w,h: half size of the view in cm
const cam=(az,el,at,w,h=w)=>({az,el,at,w,h,r:[w,h]});
const FOOT=cam(18,3,[0,1.7,0],2.75),CUTJ=cam(0,3,[0,8.8,0],2.45),RING=cam(18,-5,[0,7.3,0],3.3),STEM=cam(18,3,[0,4.2,0],2.6),CUT=cam(0,4,[0,4.5,0],3.95),PORE=cam(16,-50,[1.1,6.9,1],3.2),SPONGE=cam(0,-3,[0,7.1,1],4.3),GILL=cam(16,-56,[.8,8.8,1],3.1),CAP=cam(20,30,[0,9.1,0],4.25),SURF=cam(20,40,[0,8.95,0],4.25);
const gill=color=>({of:'_gill',under:{color:color.map(([t,c])=>[t,'#'+C(c).clone().multiplyScalar(.86).getHexString()]),edge:'#'+C(color[1][1]).clone().multiplyScalar(1.12).getHexString()}});
const cap=(a,b,c,x)=>({of:'_cap',cap:{color:[[0,a],[.65,b],[1,c]],...x}});
const bruise=(stain,x)=>({of:'_bruise',animated:true,poster:4.6,flesh:{stain},...x});
const pore=(color,x)=>({of:'_pore',under:{color,...x}});

// ---- spore print on a half white, half black card, with the lifted cap as a ghost ----
const PRINT=new Map();
const printTex=(color)=>{if(PRINT.has(color))return PRINT.get(color);const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),rn=rng(5);
 g.fillStyle='#eaebeb';g.fillRect(0,0,S/2,S);g.fillStyle='#1a1b1d';g.fillRect(S/2,0,S/2,S);
 g.translate(S/2,S/2);const R=S*.405,r0=R*.17,n=84,k=C(color),col=(m,a)=>{const q=k.clone().multiplyScalar(m).convertLinearToSRGB();return`rgba(${Math.min(255,q.r*255)|0},${Math.min(255,q.g*255)|0},${Math.min(255,q.b*255)|0},${a})`};
 // thin powder everywhere under the cap, thick powder in rays between the gills
 g.beginPath();g.arc(0,0,R,0,7);g.arc(0,0,r0,0,7,true);g.fillStyle=col(.9,.5);g.fill('evenodd');
 for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2+(rn()-.5)*.008,s=i%2?R*(.42+rn()*.2):r0,e=R*(.985+rn()*.03),w0=Math.PI*2*s/(n*(i%2?2:1))*.6,w1=Math.PI*2*R/(n*2)*.66;g.save();g.rotate(a);for(const[m,al,f]of[[.94,.55,1.15],[1,.92,.8],[1.12,.55,.35]]){g.beginPath();g.moveTo(s,-w0*f/2);g.lineTo(e,-w1*f/2);g.lineTo(e,w1*f/2);g.lineTo(s,w0*f/2);g.closePath();g.fillStyle=col(m,al);g.fill()}g.restore()}
 for(let i=0;i<9000;i++){const a=rn()*7,r=R*(.17+.86*Math.sqrt(rn()));g.fillStyle=col(.78+rn()*.5,.5);g.fillRect(r*Math.cos(a),r*Math.sin(a),2,2)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;PRINT.set(color,t);return t};
const spore=(color,es,en)=>({es,en,view:'all',sway:true,cam:cam(0,56,[0,1.1,-.9],5.1),build:({buildOne,resolve,ghost})=>{const G=new THREE.Group(),card=mesh(new THREE.BoxGeometry(10.4,.1,10.4),[0,1,2,3,4,5].map(i=>i===2?new THREE.MeshBasicMaterial({map:printTex(color)}):mat({color:'#8b8e90',roughness:.9})),'prop');G.add(card);
 const m=buildOne({...resolve('_base'),stem:{h:.7,d:1.5,color:'#efe5cf'}},{});ghost(m,[]);m.position.set(0,3.3,-4.3);m.rotation.x=-.5;G.add(m);return G}});

// a scrap of leaf stuck to the cap: follows the surface of the cap group
const stuckLeaf=g=>{const capM=g.children[0].children[0],p=capM.geometry.attributes.position,V=[];for(let i=0;i<p.count;i++)V.push([p.getX(i),p.getY(i),p.getZ(i)]);const yAt=(x,z)=>{let a=0,w=0;for(const v of V){const d=(v[0]-x)**2+(v[2]-z)**2;if(d<.25){const k=1/(d+.004);a+=v[1]*k;w+=k}}return a/(w||1)};
 const L=3.1,W=.8,th=.75,ox=.1,oz=1.75,geo=surface(18,8,(u,v)=>{const s=(u-.5)*L,t=(v-.5)*2*W*Math.sin(Math.PI*clamp(u*.93+.035))*(1+.12*Math.sin(u*38)),x=ox+s*Math.cos(th)-t*Math.sin(th),z=oz-s*Math.sin(th)-t*Math.cos(th);return[x,yAt(x,z)+.05+.1*Math.max(0,u-.8)*5*(u>.8?1:0)*(u-.8)*5+.03*Math.abs(v-.5)*2,z]},(u,v)=>{const vein=Math.abs(v-.5)<.07||Math.abs(((u*7+Math.abs(v-.5)*1.6)%1)-.5)<.07;return C(vein?'#b98a4a':'#7b4a20').multiplyScalar(1+.25*noise(u*9,v*6,2))});
 const m=mesh(geo,vertexMat({roughness:.55}),'prop');m.userData.real=1;g.children[0].add(m)};

// milk beads on the cut gills: some on the blade, most hanging from its edge
const milk=color=>({of:'_bruise',cut:null,sway:true,build:({buildOne,resolve})=>{const g=buildOne(resolve('_bruise'),{cut:1}),cap=g.children[0],rn=rng(11),geo=new THREE.SphereGeometry(.5,16,12),m=mat({color,roughness:.1}),gp=geo.attributes.position;for(let i=0;i<gp.count;i++){const y=gp.getY(i),k=y>0?1-1.1*y*y*1.6:1;gp.setXYZ(i,gp.getX(i)*k,y,gp.getZ(i)*k)}geo.computeVertexNormals();for(const f of cap.children.filter(o=>o.userData.part==='cut'&&o.geometry.attributes.position.count===287)){const p=f.geometry.attributes.position;for(const[i,j,z]of[[6,6,.18],[10,6,.32],[13,3,.17],[16,6,.24],[20,6,.4],[21,2,.2],[25,6,.22],[27,4,.24],[29,6,.36],[34,6,.24],[36,3,.17]]){const k=i*7+j,q=z*(.85+rn()*.35),d=mesh(geo,m,'drops');d.position.set(p.getX(k),p.getY(k)-(j===6?q*.38:0),p.getZ(k)+q*.22);d.scale.set(q,q*(j===6?1.4:1.15),q*.9);cap.add(d)}}return g}});

const S={
'_base':{cap:{d:9,profile:[[0,.5],[.2,.485],[.45,.425],[.68,.31],[.86,.155],[.96,.045],[1,0]],color:[[0,'#9f7449'],[.6,'#b58b5f'],[1,'#cdab80']],gloss:.18,mottle:.12,lobe:.035,wave:.018,rim:.02},under:{type:'gills',color:[[0,'#eee2c8'],[1,'#f6eedb']],attach:'attached',n:64},stem:{h:9,d:[[0,1.95],[.1,1.95],[.3,1.66],[1,1.45]],color:[[0,'#e3d3b4'],[.3,'#ece0c8'],[1,'#f2e9d6']],lumpy:.05},flesh:{color:'#faf5e8'}},

// ---- foot ----
'_foot':{of:'_base',focus:['base','stem'],view:'base',cam:FOOT},
'base/sac':{of:'_foot',base:{type:'sac',h:.29,r:1.5,color:'#f6f0e0',ragged:.34,flare:.18,seed:2},es:'Bolsa suelta que envuelve el pie',en:'Loose bag wrapped around the foot'},
'base/rings':{of:'_foot',stem:{d:[[0,2.5],[.07,3],[.15,2.85],[.27,1.9],[.4,1.66],[1,1.45]]},base:{type:'rings',n:4,from:.1,to:.27,per:20,size:.2,color:'#f7f0dc'},es:'Bulbo con anillos de escamas',en:'Bulb with rings of scales'},
'base/plain':{of:'_foot',es:'Pie sencillo: ni bolsa ni escamas',en:'Plain foot: no bag, no scales'},
'base/root':{of:'_foot',stem:{h:13.5,d:[[0,.2],[.12,.4],[.22,.62],[.29,.95],[.35,1.45],[.4,1.78],[.45,1.86],[.55,1.68],[1,1.45]],lumpy:.12,color:[[0,'#a98d66'],[.3,'#cdb68f'],[.38,'#e3d3b4'],[1,'#f2e9d6']]},cam:cam(18,3,[0,3.75,0],2.75),es:'Raíz larga que sigue bajo tierra',en:'Long root going on into the ground'},

// ---- how the gills meet the stem ----
'_attach':{of:'_base',cut:1,focus:['cut','stem'],view:'cut',cam:CUTJ,cap:{thick:.2},under:{color:[[0,'#b87f58'],[1,'#c48c64']],depth:.17,n:76},stem:{h:9,d:[[0,1.7],[1,1.5]],lumpy:0},flesh:{color:'#fbf6ea'}},
'attach/free':{of:'_attach',under:{attach:'free',gap:.15},es:'Se quedan cortas: hueco junto al pie',en:'They stop short: a gap at the stem'},
'attach/attached':{of:'_attach',under:{notch:.03,flat:.75},es:'Tocan el pie, pero no bajan por él',en:'They touch the stem but do not run down'},
'attach/down':{of:'_attach',under:{attach:'down',run:.42,depth:.2},es:'Bajan por el pie',en:'They run down the stem'},

// ---- ring ----
'_ring':{of:'_base',focus:['ring','stem'],view:'ring',cam:RING,cap:{d:7.4},stem:{d:[[0,2],[.3,1.8],[1,1.6]]}},
'ring/ring':{of:'_ring',ring:{type:'skirt',y:.8,len:1.05,color:'#f6efdc',edge:'#e6d3a4'},es:'Anillo o falda alrededor del pie',en:'Ring or skirt around the stem'},
'ring/web':{of:'_ring',ring:{type:'web',y:.76,n:620,torn:.12,color:'#dcc4a0'},stem:{stain:{y0:.725,y1:.775,color:'#b5703a',amount:.55}},es:'Hilos de telaraña del borde al pie',en:'Cobweb threads from edge to stem'},
'ring/none':{of:'_ring',es:'Pie limpio, sin anillo ni hilos',en:'Bare stem, no ring or threads'},

// ---- stem surface ----
'_stem':{of:'_base',focus:['stem'],view:'stem',cam:STEM,stem:{h:9,d:[[0,2.9],[.15,2.75],[.5,2.4],[1,2.15]],lumpy:.04}},
'stem/smooth':{of:'_stem',es:'Lisa, sin dibujo ni escamas',en:'Smooth, no pattern or scales'},
'stem/fibrous':{of:'_stem',stem:{surf:{type:'fibrous',color:'#a88257',strength:.85}},es:'Hilos finos a lo largo del pie',en:'Fine threads along the stem'},
'stem/scaly':{of:'_stem',stem:{scales:{n:420,size:.115,color:'#94694a',from:.02,to:.82,lift:1.1,long:1.5,down:false,bias:1.5}},es:'Escamas levantadas, más abajo',en:'Raised scales, most of all low down'},
'stem/snake':{of:'_stem',stem:{surf:{type:'snake',color:'#8b6544',n:13,strength:.9}},es:'Bandas en zigzag, como piel de serpiente',en:'Zigzag bands like snakeskin'},
'stem/net':{of:'_stem',stem:{color:[[0,'#cbb088'],[1,'#c6a97e']],surf:{type:'net',color:'#fbf4e2',nx:20,ny:14,fade:false}},es:'Red en relieve, como una media fina',en:'Raised net like a fine stocking'},
'stem/pits':{of:'_stem',stem:{color:[[0,'#e6bd8e'],[1,'#ecca9f']],surf:{type:'pits',color:'#cf7328',strength:.95}},es:'Hoyitos naranjas hundidos',en:'Small sunken orange pits'},

// ---- cut flesh and colour change ----
'_bruise':{of:'_base',cut:1,view:'cut',cam:CUT,cap:{d:8.6,thick:.34},under:{color:[[0,'#d3b48c'],[1,'#dcc09b']],depth:.2},stem:{h:6.6,d:[[0,2.7],[.12,2.75],[.4,2.3],[1,2.05]]},flesh:{color:'#fbf7ec'}},
'bruise/none':{of:'_bruise',es:'La carne se queda como estaba',en:'The flesh stays as it was'},
'bruise/yellow':bruise([{where:'foot',size:.3,color:'#f2cf1d',amount:.98},{where:'edge',color:'#eed75a',amount:.25},{where:'all',color:'#f6e58c',amount:.3}],{es:'Amarillo vivo, más fuerte en la base',en:'Bright yellow, strongest at the foot'}),
'bruise/blue':bruise([{where:'all',color:'#2f6b88',amount:.85}],{es:'Se vuelve azul',en:'Turns blue'}),
'bruise/green':bruise([{where:'all',color:'#8c9c72',amount:.3},{where:'edge',color:'#5f8060',amount:.85},{where:'spot',x:-.4,y:1.6,r:1.5,color:'#64865f',amount:.9},{where:'spot',x:1.6,y:7.4,r:1.5,color:'#64865f',amount:.85},{where:'spot',x:-2.2,y:7.2,r:1.1,color:'#6b8b66',amount:.8}],{es:'Manchas verdes donde se toca',en:'Green stains where it is handled'}),
'bruise/red':bruise([{where:'all',color:'#cf6a5c',amount:.72}],{es:'Se vuelve rosa o rojiza',en:'Turns pink or red'}),
'bruise/brown':bruise([{where:'all',color:'#94622f',amount:.95}],{es:'Se vuelve marrón',en:'Turns brown'}),
'bruise/omilk':{...milk('#dd5f16'),es:'Gotas de leche naranja en las láminas',en:'Drops of orange milk on the gills'},
'bruise/wmilk':{...milk('#ffffff'),es:'Gotas de leche blanca en las láminas',en:'Drops of white milk on the gills'},

// ---- pores ----
'_bol':{of:'_base',cap:{d:10,profile:null,shape:'bun',thick:.42,wave:.01},under:{type:'pores',attach:'attached',color:'#ece4cc',tubes:'#ece2c0',depth:.2,perCm:5},stem:{h:7,d:[[0,3.5],[.3,3.3],[1,2.7]]}},
'_pore':{of:'_bol',focus:['under','stem'],view:'under',cam:PORE,under:{perCm:4,depth:.07}},
'pore/white':{...pore([[0,'#efe8d8'],[1,'#f3eddf']]),es:'Poros blancos o crema',en:'White or cream pores'},
'pore/yellow':{...pore([[0,'#cdb84a'],[1,'#b9ab48']]),es:'Poros amarillos u oliva',en:'Yellow or olive pores'},
'pore/pink':{...pore([[0,'#dcb0a2'],[1,'#d3a093']]),es:'Poros rosados',en:'Pink pores'},
'pore/red':{...pore([[0,'#d9762f'],[.3,'#c4472a'],[1,'#b23327']]),es:'Poros rojos o anaranjados',en:'Red to orange pores'},

// ---- wedge out of the sponge ----
'_sponge':{of:'_bol',view:'cut',cam:SPONGE,sway:true,wedge:2.1,wedgeAt:-1.57,flesh:{color:'#fbf6e6'},under:{depth:.26},cap:{thick:.36}},
'sponge/pale':{of:'_sponge',under:{color:'#eee3b8',tubes:'#f0e6bf'},es:'Tubos pálidos de arriba abajo',en:'Tubes pale from top to bottom'},
'sponge/redyel':{of:'_sponge',under:{color:'#b93a26',tubes:'#dcc247'},es:'Tubos amarillos con boca roja',en:'Yellow tubes with red mouths'},
'sponge/pink':{of:'_sponge',animated:true,poster:4.6,under:{color:'#dba99c',tubes:'#efe5d2'},flesh:{stain:{where:'tube',color:'#d08f86',amount:.85}},es:'Los tubos se vuelven rosas',en:'The tubes turn pink'},

// ---- gill colours ----
'_gill':{of:'_base',focus:['under','stem'],view:'under',cam:GILL,under:{n:44,width:.011,depth:.12}},
'gill/white':{...gill([[0,'#fffaf0'],[1,'#fffcf4']]),es:'Láminas blancas o crema',en:'White or cream gills'},
'gill/yellow':{...gill([[0,'#dfbd4c'],[1,'#e7cb62']]),es:'Láminas amarillas',en:'Yellow gills'},
'gill/orange':{...gill([[0,'#d98236'],[1,'#e2934a']]),es:'Láminas naranjas',en:'Orange gills'},
'gill/pink':{...gill([[0,'#cf8f88'],[1,'#daa19a']]),es:'Láminas rosas',en:'Pink gills'},
'gill/green':{...gill([[0,'#93a06b'],[1,'#a9b17c']]),es:'Láminas verdosas',en:'Greenish gills'},
'gill/brown':{...gill([[0,'#a8703c'],[1,'#b57d48']]),es:'Láminas pardas u ocres',en:'Tan to rusty brown gills'},
'gill/choc':{...gill([[0,'#4b3127'],[1,'#57392d']]),es:'Láminas marrón oscuro a negro',en:'Dark brown to black gills'},

// ---- cap colours ----
'_cap':{of:'_base',focus:['cap'],view:'cap',cam:CAP,cap:{gloss:.25,mottle:.06,bump:.8}},
'cap/white':{...cap('#e6dcc5','#eee7d6','#f3ede0'),es:'Blanco o crema',en:'White or cream'},
'cap/yellow':{...cap('#d2a02c','#deb445','#e8c965'),es:'Amarillo',en:'Yellow'},
'cap/orange':{...cap('#c96a22','#d87f30','#e29a4e'),es:'Naranja',en:'Orange'},
'cap/red':{...cap('#96221a','#b02d1f','#c4482f'),es:'Rojo',en:'Red'},
'cap/pink':{...cap('#c08076','#d09a8e','#e0b7aa'),es:'Rosa o rosado',en:'Pink or pinkish'},
'cap/brown':{...cap('#6e4526','#8a5c35','#ad8152'),es:'Marrón o pardo',en:'Brown or tan'},
'cap/olive':{...cap('#5f5e30','#7c7b43','#a19f6b'),es:'Oliva o verdoso',en:'Olive or greenish'},
'cap/grey':{...cap('#4b4947','#6c6966','#918d87'),es:'Gris a negruzco',en:'Grey to blackish'},

// ---- cap surface ----
'_surf':{of:'_base',focus:['cap','surf'],view:'cap',cam:SURF,cap:{color:[[0,'#a97c50'],[.6,'#b88e62'],[1,'#c9a578']]}},
'surf/smooth':{of:'_surf',es:'Lisa, sin nada suelto',en:'Smooth, nothing loose on it'},
'surf/patches':{of:'_surf',cap:{surf:{type:'patches',n:48,size:.13,thick:.6,color:'#f6f0e0'}},es:'Restos claros que se desprenden',en:'Pale patches that lift off'},
'surf/scaly':{of:'_surf',cap:{color:[[0,'#7a4f2e'],[.16,'#a87d54'],[1,'#d8bd96']],surf:{type:'scales',n:300,size:.085,color:'#a0754c',center:'#6d4527',lift:.5,from:.1,wide:1.9}},es:'Escamas que son parte de la piel',en:'Scales that are part of the skin'},
'surf/woolly':{of:'_surf',cap:{surf:{type:'wool',n:3400,len:.19,edge:.72,from:.3,color:'#dcc09a'}},es:'Pelos de lana, sobre todo en el borde',en:'Woolly hairs, most of all at the edge'},
'_sticky':{of:'_surf',cap:{gloss:.95,bump:.15,zones:{n:5,color:'#94663a',strength:.42}}},
'surf/sticky':{of:'_sticky',sway:true,build:({buildOne,resolve,ghost})=>{const g=buildOne({...resolve('_sticky')},{});stuckLeaf(g);ghost(g,['cap','surf']);return g},es:'Brillante y pegajosa, o con anillos',en:'Shiny and tacky, or with rings of colour'},

// ---- spore print ----
'spore/white':spore('#f3e8cc','Esporada blanca o crema','White to cream print'),
'spore/pink':spore('#cf968a','Esporada rosada','Pinkish print'),
'spore/rust':spore('#a05a28','Esporada ocre a marrón óxido','Rusty to snuff-brown print'),
'spore/olive':spore('#77683a','Esporada pardo oliva','Olive-brown print'),
'spore/choc':spore('#55342f','Esporada chocolate o púrpura','Chocolate or purple-brown print'),
'spore/green':spore('#93a578','Esporada verde','Green print')
};
// 'of' does not pass the start view on, so copy it from the shared parent
for(const k in S){const p=S[S[k].of];if(p?.view&&!S[k].view)S[k].view=p.view}
export default S;
