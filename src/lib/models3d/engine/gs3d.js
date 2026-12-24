// GraphSpore 3D viewer. One WebGL context draws every view, so a grid of models is cheap on phones.
//   import {mount, has, list, info, preload} from './models3d/gs3d.js';
//   const v = mount(element, 'under/gills', {spin:true}); v.view('under'); v.cut(true); v.dispose();
import {THREE,mushroom,headFungus,clubs,egg,C,clamp,smooth} from './kit.js';
import {PROPS} from './props.js';
import SPECIES_A from './specs-species-a.js';
import SPECIES_B from './specs-species-b.js';
import OPTIONS_A from './specs-options-a.js';
import OPTIONS_B from './specs-options-b.js';
import SPECIES_C from './specs-species-c.js';
import SPECIES_D from './specs-species-d.js';
import SPECIES_E from './specs-species-e.js';
import OPTIONS_C from './specs-options-c.js';
import OPTIONS_D from './specs-options-d.js';
import PAIRS from './specs-pairs.js';
import STEPS from './specs-steps.js';
const SPECS={...SPECIES_A,...SPECIES_B,...OPTIONS_A,...OPTIONS_B,...SPECIES_C,...SPECIES_D,...SPECIES_E,...OPTIONS_C,...OPTIONS_D,...PAIRS,...STEPS};
export const has=id=>id in SPECS&&!!renderer(),list=()=>Object.keys(SPECS),info=id=>{const s=SPECS[id];return s?{id,es:s.es||'',en:s.en||'',cuttable:s.cuttable!==false&&!s.build&&!s.cut,view:s.view||'all',animated:!!s.animated,src:s.src||[]}:null};
// A spec may extend another: {of:'species/phal', ...overrides}. Objects merge, null removes.
const merge=(a,b)=>{const o={...a};for(const k in b)o[k]=b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a?.[k]&&typeof a[k]==='object'&&!Array.isArray(a[k])?merge(a[k],b[k]):b[k];return o};
export const resolve=id=>{const s=SPECS[id];if(!s)return null;if(!s.of)return s;const b={...resolve(s.of)};delete b.view;delete b.es;delete b.en;return merge(b,s)};
const KIND={mushroom,head:headFungus,clubs,egg};
export function buildOne(s,o={}){const g=(KIND[s.kind||'mushroom'])(s,o);return g}
const ghostMat=(col,op)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{c:{value:C(col)},o:{value:op}},vertexShader:'varying vec3 n,v;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\nvec4 q=modelViewMatrix*p;v=-normalize(q.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 c;uniform float o;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(c,o*(.10+.9*f));\n#include <colorspace_fragment>\n}'});
let GHOST='#7fb6c9';
function ghost(g,focus){const keep=new Set([].concat(focus)),big=ghostMat(GHOST,.62),small=ghostMat(GHOST,.05);g.traverse(m=>{const p=m.userData.part;if(!p||keep.has(p)||m.userData.real)return;if(m.isLineSegments){m.visible=false;return}m.material.dispose?.();const thin=p==='under'||p==='cut'||p==='surf';m.material=thin?small:big;m.renderOrder=5})}
// ---------- build and cache ----------
const CACHE=new Map();let tick=0;
function build(id,cut){const key=id+(cut?'|cut':'');let e=CACHE.get(key);if(e){e.used=++tick;return e}
 const s=resolve(id),g=new THREE.Group(),isCut=cut||!!s.cut;let main=null;
 if(s.build)main=s.build({THREE,buildOne,PROPS,resolve,ghost:(o,f)=>ghost(o,f)}),g.add(main);
 else{main=buildOne(s,{cut:isCut});g.add(main);if(s.focus)ghost(main,s.focus);
  for(const c of s.cluster||[]){const q=buildOne(merge(s,c.with||{}),{});q.position.set(c.x||0,c.y||0,c.z||0);q.scale.setScalar(c.s||1);q.rotation.set(c.tx||0,c.ry||0,c.tz||0);if(s.focus)ghost(q,s.focus);g.add(q)}
  if(s.lean)main.rotation.z=s.lean}
 for(const p of s.props||[]){const f=PROPS[p.t];if(!f){console.warn('gs3d: no prop',p.t);continue}const o=f(p);o.position.set(...(p.at||[0,0,0]));if(p.rot)o.rotation.set(...p.rot);if(p.scale)o.scale.setScalar(p.scale);g.add(o)}
 g.updateMatrixWorld(true);const box=new THREE.Box3();g.traverse(o=>{if((o.isMesh||o.isLineSegments)&&!o.userData.nobox){if(o.isInstancedMesh)o.computeBoundingBox();box.expandByObject(o)}});g.traverse(o=>{if(o.isMesh&&!o.material.isShaderMaterial&&!o.material.transparent){o.castShadow=!o.userData.noshadow;o.receiveShadow=true}});const sp=box.getBoundingSphere(new THREE.Sphere());
 e={key,id,g,main,s,cut:isCut,box,sp,used:++tick,refs:0,stains:main.userData.stains||[],tickFn:main.userData.tick||null};CACHE.set(key,e);
 if(CACHE.size>28)for(const[k,x]of[...CACHE].sort((a,b)=>a[1].used-b[1].used)){if(CACHE.size<=24)break;if(!x.refs&&x!==e){free(x);CACHE.delete(k)}}
 return e}
