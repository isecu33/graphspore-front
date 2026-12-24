// Pictures for the answers of: under, form, inside, on, tree, grow, season, size, seat, smell.
import './specs-options-b-extra.js';
const NEUTRAL={of:'_base'},U={view:'under',focus:['under','stem'],cam:{az:16,el:-38,at:[0,8.4,0],r:[4.6,4.1]}},F={view:'stem',cam:{az:22,el:-3,at:[0,5.4,0],r:[5,6]}};
const BASE={cap:{d:9,shape:'convex',color:'#b98f63',gloss:.2},stem:{h:9,d:[[0,1.9],[.2,1.6],[1,1.4]]}};
// egg: the closed mushroom inside, drawn on the cut face
const arc=(rx,ry,y,a,b,n=18)=>[...Array(n+1)].map((_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return[rx*Math.cos(t),y+ry*Math.sin(t)]});
const lam=[...Array(9)].map((_,i)=>{const t=i/8,x=1.02+t*1.35,y0=3.02+.5*t*t-.05,y1=4.5-.75*t*t;return{pts:[[x-.025,y0],[x+.025,y0],[x+.03,y1],[x-.02,y1]],mirror:true,color:'#b9966d'}});
const EGG={kind:'egg',egg:{d:7.4,h:9,color:[[0,'#c9b998'],[.22,'#e2d8c2'],[1,'#efe8d8']],lumpy:.05,pear:.14},flesh:{color:'#fbf8ef'},layers:[{x:0,y:4.45,rx:3.0,ry:3.8,color:'#e4d8bf'},{pts:[...arc(2.75,3.3,4.2,-14,194)],color:'#a97d50'},{pts:[...arc(2.58,3.12,4.2,-12,192)],color:'#fbf6ea'},{pts:[[.8,3.0],[1.6,3.1],[2.5,3.6],[2.4,3.95],[1.7,4.25],[.8,4.5]],mirror:true,color:'#ead6b5'},...lam,{pts:[[-.82,5.2],[-.85,3],[-1.15,1.6],[-1.3,.95],[-.7,.62],[.7,.62],[1.3,.95],[1.15,1.6],[.85,3],[.82,5.2]],color:'#f3e8d0'}]};
const HEAD={kind:'head',view:'stem',cam:{az:0,el:5,at:[0,5.6,0],r:[4.6,6]},cut:1,sway:true,head:{h:7.4,d:6.4,y:3.6,kind:'pits',color:'#cfa869',deep:'#6b4826',scale:.8,amp:.45},stem:{h:4,d:[[0,3.6],[.4,3],[1,3.1]],color:'#f0e4c8'},flesh:{color:'#f8f1de',inner:'#e2d2ae',wall:.42}};
const S={view:'stem',cam:{az:18,el:14,at:[0,4.1,0],r:[7.7,7.6]}},T={view:'stem',cam:{az:14,el:7,at:[0,11,0],r:[11,13.6]}};
const W={view:'stem',cam:{az:12,el:15,at:[0,4.9,0],r:[8.4,8]}};
const size=(d,es,en)=>({view:'stem',cam:{az:0,el:3,at:[12.5,10.8,0],r:[13.6,14.3]},sway:true,es,en,build:({THREE,buildOne,PROPS,resolve})=>{const g=new THREE.Group(),b=resolve('_base'),m=buildOne({...b,cap:{...b.cap,d},stem:{...b.stem,h:d*.8,d:[[0,d*.21],[.2,d*.178],[1,d*.156]]}});m.position.x=d/2;const r=PROPS.scale({len:25});r.position.z=d*.12;g.add(m,r);g.userData.anchor={stem:[12.5,9.6,0,13]};return g}});
// the ghost mushroom stands on the left, the thing it smells of on the right
const smell=(t,es,en,x=4,scale=.9,extra)=>({es,en,view:'stem',cam:{az:0,el:12,at:[.4,4.8,0],r:[8.5,6.6]},sway:true,build:({THREE,buildOne,PROPS,resolve,ghost})=>{const g=new THREE.Group(),m=buildOne(resolve('_base'));ghost(m,[]);m.position.set(t?-3.9:.4,0,t?-1.5:0);g.add(m);if(t){const o=PROPS[t]({});o.position.set(x,0,.5);o.scale.setScalar(scale);g.add(o)}g.userData.anchor={stem:[.4,5,0,8]};return g}});
const tuft=(n,seed)=>{const L=[];for(let i=0;i<n;i++){const ring=i<5?0:1,a=ring?(i-5)/(n-5)*6.283+.35:i/5*6.283,s=(ring?.62:.8)*(.88+.22*((i*seed)%5)/4);L.push({x:Math.cos(a)*(ring?.75:.42),z:-Math.sin(a)*(ring?.75:.42),s,ry:a,with:{seed:i+2,stem:{bend:ring?.5:.27}}})}return L};
export default {
'under/gills':{...NEUTRAL,...U,under:{n:34,color:'#cdb88f',edge:'#fffaf0',width:.012,depth:.16,flat:.3},es:'Láminas: hojas finas y separadas',en:'Gills: thin separate blades'},
'under/ridges':{...NEUTRAL,...U,under:{type:'ridges',attach:'down',n:13,depth:.07,run:.34,color:'#eedfbd'},es:'Pliegues: romos, bajos y bifurcados',en:'Ridges: blunt, shallow and forked'},
'under/pores':{...NEUTRAL,...U,under:{type:'pores',perCm:4.2,depth:.12,color:'#eedfbd'},es:'Poros: esponja de agujeros diminutos',en:'Pores: a sponge of tiny holes'},
'under/pits':{kind:'head',...F,head:{h:7.6,d:6.8,y:3.2,kind:'pits',color:'#d6b176',deep:'#5a3a1d',scale:.98,amp:.5},stem:{h:3.8,d:[[0,3.2],[.4,2.5],[1,2.6]],color:'#f1e5ca'},flesh:{hollow:'one',color:'#f7edd4',wall:.28},es:'Panal: hoyos hundidos por toda la cabeza',en:'Honeycomb: sunken pits all over the head'},
'under/brain':{kind:'head',...F,head:{h:6.8,d:8.8,y:3.2,kind:'brain',color:'#94502f',deep:'#34160c',scale:.72,round:1,amp:1.05,lobes:.28,profile:[[0,.45],[.1,.78],[.35,1],[.62,.95],[.84,.68],[.95,.36],[1,0]]},stem:{h:3.8,d:[[0,3],[.4,2.6],[1,2.8]],color:'#ecdcc0',lumpy:.3},flesh:{color:'#f3e4cc',wall:.25,chambers:[{x:-1.7,y:6.2,rx:.9,ry:1.2},{x:1.6,y:6.5,rx:1,ry:1.1},{x:0,y:7.2,rx:.6,ry:.8},{x:-.4,y:4.4,rx:.45,ry:.9},{x:.5,y:2.2,rx:.45,ry:1}]},es:'Cerebro: pliegues y lóbulos, sin hoyos',en:'Brain-like: folds and lobes, no pits'},
'under/club':{kind:'clubs',view:'all',cam:{az:12,el:8,at:[0,5.2,0],r:[4.9,5.2]},rough:.7,color:[[0,'#efe0c0'],[.35,'#d8ac68'],[1,'#c98f45']],clubs:[{p:[[0,-.1,0],[-.1,2,0],[.1,5.5,.2],[0,10.2,.1]],r:[1,.72,.68,.42]},{p:[[-.3,.1,.1],[-1.2,2.4,.3],[-1.9,5,.5],[-1.8,8.3,.4]],r:[.8,.62,.6,.38]},{p:[[.3,.1,.1],[1.3,2.2,.4],[2.3,4.6,.7],[2.4,7.6,.5]],r:[.8,.62,.58,.36]},{p:[[-1.75,4.4,.5],[-2.7,5.4,.9],[-3.3,6.6,.9]],r:[.5,.45,.3]},{p:[[2.1,4,.6],[3.1,4.9,.4],[3.6,6.3,.2]],r:[.48,.44,.28]},{p:[[0,6,.2],[.8,7.2,-.3],[1.2,8.9,-.5]],r:[.55,.46,.3]},{p:[[.3,.1,.5],[.8,1.8,1.5],[1,5.2,1.9]],r:[.7,.5,.3]},{p:[[-.2,.1,-.4],[-.8,2.4,-1.5],[-.7,6.4,-2]],r:[.7,.55,.34]}],es:'Dedos o astas, sin sombrero',en:'Fingers or antlers, no cap at all'},
'under/ball':{...EGG,props:[{t:'threads'}],view:'all',cam:{az:14,el:8,at:[0,4.3,0],r:[4.4,4.5]},es:'Bola o huevo cerrado: ábrelo por la mitad',en:'Closed ball or egg: slice it in half'},
'form/cap':{...NEUTRAL,...F,es:'Sombrero sobre un pie',en:'A cap on a stem'},
'form/pits':{of:'under/pits',view:'stem',es:'Cabeza con hoyos de panal',en:'Head with honeycomb pits'},
'form/brain':{of:'under/brain',view:'stem',es:'Cabeza arrugada como un cerebro',en:'Head folded like a brain'},
'form/club':{of:'under/club',es:'Dedos o astas, sin sombrero',en:'Fingers or antlers, no cap'},
'form/ball':{of:'under/ball',es:'Bola o huevo cerrado, sin pie visible',en:'Closed ball or egg, no stem visible'},
'inside/hollow':{...HEAD,flesh:{...HEAD.flesh,hollow:'one'},es:'Un solo hueco, de la cabeza al pie',en:'One hollow, from head down to stem'},
'inside/chambers':{...HEAD,flesh:{...HEAD.flesh,chambers:[{x:-1.55,y:6.6,rx:.62,ry:1.25},{x:-.2,y:8.9,rx:.8,ry:.62},{x:1.45,y:7.7,rx:.72,ry:.85},{x:.1,y:6.7,rx:.55,ry:.95},{x:1.5,y:5.5,rx:.6,ry:.72},{x:-.25,y:4.6,rx:.62,ry:.6},{x:-.6,y:2.3,rx:.36,ry:1.15},{x:.55,y:2.1,rx:.4,ry:1.2}]},es:'Varias cámaras separadas por tabiques',en:'Several chambers with walls between'},
'inside/solid':{...HEAD,es:'Macizo: carne sin ningún hueco claro',en:'Solid: flesh with no clear hollow'},
'on/soil':{...NEUTRAL,...S,props:[{t:'leafbed',r:7.6,n:74}],es:'Suelo de bosque con hojarasca',en:'Woodland soil with fallen leaves'},
'on/grass':{...NEUTRAL,...S,props:[{t:'grass',r:7.6,n:1500,h:3}],es:'Entre la hierba',en:'In grass'},
'on/wood':{...NEUTRAL,...S,props:[{t:'barklog',r:2.55,len:12.6,rot:[0,-.5,0]}],es:'Sobre madera: tronco, tocón o rama',en:'On wood: trunk, stump or branch'},
'tree/broad':{...NEUTRAL,...T,build:tree('broadleaf'),es:'Árbol de hoja ancha',en:'Broadleaf tree'},
'tree/conifer':{...NEUTRAL,...T,build:tree('conifer'),es:'Conífera: agujas y porte cónico',en:'Conifer: needles and a pointed shape'},
'tree/none':{...NEUTRAL,...T,build:tree(null),es:'Terreno abierto, sin árboles cerca',en:'Open ground, no trees nearby'},
'grow/single':{...NEUTRAL,view:'stem',cam:{az:0,el:11,at:[0,3.2,0],r:[8.4,5.6]},props:[{t:'soil',r:8.6,litter:'none'}],build:group([[-5.3,-.6,.56,1],[.2,1.6,.6,2],[5.3,-1.2,.52,3]]),es:'Separadas, cada una con su propio pie',en:'Apart, each with its own foot'},
'grow/clump':{...NEUTRAL,view:'stem',cam:{az:0,el:11,at:[0,3.2,0],r:[8.4,5.6]},props:[{t:'soil',r:8.6,litter:'none'}],build:group(null),es:'Mata apretada, pies unidos en la base',en:'Tight tuft, stems joined at the base'},
'season/spring':{...NEUTRAL,...W,props:[{t:'grass',r:7.8,n:1000,h:2.2,color:'#86bf45'},{t:'daisy',at:[-5,0,2.6],h:4.6,bend:-.4},{t:'daisy',at:[-3.4,0,4.6],h:3.1,ry:.4},{t:'daisy',at:[5.6,0,1.2],h:5.4,ry:-.3},{t:'daisy',at:[-6.2,0,-1],h:6,ry:.3},{t:'crocus',at:[3.6,0,4],h:1.9},{t:'crocus',at:[5.2,0,3.2],h:1.6,color:'#e8b820'},{t:'crocus',at:[2.1,0,5.3],h:1.5,color:'#9a6bca'},{t:'crocus',at:[-5.6,0,4.6],h:1.6}],es:'Primavera: hierba nueva y flores',en:'Spring: fresh green and flowers'},
'season/summer':{...NEUTRAL,...W,props:[{t:'grass',r:7.8,n:1000,h:2.6,color:'#cfaa55',soil:'#b08d58'},{t:'ears',n:20,h:9}],es:'Verano: hierba seca por el sol',en:'Summer: grass dried by the sun'},
'season/autumn':{...NEUTRAL,...W,props:[{t:'leafbed',r:7.8,n:60,maple:46,size:2.6,clear:1.5,colors:['#c9701c','#a8481c','#d99a26','#8a4a22','#b85a1c'],mapleColors:['#c8321a','#e07a1c','#e3ae2a','#a82c1a']}],es:'Otoño: hojas caídas',en:'Autumn: fallen leaves'},
'season/winter':{...NEUTRAL,...W,props:[{t:'snow',r:7.8},{t:'snowcap',of:BASE}],es:'Invierno: nieve y ramas desnudas',en:'Winter: snow and bare twigs'},
'season/rainy':{...NEUTRAL,...W,cap:{gloss:.7},props:[{t:'jungle',r:7.8}],es:'Época de lluvias en el trópico',en:'Rainy season in the tropics'},
'size/s':size(3.5,'Sombrero de menos de 5 cm (aquí 3,5)','Cap under 5 cm (3.5 shown)'),
'size/m':size(7.5,'Sombrero de 5 a 10 cm (aquí 7,5)','Cap 5 to 10 cm (7.5 shown)'),
'size/l':size(15,'Sombrero de 10 a 20 cm (aquí 15)','Cap 10 to 20 cm (15 shown)'),
'size/xl':size(24,'Sombrero de más de 20 cm (aquí 24)','Cap over 20 cm (24 shown)'),
'seat/mid':{...NEUTRAL,view:'stem',cam:{az:12,el:-14,at:[0,4,0],r:[5.4,4.6]},stem:{h:6},es:'El pie nace en el centro del sombrero',en:'Stem joins the middle of the cap'},
'seat/side':{...NEUTRAL,view:'stem',cam:{az:12,el:-14,at:[-3,4,0],r:[5.4,4.6]},cap:{d:14.5,ecc:.88,thick:.13,profile:[[0,.12],[.2,.15],[.5,.16],[.8,.1],[1,0]]},stem:{h:6},es:'El pie nace en un borde del sombrero',en:'Stem joins the edge of the cap'},
'smell/none':smell(null,'Sin olor especial, solo a seta','Nothing special, just mushroomy'),
'smell/ink':smell('ink','Tinta u hospital','Ink or hospital',4.2,1),
'smell/flour':smell('flour','Harina','Flour or meal',4.2,.9),
'smell/fruit':smell('apricot','Fruta, como el albaricoque','Fruit, like apricot',4.2,.88),
'smell/radish':smell('radish','Rábano','Radish',4.3,.66),
'smell/spice':smell('cinnamon','Especias, como la canela','Spice, like cinnamon',4.1,.82),
'smell/foul':smell('rotten','Dulzón desagradable o podrido','Sickly or rotten',3.9,.84)
};
function tree(t){return({THREE,buildOne,PROPS,resolve})=>{const g=new THREE.Group(),gr=PROPS.grass({r:21,n:t?2200:4200,h:t?1.3:3.2,clear:2,color:t==='conifer'?'#6f8a48':'#79a548'});gr.scale.setScalar(.5);g.add(gr);if(t){const o=PROPS[t]({});o.position.set(1.2,0,-2.5);g.add(o)}if(!t)for(const[x,z,h]of[[3,3,2],[5.5,-2,2.4],[-6,1,2.2],[1,-5,2.4],[6.5,3.5,1.8],[-2,-3,2.2],[-.5,6.5,1.6]]){const o=PROPS.daisy({h:h*1.8,ry:x});o.position.set(x,0,z);o.scale.setScalar(.55);g.add(o)}if(t==='conifer'){const c=PROPS.cones({});c.scale.setScalar(.8);g.add(c)}const m=buildOne(resolve('_base'));m.scale.setScalar(.55);m.position.set(-3.6,0,6.6);g.add(m);g.userData.anchor={stem:[0,11.6,0,12]};return g}}
function group(l){return({THREE,buildOne,resolve})=>{const g=new THREE.Group(),b=resolve('_base');for(const q of l?l.map(([x,z,s,i])=>({x,z,s,ry:i*2,with:{seed:i,stem:{bend:.05}}})):tuft(12,3)){const m=buildOne({...b,...q.with,cap:{...b.cap,d:l?9:5.6},stem:{...b.stem,...q.with.stem}});m.position.set(q.x,0,q.z);m.scale.setScalar(q.s);m.rotation.y=q.ry;g.add(m)}g.userData.anchor={stem:[0,3.4,0,8]};return g}}
