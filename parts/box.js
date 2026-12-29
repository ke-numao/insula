// 外箱とインサート。広げた状態から、箱にしまうまでを動かして見る。単位はmm、Zが上
import * as T from 'three';
import {OrbitControls} from './OrbitControls.js';
import {say,load} from './common.js';
const $=i=>document.getElementById(i),cv=$('cb');
const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new T.Scene;S.background=new T.Color('#6d4a2c');const cam=new T.PerspectiveCamera(35,1,10,6000);cam.up.set(0,0,1);
S.add(new T.HemisphereLight('#fff6e4','#a07c58',2.3));const sun=new T.DirectionalLight('#fff1d8',2.2);sun.position.set(-350,-420,720);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-560,right:560,top:560,bottom:-560,near:100,far:1900});sun.shadow.normalBias=.8;S.add(sun);
const tb=new T.Mesh(new T.PlaneGeometry(6000,6000),new T.MeshStandardMaterial({color:'#8a5f3a',roughness:.95}));tb.position.z=-.4;tb.receiveShadow=true;S.add(tb);
const O=new OrbitControls(cam,cv);O.enableDamping=true;O.dampingFactor=.12;O.maxPolarAngle=1.52;O.minDistance=80;O.maxDistance=2600;
let dirty=true,fly=null,play=null,now=0;O.addEventListener('change',()=>dirty=true);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function go(c,dist,dir){fly={t:performance.now(),d:calm?1:800,a:O.target.clone(),b:c,c:cam.position.clone(),e:c.clone().addScaledVector(dir.normalize(),dist)}}
const fit=w=>w/2/Math.tan(cam.fov*Math.PI/360)/Math.min(1,cam.aspect);
const wide=()=>go(new T.Vector3(cam.aspect<1?0:15,0,cam.aspect<1?20:60),fit(cam.aspect<1?1080:930),new T.Vector3(.05,-1,1.05)),close=()=>go(new T.Vector3(0,0,45),fit(500),new T.Vector3(.45,-1,.85));
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();dirty=true}addEventListener('resize',size);size();
const D=await load('box.json','json'),bin=await load('box.bin','arrayBuffer');
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.65}),clear=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.38,roughness:.2,depthWrite:false});
const sets={},A=[];for(const b of D.bodies)(sets[b.s+b.col]??=[]).push(b);
for(const l of Object.values(sets)){const{s:k,col}=l[0],s=D.shapes[k],g=new T.BufferGeometry,p=new Int16Array(bin,s.p,s.n*3),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/100;
  g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bin,s.m,s.n*3),3,true));g.setIndex(new T.BufferAttribute(s.w?new Uint32Array(bin,s.x,s.i):new Uint16Array(bin,s.x,s.i),1));
  const pal=[col,...s.pal].map(c=>new T.Color(c)),c=new Float32Array(s.n*3);new Uint8Array(bin,s.c,s.n).forEach((v,i)=>pal[v].toArray(c,i*3));g.setAttribute('color',new T.BufferAttribute(c,3));
  const m=new T.InstancedMesh(g,col==='#d6e6e6'?clear:mat,l.length);m.castShadow=m.material===mat;m.receiveShadow=true;m.frustumCulled=false;m.userData=l;S.add(m);A.push(m);l.forEach(b=>b.M=new T.Matrix4().fromArray(b.m))}