function free(e){e.g.traverse(o=>{if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>m.dispose());if(o.isInstancedMesh)o.dispose()})}
// ---------- shared renderer ----------
let R=null,scene,cam,bad=false,W=0,H=0,lights;
function renderer(){if(R||bad)return R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}catch(e){bad=true;return null}
 R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;R.setClearColor(0,0);R.autoClear=false;scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(26,1,.1,1000);
 // Neutral white light: colours are compared with real mushrooms, so nothing here is tinted.
 const hemi=new THREE.HemisphereLight(0xffffff,0xa8a8a8,1.35),key=new THREE.DirectionalLight(0xffffff,2.2),fill=new THREE.DirectionalLight(0xffffff,.55),rim=new THREE.DirectionalLight(0xffffff,.9);lights=new THREE.Group();key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=6;key.shadow.intensity=.55;key.shadow.bias=-.009;lights.userData.key=key;key.position.set(-3,5,6);fill.position.set(5,-2,4);rim.position.set(2,3,-6);lights.add(hemi,key,fill,rim);scene.add(lights);for(const l of[key,fill,rim])lights.add(l.target);
 const n=64,d=new Uint8Array(n*32*4);for(let y=0;y<32;y++)for(let x=0;x<n;x++){const v=y/31,k=40+120*v+(Math.abs(x-18)<7&&y>17&&y<27?95:0),i=(y*n+x)*4;d[i]=d[i+1]=d[i+2]=Math.min(255,k);d[i+3]=255}
 const t=new THREE.DataTexture(d,n,32);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromEquirectangular(t).texture;scene.environmentIntensity=.35;pm.dispose();
 R.domElement.addEventListener('webglcontextrestored',()=>VIEWS.forEach(v=>v.dirty=true));return R}
