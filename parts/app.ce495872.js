// Insula 実物コンポーネントのビューアー。単位はmm、Zが上
import * as T from 'three';
import {OrbitControls} from './OrbitControls.80efaade.js';
import {say,load} from './common.2f2e0a1f.js';
import {plate,plateMat} from './plates.1868bb83.js';
const $=i=>document.getElementById(i),cv=$('c'),KEY='insula_parts_v1';
const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new T.Scene;S.background=new T.Color('#6d4a2c');
const cam=new T.PerspectiveCamera(35,1,5,3000);cam.up.set(0,0,1);
S.add(new T.HemisphereLight('#fff6e4','#a07c58',2.3));
const sun=new T.DirectionalLight('#fff1d8',2.3);sun.position.set(-170,-210,330);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-260,right:260,top:260,bottom:-260,near:50,far:900});sun.shadow.normalBias=.35;S.add(sun);
const table=new T.Mesh(new T.PlaneGeometry(3000,3000),new T.MeshStandardMaterial({color:'#8a5f3a',roughness:.95}));table.receiveShadow=true;S.add(table);
const O=new OrbitControls(cam,cv);O.enableDamping=true;O.dampingFactor=.12;O.maxPolarAngle=1.5;O.minDistance=35;O.maxDistance=1100;
let dirty=true,fly=null;const paint=()=>{dirty=true};O.addEventListener('change',paint);
function loop(t){requestAnimationFrame(loop);if(document.body.dataset.tab!=='piece')return;
  if(fly){const k=Math.min(1,(t-fly.t0)/fly.d),e=1-(1-k)**3;O.target.lerpVectors(fly.a,fly.b,e);cam.position.lerpVectors(fly.c,fly.e,e);paint();if(k>=1)fly=null}
  O.update();if(dirty){dirty=false;R.render(S,cam)}}
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();paint()}addEventListener('resize',size);size();
function go(target,dist,dir=new T.Vector3(.12,-1,.85)){const e=target.clone().addScaledVector(dir.clone().normalize(),dist),q=matchMedia('(prefers-reduced-motion:reduce)').matches;fly={t0:performance.now(),d:q?1:600,a:O.target.clone(),b:target.clone(),c:cam.position.clone(),e}}
const fit=w=>w/2/Math.tan(cam.fov*Math.PI/360)/Math.min(1,cam.aspect);
const home=()=>go(new T.Vector3(0,12,0),fit(cam.aspect<1?300:290));

const D=await load('parts.a1a5e54a.json','json'),bin=await load('parts.ea16c9b2.bin','arrayBuffer');say('');
const geo={},items=[],by={};
function shape(k,col){const id=k+col;if(geo[id])return geo[id];const s=D.shapes[k],g=new T.BufferGeometry,p=new Int16Array(bin,s.p,s.n*3),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/100;
  g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bin,s.m,s.n*3),3,true));g.setIndex(new T.BufferAttribute(new Uint16Array(bin,s.x,s.i),1));
  const ci=new Uint8Array(bin,s.c,s.n),pal=[col,...s.pal].map(c=>new T.Color(c)),c=new Float32Array(s.n*3);ci.forEach((v,i)=>pal[v].toArray(c,i*3));g.setAttribute('color',new T.BufferAttribute(c,3));g.computeBoundingSphere();return geo[id]=g}
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.6});
for(const b of D.bodies){const m=new T.Mesh(shape(b.s,b.col),mat);m.castShadow=m.receiveShadow=true;m.userData=b;b.home=new T.Matrix4().fromArray(b.m);b.home.decompose(m.position,m.quaternion,m.scale);if(b.cat==='建物'&&b.nm!=='聖なる山'){const p=new T.Mesh(plate(b.nm),plateMat);p.castShadow=p.receiveShadow=true;m.add(p)}S.add(m);items.push(m);by[b.id]=m}
const tiles=items.filter(m=>m.userData.cat==='タイル');
const UP=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2),FLAT=new T.Quaternion;
const LOT=new T.Vector3(0,3,4.2),POLE=new T.Vector3(-8,-11.6,5); // タイルの上で、建物と旗が差さる位置
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(items.map(m=>[m.userData.id,[...m.position.toArray(),...m.quaternion.toArray()].map(v=>+v.toFixed(3))]))))}catch{}};
try{const s=JSON.parse(localStorage.getItem(KEY));for(const k in s||{}){const v=s[k];if(by[k]&&v.length===7&&v.every(Number.isFinite)){by[k].position.fromArray(v);by[k].quaternion.fromArray(v,3)}}}catch{}