// しまう動き。もとの設計にある手順をそのまま使う
const X=new T.Vector3(1,0,0),END=Math.max(...D.steps.map(s=>s.t+s.for)),by={};for(const s of D.steps)(by[s.carry]??=[]).push(s);
const rest=g=>new T.Matrix4().makeRotationX(g==='lid'?Math.PI/2:0).setPosition(...D.org[g]);
const inv=Object.fromEntries(Object.keys(by).map(g=>[g,rest(g).invert()]));
function pose(g,t){const p=new T.Vector3(...D.org[g]);let a=g==='lid'?90:0;for(const s of by[g]){if(t<=s.t)break;const k=Math.min(1,(t-s.t)/s.for),e=k*k*(3-2*k);p.lerp(new T.Vector3(...s.to),e);a+=(s.turn[0]-a)*e;if(k<1)break}return new T.Matrix4().makeRotationX(a*Math.PI/180).setPosition(p).multiply(inv[g])}
const m4=new T.Matrix4;let slow=0,nth=0; // 遅い端末では、動いている間だけ影を間引く
function set(t){now=t;const q={};for(const g in by)q[g]=pose(g,t);for(const m of A){m.userData.forEach((b,i)=>m.setMatrixAt(i,q[b.g]?m4.multiplyMatrices(q[b.g],b.M):b.M));m.instanceMatrix.needsUpdate=true;m.boundingSphere=null}
  $('bt').value=t/END*1000;$('bp').textContent=t>END*.5?'広げる':'箱にしまう';if(play===null||slow<.028||++nth%4===0)R.shadowMap.needsUpdate=true;dirty=true}
let last=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.4,(t-last)/1000);last=t;if(document.body.dataset.tab!=='box')return;
  slow+=(dt-slow)*.1;
  if(play!==null){const n=now+play*dt*(play>0?1.7:4);if(n>=END||n<=0){const p=play;play=null;set(p>0?END:0);p>0?close():wide()}else set(n)}
  if(fly){const k=Math.min(1,(t-fly.t)/fly.d),e=1-(1-k)**3;O.target.lerpVectors(fly.a,fly.b,e);cam.position.lerpVectors(fly.c,fly.e,e);dirty=true;if(k>=1)fly=null}O.update();if(dirty){dirty=false;R.render(S,cam)}}
const nm={buildings:'建物トレイ',tiles:'地形タイルのトレイ',cards:'カードトレイ',base:'箱の身',lid:'箱のふた',board:'共通ボード',rules:'ルールブック',player_red:'プレイヤートレイ（赤）',player_blue:'プレイヤートレイ（青）',player_purple:'プレイヤートレイ（紫）',player_green:'プレイヤートレイ（緑）',resources_a:'資源トレイ',resources_b:'資源トレイ'};
$('bp').onclick=()=>{$('bcard').hidden=true;const to=now>END*.5?-1:1;if(calm){set(to>0?END:0);to>0?close():wide()}else{play=to;if(to<0)wide()}};$('bt').oninput=e=>{play=null;set(e.target.value/1000*END)};
$('ba').onclick=()=>{play=null;$('bcard').hidden=true;now>END*.9?close():wide()};
$('bl').onclick=()=>{play=null;$('bcard').hidden=true;const p=now>=END-.01;if(p)go(new T.Vector3(0,0,100),fit(360),new T.Vector3(0,-.02,1));else{if(now>17.5)set(0);go(new T.Vector3(0,210,150),fit(370),new T.Vector3(0,-1,.12))}};
const ray=new T.Raycaster;let dn;cv.addEventListener('pointerdown',e=>{fly=null;dn=e.isPrimary?[e.clientX,e.clientY]:null},true);
cv.addEventListener('pointerup',e=>{if(!dn||!e.isPrimary||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const h=ray.intersectObjects(A,false)[0];$('bcard').hidden=!h;if(!h)return;let b=h.object.userData[h.instanceId];
  const pr=/^(箱の身の印刷|ふたの印刷)/.test(b.nm);if(pr)b=D.bodies.find(x=>x.nm===(b.g==='lid'?'箱のふた':'箱の身'));const s=D.shapes[b.s],d=s.hi.map((v,i)=>(v-s.lo[i]).toFixed(1));$('bcard').firstChild.textContent=b.nm.replace('(red)','（赤）').replace('(blue)','（青）').replace('(purple)','（紫）').replace('(green)','（緑）');
  $('bcard').lastChild.textContent=(nm[b.g]&&nm[b.g]!==b.nm?'しまう所　'+nm[b.g]+'　':'')+`${d[0]} × ${d[1]} × ${d[2]} mm`});
cam.position.set(100,-1700,1500);set(0);wide();requestAnimationFrame(loop);say('「箱にしまう」を押すと、順番に収まっていきます',4500);
window.__b={set,END,D,O,cam};