export const supported=()=>!!renderer();
const VIEWS=new Set();let raf=0;const still=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const DIR={all:[25,12],cap:[25,38],under:[20,-38],stem:[20,4],ring:[20,-6],base:[20,2],cut:[0,4]};
function frame(v,name){const e=v.m,a=e.main.userData.anchor?.[name],s=e.s,c=s.cam&&(!name||name===(s.view||'all'))?s.cam:null;let pad=e.sp.radius*.35,az=(DIR[name]||DIR.all)[0],el=(DIR[name]||DIR.all)[1],t=e.box.getCenter(new THREE.Vector3()).toArray(),b=e.box.getSize(new THREE.Vector3()),r=[Math.hypot(b.x,b.z)*(e.cut?.5:.42),b.y*.5+b.z*.12];if(name!=='all'&&name!=='cut'&&a){t=a.slice(0,3);r=[a[3],a[3]*(name==='under'||name==='cap'?.8:1)];pad=0}if(e.cut&&(name==='all'||name==='cut')){az=s.sway===false?az:0;el=4}if(c){az=c.az??az;el=c.el??el;if(c.at)t=c.at;if(c.w||c.h)r=[c.w||c.h,c.h||c.w];else if(c.r)r=c.r;pad=0}if(!Array.isArray(r))r=[r,r];return{az,el,t,w:r[0],h:r[1],pad}}
function draw(v,now){const e=v.m;if(!e||!R)return;const w=v.cv.width,h=v.cv.height;if(!w||!h)return;if(w>W||h>H){W=Math.max(w,W);H=Math.max(h,H);R.setSize(W,H,false)}
 const c=v.cam,k=v.ease?1-Math.pow(.004,Math.min(.1,v.dt||.016)):1;if(v.goal){let far=0;for(const q of['az','el','w','h','pad']){c[q]+=(v.goal[q]-c[q])*k;far+=Math.abs(v.goal[q]-c[q])}for(let i=0;i<3;i++){c.t[i]+=(v.goal.t[i]-c.t[i])*k;far+=Math.abs(v.goal.t[i]-c.t[i])}if(far<.02){Object.assign(c,{...v.goal,t:[...v.goal.t]});v.goal=null}}
 const sway=e.cut||e.s.sway,az=(c.az+(v.spinning?(sway?Math.sin(v.phase*.8)*24:v.phase*22):0))*Math.PI/180,el=clamp(c.el,-88,88)*Math.PI/180,asp=w/h,f=26*Math.PI/360,dist=(Math.max(c.h,c.w/asp)*1.1/Math.tan(f)+(c.pad||0))/v.zoom;
 cam.aspect=asp;cam.near=Math.max(.05,dist-e.sp.radius*4);cam.far=dist+e.sp.radius*5;cam.updateProjectionMatrix();cam.position.set(c.t[0]+dist*Math.cos(el)*Math.sin(az),c.t[1]+dist*Math.sin(el),c.t[2]+dist*Math.cos(el)*Math.cos(az));cam.lookAt(...c.t);lights.quaternion.copy(cam.quaternion);{const K=lights.userData.key,S=e.sp,q=K.shadow.camera,d=S.radius;lights.position.copy(S.center);K.position.set(-.42,.62-1.0*smooth(8,40,-c.el),.78).multiplyScalar(d*2.4);q.left=q.bottom=-d*1.05;q.right=q.top=d*1.05;q.near=d*.4;q.far=d*4.6;q.updateProjectionMatrix();}
 if(e.tickFn)e.tickFn(v.time);if(e.stains.length&&(e.s.animated||v.stainT!=null)){const t=v.stainT??(moving(v)?smooth(.15,.75,(v.time/6)%1):1);if(e.st!==t){e.st=t;for(const q of e.stains){const a=q.k.array;for(let i=0;i<a.length;i++)a[i]=q.b[i]+(q.e[i]-q.b[i])*t;q.k.needsUpdate=true}}}
 const dark=e.s.dark||0;lights.children.forEach((l,i)=>{if(l.isLight){l.userData.i??=l.intensity;l.intensity=l.userData.i*(1-dark)*(1+.22*smooth(8,40,-c.el))}});scene.environmentIntensity=.35*(1-dark);
 scene.add(e.g);R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.setScissorTest(true);R.clear();R.render(scene,cam);scene.remove(e.g);v.ctx.clearRect(0,0,w,h);v.ctx.drawImage(R.domElement,0,H-h,w,h,0,0,w,h);v.dirty=!!v.goal}