// 選んだ駒の名前と寸法
let sel=null;const glow=mat.clone();glow.emissive=new T.Color('#5a2a08');
const solo=m=>{for(const x of items)x.visible=!m||x===m;paint()};
function pick(m){solo(null);if(sel)sel.material=mat;sel=m;$('card').hidden=!m;$('pp').hidden=!m||move;paint();if(!m)return;m.material=glow;const b=m.userData,s=D.shapes[b.s],d=s.hi.map((v,i)=>v-s.lo[i]);
  $('card').querySelector('h2').textContent=b.nm;$('i1').textContent=(move?'':(order.findIndex(x=>x.userData.nm===b.nm)+1)+' / '+order.length+'　')+b.cat+'　約'+b.g+' g（ABS）';$('i2').textContent=`幅${d[0].toFixed(1)} × 奥行${d[1].toFixed(1)} × 高さ${d[2].toFixed(1)} mm`}
// 前へ・次へは、一覧と同じ並び（同じ名前の駒は1つだけ）
const order=['タイル','建物','軍旗','駒とマーカー','資源と貨幣'].flatMap(c=>items.filter((m,i)=>m.userData.cat===c&&items.findIndex(x=>x.userData.nm===m.userData.nm)===i));
const step=d=>{const i=order.findIndex(x=>x.userData.nm===sel?.userData.nm);look(order[(i+d+order.length)%order.length])};$('pb').onclick=()=>step(-1);$('pn').onclick=()=>step(1);
addEventListener('keydown',e=>{if(document.body.dataset.tab!=='piece'||$('pp').hidden||e.target.matches('input'))return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
function look(m){pick(m);solo(m);const b=new T.Box3().setFromObject(m),c=b.getCenter(new T.Vector3),r=b.getSize(new T.Vector3).length();go(c,Math.max(60,fit(r*1.6)))}

// 駒を動かす
let move=false,drag=null,down=null;const ray=new T.Raycaster,pl=new T.Plane(new T.Vector3(0,0,1),0);
const aim=e=>{ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)};
const hit=e=>{aim(e);return ray.intersectObjects(items,false)[0]};
const near=(m,p,r)=>Math.hypot(m.position.x-p.x,m.position.y-p.y)<r;
const riders=t=>items.filter(m=>m!==t&&m.userData.cat!=='タイル'&&near(m,t.position,18)&&m.position.z>1);
const isB=m=>m.userData.cat==='建物',isF=m=>m.userData.cat==='軍旗';
const spot=(t,o)=>t.position.clone().add(o);
function floor(m,skip){const s=D.shapes[m.userData.s],cx=(s.lo[0]+s.hi[0])/2,cy=(s.lo[1]+s.hi[1])/2,w=(s.hi[0]-s.lo[0])*.45,h=(s.hi[1]-s.lo[1])*.45,o=items.filter(x=>!skip.includes(x));let z=0;
  for(const[a,b]of[[0,0],[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]){ray.set(new T.Vector3(m.position.x+cx+a*w,m.position.y+cy+b*h,400),new T.Vector3(0,0,-1));const i=ray.intersectObjects(o,false)[0];if(i)z=Math.max(z,i.point.z)}return z}
function drop(){const{m,with:w,from}=drag,skip=[m,...w.map(x=>x.m)];
  if(m.userData.cat==='タイル'){ // 六角の並びに吸い付く
    const j=Math.round(m.position.y/34.64),i=Math.round((m.position.x-20*j)/40),p=new T.Vector3(40*i+20*j,34.64*j,0),others=tiles.filter(t=>t!==m);
    if(near(m,p,14)&&!others.some(t=>near(t,p,5)))m.position.copy(p);else if(others.some(t=>near(t,m.position,39))){m.position.copy(from);say('ほかのタイルと重なるので、元に戻しました',2200)}
    m.position.z=0}
  else{let t=null;const o=isF(m)?POLE:LOT;
    if(isB(m)||isF(m))t=tiles.find(t=>near({position:m.position},isF(m)?t.position:spot(t,o),isF(m)?20:13)&&!items.some(x=>x!==m&&x.position.distanceTo(spot(t,o))<2));
    if(t){m.position.copy(spot(t,o));m.quaternion.copy(isF(m)?UP:FLAT)}
    else{m.quaternion.copy(isF(m)?FLAT:m.quaternion);m.position.z=floor(m,skip)}}
  for(const x of w)x.m.position.copy(m.position).add(x.d);save();paint()}
cv.addEventListener('pointerdown',e=>{fly=null;if(!e.isPrimary){down=null;if(drag){drop();drag=null}return}down={x:e.clientX,y:e.clientY};if(!move)return;const h=hit(e);if(!h)return;
  const m=h.object,w=m.userData.cat==='タイル'?riders(m).map(r=>({m:r,d:r.position.clone().sub(m.position)})):[];pl.constant=-h.point.z;drag={m,with:w,from:m.position.clone(),off:m.position.clone().sub(h.point),on:false};O.enabled=false;cv.setPointerCapture(e.pointerId)},true);
cv.addEventListener('pointermove',e=>{if(!drag||!e.isPrimary)return;if(!drag.on&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<6)return;
  if(!drag.on){drag.on=true;pick(drag.m)}aim(e);const p=new T.Vector3;if(!ray.ray.intersectPlane(pl,p))return;p.add(drag.off);const m=drag.m;m.position.set(T.MathUtils.clamp(p.x,-300,300),T.MathUtils.clamp(p.y,-300,300),drag.from.z+9);for(const x of drag.with)x.m.position.copy(m.position).add(x.d);paint()});
const end=e=>{if(!e.isPrimary)return;const tap=down&&e.type==='pointerup'&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<6;if(drag){if(drag.on)drop();drag=null}O.enabled=true;down=null;if(tap){const h=hit(e);h?(move?pick(h.object):look(h.object)):sel&&(pick(null),move||home())}};
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
$('mv').onclick=()=>{move=!move;$('pp').hidden=true;if(items.some(m=>!m.visible)){pick(null);home()}$('mv').setAttribute('aria-pressed',move);say(move?'駒をなぞると動かせます。建物と旗は、タイルの近くで離すと差さります':'',4500)};
$('all').onclick=()=>{pick(null);home()};$('x').onclick=()=>{pick(null);home()};
$('rs').onclick=()=>{for(const m of items)m.userData.home.decompose(m.position,m.quaternion,m.scale);save();pick(null);home();say('最初の並びに戻しました',1800)};
// 一覧
function rows(){const q=$('q').value.trim(),box=$('rows');box.textContent='';const seen=new Set;for(const c of['タイル','建物','軍旗','駒とマーカー','資源と貨幣']){const l=items.filter(m=>m.userData.cat===c&&m.userData.nm.includes(q)&&!seen.has(m.userData.nm)&&seen.add(m.userData.nm));if(!l.length)continue;
  const h=document.createElement('h3');h.textContent=`${c}　${l.length}種`;const g=document.createElement('div');g.className='g';for(const m of l){const b=document.createElement('button');b.textContent=m.userData.nm;b.onclick=()=>{$('list').hidden=true;look(m)};g.append(b)}box.append(h,g)}
  if(!box.children.length)box.textContent='見つかりませんでした'}
$('q').oninput=rows;$('ls').onclick=()=>{$('list').hidden=false;rows()};$('lx').onclick=()=>$('list').hidden=true;addEventListener('keydown',e=>{if(e.key==='Escape')$('list').hidden=true});
cam.position.set(60,-700,600);O.target.set(0,20,0);home();requestAnimationFrame(loop);say('駒を押すと、近くで見られます',3500);
window.__v={items,by,cam,project:id=>{const v=by[id].getWorldPosition(new T.Vector3);v.z+=3;v.project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}};