function loop(now){raf=0;let more=false;for(const v of VIEWS){if(!v.on)continue;const live=v.spinning||moving(v)||v.goal;if(live&&!v.dirty&&now-v.last<(v.cv.width<500?30:15)){more=true;continue}if(!live&&!v.dirty)continue;v.dt=Math.min(.1,(now-v.last)/1000);v.last=now;if(live){v.time+=v.dt;if(v.spinning)v.phase+=v.dt}draw(v,now);if(live)more=true}if(more)wake()}
const moving=v=>!!v.m?.s.animated&&!!(v.m.tickFn||v.m.stains.length)&&!v.o.still&&!still();
const wake=()=>{if(!raf&&typeof requestAnimationFrame!=='undefined')raf=requestAnimationFrame(loop)};
// Options: spin, drag (default true), still (no motion), view, cut, zoom, dpr.
export function mount(el,id,o={}){const cv=document.createElement('canvas');cv.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y';cv.setAttribute('role','img');el.appendChild(cv);const v={cv,ctx:cv.getContext('2d'),o,m:null,on:true,dirty:true,spinning:!!o.spin&&!o.still&&!still(),phase:0,time:0,last:0,zoom:o.zoom||1,cam:{az:25,el:12,w:5,h:5,t:[0,0,0]},goal:null,ease:true};
 const ok=!!renderer();VIEWS.add(v);const size=()=>{const r=el.getBoundingClientRect(),d=Math.min(o.dpr||devicePixelRatio||1,2);const w=Math.round(r.width*d),h=Math.round(r.height*d);if(w&&h&&(w!==cv.width||h!==cv.height)){cv.width=w;cv.height=h;v.dirty=true;wake()}};
 const ro=new ResizeObserver(size);ro.observe(el);const io=new IntersectionObserver(x=>{v.on=x[x.length-1].isIntersecting;if(v.on){v.dirty=true;wake()}});io.observe(cv);size();
 let cur=id,cut=!!o.cut,view=o.view||null;
 const load=(jump)=>{if(!ok||!has(cur))return false;if(v.m)v.m.refs--;v.m=build(cur,cut);v.m.refs++;const i=info(cur);cv.setAttribute('aria-label',(document.documentElement.lang||'es').startsWith('en')?i.en:i.es);v.goal=frame(v,view||v.m.s.view||'all');if(jump){v.time=moving(v)?0:v.m.s.poster??3;Object.assign(v.cam,{...v.goal,t:[...v.goal.t]});v.goal=null}v.dirty=true;wake();return true};
 const api={ok:ok&&has(id),element:cv,set(n,p={}){cur=n;cut=!!p.cut;view=p.view||null;v.phase=0;v.stainT=null;return api.ok=load(true)},view(n){view=n;v.phase=0;if(v.m){v.goal=frame(v,n);if(still())v.ease=false;v.dirty=true;wake()}return api},cut(b){cut=b;v.phase=0;load(false);return api},spin(b){v.spinning=b&&!still();v.dirty=true;wake();return api},stain(t){v.stainT=t;v.dirty=true;wake();return api},zoom(z){v.zoom=z;v.dirty=true;wake();return api},info:()=>info(cur),render(t){if(t!=null)v.time=t;draw(v,0)},dispose(){VIEWS.delete(v);ro.disconnect();io.disconnect();if(v.m)v.m.refs--;v.m=null;cv.remove()}};
 if(o.drag!==false){let p=null;cv.style.cursor='grab';cv.addEventListener('pointerdown',e=>{p=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);v.was=v.spinning;if(v.spinning){v.cam.az+=v.m&&(v.m.cut||v.m.s.sway)?Math.sin(v.phase*.8)*24:v.phase*22;v.phase=0;v.spinning=false}v.goal=null});cv.addEventListener('pointermove',e=>{if(!p)return;v.cam.az-=(e.clientX-p[0])*.5;v.cam.el=clamp(v.cam.el+(e.clientY-p[1])*.4,-85,88);p=[e.clientX,e.clientY];v.dirty=true;wake()});const up=()=>{p=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
 load(true);return api}
// A still picture as a PNG data URL, for lists and graph nodes.
const SNAP=new Map();
export function snapshot(id,{w=240,h=240,view,cut,zoom=1}={}){const key=[id,w,h,view,cut,zoom].join();if(SNAP.has(key))return SNAP.get(key);if(!renderer()||!has(id))return null;const cv=document.createElement('canvas');cv.width=w;cv.height=h;const v={cv,ctx:cv.getContext('2d'),o:{},m:build(id,!!cut),cam:{az:0,el:0,w:1,h:1,t:[0,0,0]},phase:0,time:resolve(id).poster??3,zoom,ease:false};v.cam=frame(v,view||v.m.s.view||'all');draw(v,0);const u=cv.toDataURL('image/png');SNAP.set(key,u);return u}
export const setGhost=c=>{GHOST=c;for(const[k,e]of CACHE)if(!e.refs){free(e);CACHE.delete(k)}SNAP.clear()};
export const preload=ids=>ids.forEach((id,i)=>setTimeout(()=>has(id)&&renderer()&&build(id,false),i*40));
