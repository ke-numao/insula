// 箱と、2人・4人の卓上。同じ部品、同じカード、同じボードを1つの世界で使う。単位はmm、Zが上
import * as T from 'three';
import {OrbitControls} from './OrbitControls.80efaade.js';
import {say,load} from './common.2f2e0a1f.js';
import {plate,plateMat} from './plates.1868bb83.js';
import {dock,toggle,table} from './guide.3d16770a.js';
import {read,good,layout,KEY,CL} from './now.be1d832b.js';
const $=i=>document.getElementById(i),cv=$('cb'),V=(x,y,z)=>new T.Vector3(x,y,z),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new T.Scene;S.background=new T.Color('#6d4a2c');const cam=new T.PerspectiveCamera(35,1,20,14000);cam.up.set(0,0,1);
S.add(new T.HemisphereLight('#fff6e4','#a07c58',2.3));const sun=new T.DirectionalLight('#fff1d8',2.2);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.normalBias=.8;S.add(sun,sun.target);
const tb=new T.Mesh(new T.PlaneGeometry(16000,16000),new T.MeshStandardMaterial({color:'#8a5f3a',roughness:.95}));tb.position.z=-.4;tb.receiveShadow=true;S.add(tb);
const O=new OrbitControls(cam,cv);O.enableDamping=true;O.dampingFactor=.12;O.maxPolarAngle=1.52;O.minDistance=70;O.maxDistance=6500;
let dirty=true,fly=null,mode='',slow=0,nth=0;O.addEventListener('change',()=>dirty=true);
const shade=()=>{if(slow<.028||++nth%4===0)R.shadowMap.needsUpdate=true;dirty=true},shadeNow=()=>{R.shadowMap.needsUpdate=true;dirty=true};
function light(x,y,r){sun.target.position.set(x,y,0);sun.position.set(x-350,y-420,760);Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:50,far:2400});sun.shadow.camera.updateProjectionMatrix();sun.target.updateMatrixWorld();shadeNow()}
function go(c,dist,dir){fly={t:performance.now(),d:calm?1:800,a:O.target.clone(),b:c,c:cam.position.clone(),e:c.clone().addScaledVector(dir.normalize(),dist)}}
// 画角を変える（見かけの大きさは保つ）。底を見る時は狭くして、壁に隠れて絵がずれて見えるのを防ぐ
function lens(f){if(cam.fov===f)return;const k=Math.tan(cam.fov*Math.PI/360)/Math.tan(f*Math.PI/360);cam.position.sub(O.target).multiplyScalar(k).add(O.target);cam.fov=f;cam.near=f<20?120:20;cam.far=f<20?24000:14000;O.maxDistance=f<20?15000:6500;O.minDistance=f<20?260:70;cam.updateProjectionMatrix();dirty=true}
const fit=w=>w/2/Math.tan(cam.fov*Math.PI/360)/Math.min(1,cam.aspect),tall=()=>cam.aspect<1;
let VW=innerWidth,VH=innerHeight;function size(){const d=dock(),o=Math.min(1.18,cam.aspect);VW=innerWidth-d.r;VH=innerHeight-d.b;R.setSize(VW,VH,false);cv.style.width=VW+'px';cv.style.height=VH+'px';cam.aspect=VW/VH;cam.updateProjectionMatrix();const k=o/Math.min(1.18,cam.aspect);if(mode&&Math.abs(k-1)>.01){fly=null;cam.position.sub(O.target).multiplyScalar(k).add(O.target)}dirty=true}addEventListener('resize',size);size();
const[D,TB,TR,bin]=await Promise.all([load('box.d60255f4.json','json'),load('table.938e6ca5.json','json'),load('trays.b4f2a7d7.json','json'),load('box.4b2b9c68.bin','arrayBuffer')]);
// ---- 形
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.65}),clear=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.38,roughness:.2,depthWrite:false});
const base={},geos={};
function geo(k,col){return geos[k+col]??=(()=>{const s=D.shapes[k],g=new T.BufferGeometry;
  const b=base[k]??=(()=>{const p=new Int16Array(bin,s.p,s.n*3),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/100;return[new T.BufferAttribute(f,3),new T.BufferAttribute(new Int8Array(bin,s.m,s.n*3),3,true),new T.BufferAttribute(s.w?new Uint32Array(bin,s.x,s.i):new Uint16Array(bin,s.x,s.i),1)]})();
  g.setAttribute('position',b[0]);g.setAttribute('normal',b[1]);g.setIndex(b[2]);const pal=[col,...s.pal].map(c=>new T.Color(c)),c=new Float32Array(s.n*3);new Uint8Array(bin,s.c,s.n).forEach((v,i)=>pal[v].toArray(c,i*3));g.setAttribute('color',new T.BufferAttribute(c,3));g.computeBoundingBox();return g})()}
// ---- 絵（カードとボード）
const tl=new T.TextureLoader,tex={};
const art=f=>tex[f]??=(()=>{const t=tl.load(f+'.webp',()=>dirty=true);t.colorSpace=T.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t})();
const pm={},paper=f=>pm[f]??=new T.MeshStandardMaterial({map:art(f),roughness:.8}),edge=new T.MeshStandardMaterial({color:'#e9dcbc',roughness:.9}),dark=new T.MeshStandardMaterial({color:'#4a3520',roughness:.9});
const cardBack=b=>'cards/'+TB.back[b],face=f=>'cards/'+f;
// ---- トレイの底の絵と名前。地形タイルの溝は谷の形なので、絵も真ん中で折る
const trayG={},trayMat=()=>trayMat.m??=new T.MeshStandardMaterial({map:art('trays'),transparent:true,depthWrite:false,roughness:.85,polygonOffset:true,polygonOffsetFactor:-1});
const trayGeo=t=>trayG[t]??=(()=>{const P=[],U=[],X=[],N=[],[W,H]=TR.s;for(const[x,y,z,w,h,f,a,b,c,d]of TR.t[t])for(const q of f?[[0,.5],[.5,1]]:[[0,1]]){const o=P.length/3;for(const[i,j]of[[q[0],0],[q[1],0],[q[1],1],[q[0],1]]){const dx=(i-.5)*w;P.push(x+dx,y+(j-.5)*h,z+.12+(f?Math.abs(dx)*.5774:0));U.push((a+i*c)/W,1-(b+(1-j)*d)/H);N.push(f?(q[0]?-.5:.5):0,0,f?.866:1)}X.push(o,o+1,o+2,o,o+2,o+3)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(X);return g})();
const trayArt=(t,M)=>{const m=new T.Mesh(trayGeo(t),trayMat());m.matrixAutoUpdate=false;m.matrix.copy(M);m.receiveShadow=true;m.renderOrder=1;return m};
// ---- 箱
const boxG=new T.Group,tabG=new T.Group;S.add(boxG,tabG);let setBox,END,now=0,play=null,empty=false;const IN=11.9,GAP=5.5,top=()=>empty?END-GAP:END; // インサートだけのときは、ボードを入れる間を飛ばす
const fan={pboard_0:165,pboard_1:135,pboard_2:105,pboard_3:75};
function buildBox(){const sets={},A=[];for(const b of D.bodies)(sets[b.s+b.col]??=[]).push(b);
  for(const l of Object.values(sets)){const m=new T.InstancedMesh(geo(l[0].s,l[0].col),l[0].col==='#d6e6e6'?clear:mat,l.length);m.castShadow=m.material===mat;m.receiveShadow=true;m.frustumCulled=false;m.userData=l;boxG.add(m);A.push(m);l.forEach(b=>b.M=new T.Matrix4().fromArray(b.m));
    if(l[0].g==='buildings'&&!/トレイ/.test(l[0].nm)){const p=new T.InstancedMesh(plate(l[0].nm),plateMat,l.length);p.castShadow=p.receiveShadow=true;p.frustumCulled=false;p.userData=l;boxG.add(p);A.push(p)}}
  const arts=[],floors=[];for(const b of D.bodies)if(/トレイ/.test(b.nm)&&TR.t[b.g]){const m=trayArt(b.g,b.M);boxG.add(m);floors.push([m,b])}
  const put=(b,f,w,h)=>{const s=D.shapes[b.s],m=new T.Mesh(new T.PlaneGeometry(w,h),paper(f));m.geometry.translate((s.lo[0]+s.hi[0])/2,(s.lo[1]+s.hi[1])/2,s.hi[2]+.12);m.matrixAutoUpdate=false;m.receiveShadow=true;boxG.add(m);arts.push([m,b])};
  for(const b of D.bodies){if(/^設計図カード/.test(b.nm))put(b,cardBack('設計図'),63,88);const kb=b.nm.match(/^(個人目標|公開目標)カード/);if(kb)put(b,cardBack(kb[1]),63,88);if(b.g==='rules')put(b,'rules/r01',240,240);const k=b.g.match(/^pboard_(\d)/);if(k)put(b,'boards/'+TB.boards['赤青紫緑'[k[1]]],290,200)}
  END=Math.max(...D.steps.map(s=>s.t+s.for));const by={};for(const s of D.steps)(by[s.carry]??=[]).push(s);
  const inv=Object.fromEntries(Object.keys(by).map(g=>[g,new T.Matrix4().makeRotationX(g==='lid'?Math.PI/2:0).setPosition(...D.org[g]).invert()]));
  const pose=(g,t)=>{const p=V(...D.org[g]);p.y+=fan[g]||0;let a=g==='lid'?90:0;for(const s of by[g]){if(t<=s.t)break;const k=Math.min(1,(t-s.t)/s.for),e=k*k*(3-2*k);p.lerp(V(...s.to),e);a+=(s.turn[0]-a)*e;if(k<1)break}return new T.Matrix4().makeRotationX(a*Math.PI/180).setPosition(p).multiply(inv[g])};
  const m4=new T.Matrix4;boxG.userData.arts=arts;setBox=t=>{now=t;const q={},r=empty&&t>IN?t+GAP:t;for(const g in by)q[g]=pose(g,r);for(const m of A){m.userData.forEach((b,i)=>m.setMatrixAt(i,q[b.g]?m4.multiplyMatrices(q[b.g],b.M):b.M));m.instanceMatrix.needsUpdate=true;m.boundingSphere=null}
    for(const[m,b]of[...arts,...floors]){if(q[b.g])m.matrix.multiplyMatrices(q[b.g],b.M);else m.matrix.copy(b.M);m.matrixWorldNeedsUpdate=true}$('bt').value=t/top()*1000;$('bp').textContent=empty?(t>IN*.5?'トレイを出す':'箱に入れる'):t>END*.5?'広げる':'箱にしまう';play===null?shadeNow():shade()};
  boxG.userData.A=A}
function only(e){empty=e;$('be').textContent=e?'中身を戻す':'底を見る';for(const m of boxG.userData.A)m.visible=!e||/トレイ|箱の|ふた/.test(m.userData[0].nm);for(const[m]of boxG.userData.arts)m.visible=!e}
const wide=()=>(lens(35),go(V(tall()?0:15,30,tall()?20:60),fit(tall()?1080:1000),V(.05,-1,1.05))),below=()=>{lens(10);go(V(tall()?114:114,tall()?-70:-62,8),fit(tall()?650:500),V(0,-.05,1))},close=()=>(lens(35),empty&&now<=IN?go(V(0,50,80),fit(tall()?560:720),V(.25,-1,1.15)):go(V(0,0,45),fit(500),V(.45,-1,.85)));
const nm={buildings:'建物トレイ',tiles:'地形タイルのトレイ',cards:'カードトレイ',base:'箱の身',lid:'箱のふた',board:'共通ボード',rules:'ルールブック',player_red:'プレイヤートレイ（赤）',player_blue:'プレイヤートレイ（青）',player_purple:'プレイヤートレイ（紫）',player_green:'プレイヤートレイ（緑）',resources_a:'資源トレイ',resources_b:'資源トレイ'};
$('bp').onclick=()=>{panel();const to=now>(empty?IN:END)*.5?-1:1;if(calm){setBox(to>0?(empty?IN:END):0);to>0?close():wide()}else{play=to;if(to<0)empty?below():wide()}};$('bt').oninput=e=>{play=null;setBox(e.target.value/1000*top())};
$('be').onclick=()=>{play=null;panel();only(!empty);setBox(0);empty?below():wide();say(empty?'中身を外して、底を見せています':'',4500)};
$('ba').onclick=()=>{play=null;panel();now>(empty?IN*.9:END*.9)?close():empty?below():wide()};
$('bl').onclick=()=>{play=null;panel();lens(35);if(now>=top()-.01)go(V(0,0,100),fit(360),V(0,-.02,1));else{if(now>(empty?IN:17.5))setBox(empty?IN:0);go(V(0,210,150),fit(370),V(0,-1,.12))}};
// ---- 卓上
const LOT=[0,3,4.2],POLE=[-8,-11.6,5],CJ={red:'赤',blue:'青',purple:'紫',green:'緑'},still=/^(lid|print_|buildings$|player_|resources_)/;
const bx=(x,y)=>[(x/1096-.5)*290,(.5-y/756)*200],CELL=[],HOMEW=[351,431,511,591].map(x=>bx(x,521));
for(let k=0;k<13;k++)CELL.push(bx(338.5+57.2*k,160));[238,274,309,345,380,416].forEach((y,r)=>{for(let k=0;k<(r>3?11:10);k++)CELL.push(bx(448.5+34.65*k,y))});[263,335,407].forEach(y=>{for(let k=0;k<6;k++)CELL.push(bx(860+35.4*k,y))});
let cont=false,A=[0,335],WK=[],RN=[],sc,I=[],MM={},K=[],DK=[],board=[],undo=[],ends={2:'開始時',4:'開始時'},tiles=false,round=1,tw=[],key='',rowSpots=[];
const rest=t=>/^flag/.test(t)?new T.Matrix4().makeRotationX(Math.PI/2):new T.Matrix4;
const at=(t,x,y,z,q)=>(q?new T.Matrix4().makeRotationZ(Math.PI).multiply(rest(t)):rest(t)).setPosition(x,y,z),px=i=>[i.M.elements[12],i.M.elements[13],i.M.elements[14]];
const G=t=>geo(TB.types[t].s,TB.types[t].col);
const shuffle=a=>{for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function lotOf(i){const[x,y]=px(i);for(const l of I)if(l.t.startsWith('land_')){const p=px(l);if(Math.abs(x-p[0])<2&&Math.abs(y-p[1]-LOT[1])<2)return l}return null}
let PM={};function drawPieces(){for(const m of[...Object.values(MM),...Object.values(PM)]){tabG.remove(m);m.dispose()}MM={};PM={};const by={};for(const i of I)(by[i.t]??=[]).push(i);
  for(const t in by){const m=new T.InstancedMesh(G(t),mat,by[t].length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;by[t].forEach((i,k)=>{i.k=k;m.setMatrixAt(k,i.M)});MM[t]=m;m.visible=!/^(lid|print_)/.test(t);tabG.add(m);
    if(t.startsWith('b_')){const p=PM[t]=new T.InstancedMesh(plate(TB.types[t].nm),plateMat,by[t].length);p.castShadow=p.receiveShadow=true;p.frustumCulled=false;by[t].forEach((i,k)=>p.setMatrixAt(k,i.M));tabG.add(p)}}shadeNow()}
const setM=(i,M)=>{for(const m of[MM[i.t],PM[i.t]])if(m){m.setMatrixAt(i.k,M);m.instanceMatrix.needsUpdate=true}};
const upd=i=>setM(i,i.M);
const cg=new T.BoxGeometry(63,88,.6);
function cardMesh(c){c.o&&tabG.remove(c.o);const f=paper(face(c.f)),b=paper(cardBack(c.b));c.o=new T.Mesh(cg,[edge,edge,edge,edge,c.up?f:b,edge]);c.o.position.set(c.x,c.y,c.z+.3);c.o.rotation.z=c.r?Math.PI:0;c.o.castShadow=c.o.receiveShadow=true;c.o.userData=c;tabG.add(c.o)}
function deckMesh(d){d.o&&tabG.remove(d.o);d.o=null;if(!d.l.length)return;const h=d.l.length*d.th;d.o=new T.Mesh(new T.BoxGeometry(63,88,h),[edge,edge,edge,edge,paper(cardBack(d.b)),edge]);d.o.position.set(d.x,d.y,h/2);d.o.castShadow=d.o.receiveShadow=true;d.o.userData=d;tabG.add(d.o)}
const snap=()=>({r:round,x:I.filter(i=>i.x).map(i=>[i.t,i.H.elements.slice()]),p:I.map(i=>i.M.elements.slice()),c:K.map(({f,b,up,x,y,z,r})=>({f,b,up,x,y,z,r})),d:DK.map(d=>d.l.slice())});
function extras(x){I=I.filter(i=>!i.x);for(const[t,h]of x||[]){const H=new T.Matrix4().fromArray(h);I.push({t,M:H.clone(),H,x:1})}for(const t of['wood','stone','bread','coin','coin5'])if(MM[t])redraw(t)}
function restore(s){round=s.r;extras(s.x);s.p.forEach((m,k)=>I[k]&&I[k].M.fromArray(m));K.forEach(c=>tabG.remove(c.o));K=s.c.map(c=>({...c}));K.forEach(cardMesh);DK.forEach((d,k)=>{d.l=s.d[k]||[];deckMesh(d)});tw=[];I.forEach(upd);shadeNow()}
const keep=()=>{undo.push(snap());if(undo.length>40)undo.shift()};
function save(){try{const o=I.map((i,k)=>[k,...i.M.elements.map(v=>Math.round(v*100)/100)]).filter((r,k)=>I[k].H.elements.some((v,j)=>Math.abs(v-I[k].M.elements[j])>.02));localStorage.setItem('insula_table_v3_'+key,JSON.stringify({r:round,x:I.filter(i=>i.x).map(i=>[i.t,i.H.elements.map(v=>Math.round(v*100)/100)]),o,c:snap().c,d:snap().d}))}catch{}}
function setTable(n,fresh){key=n+ends[n];sc=TB.scenes.find(s=>s.t===n+'人の'+ends[n]);tabG.clear();MM={};K=[];DK=[];undo=[];tw=[];panel();cont=false;round=ends[n]==='終了時'?12:1;
  A=sc.act||[0,335];WK=TB.work.map(p=>[p[0]+A[0],p[1]+A[1]-335]);RN=TB.rounds.map(p=>[p[0]+A[0],p[1]+A[1]-335]);
  I=sc.items.map(([t,x,y,z,q])=>{const l=t.startsWith('flag_');return{t,M:at(t,l?x+8+POLE[0]:x,l?y+13+POLE[1]:y,l?POLE[2]:z,q)}});
  for(const[t,r,x,y,z]of sc.bodies){const q=TB.rot[r];I.push({t,M:/^(lid|print_)/.test(t)?GONE():new T.Matrix4().set(q[0],q[3],q[6],x,q[1],q[4],q[7],y,q[2],q[5],q[8],z,0,0,0,1)})}
  for(const i of I){i.H=i.M.clone();if(TR.t[i.t])tabG.add(trayArt(i.t,i.M))}
  board=[];const bd=(f,w,h,z,x,y,nm,q)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,z),[dark,dark,dark,dark,paper('boards/'+f),dark]);m.position.set(x,y,z/2);m.rotation.z=q?Math.PI:0;m.receiveShadow=m.castShadow=true;m.userData={f,nm,x,y,w,h,z};tabG.add(m);board.push(m)};
  bd(TB.action,580,290,2.2,A[0],A[1],'アクションボード');for(const[c,x,y,q]of sc.seats)bd(TB.boards[CJ[c]],290,200,1.5,x,y,'個人ボード（'+CJ[c]+'）',q);
  // 山札は、場に出ている分を除いた残りを切って作る
  const used={},goals=shuffle(TB.goals.slice());for(const c of sc.cards)if(c.f)used[c.f]=(used[c.f]||0)+1;const seen=new Set(I.filter(i=>i.t.startsWith('b_')&&lotOf(i)).map(i=>TB.plan[i.t]));
  const pile=[];for(const f in TB.qty){let q=TB.qty[f];if(ends[n]==='開始時');else if(!(ends[n]==='終了時'&&seen.has(f)))q-=used[f]||0;else q-=(used[f]||0)+1;for(;q-->0;)pile.push(f)}shuffle(pile);if(sc.t.endsWith('終了時'))pile.length=Math.min(pile.length,24);
  const gl=goals.filter(g=>!used[g]),begin=ends[n]==='開始時';rowSpots=[];
  // 公開目標は19枚から7枚。最初の2枚(R4用)には、R4で使えないカードを入れない
  const pb=shuffle(TB.pub.slice()),first=pb.filter(f=>!TB.late.includes(f)).slice(0,2),pubs=[...first,...pb.filter(f=>!first.includes(f)).slice(0,5)];
  for(const c of sc.cards){const[x,y]=c.p;if(c.h>1)DK.push({b:c.back,x,y,l:c.back==='設計図'?pile:gl,th:.29});else{const b=c.back||(TB.goals.includes(c.f)?'個人目標':c.f.startsWith('public')?'公開目標':'設計図');const f=begin&&b==='公開目標'?pubs.shift():begin&&b==='設計図'&&c.f&&c.f!==TB.plan.b_casa?pile.pop():c.f||(b==='設計図'?pile.pop():gl.pop());K.push({f,b,up:!c.back,x,y,z:c.z,r:c.r});rowSpots.push([x,y,0,b])}}
  K.forEach(cardMesh);DK.forEach(deckMesh);
  if(!fresh)try{const s=JSON.parse(localStorage.getItem('insula_table_v3_'+key));if(s){round=s.r;extras(s.x);for(const[k,...m]of s.o)I[k]?.M.fromArray(m);K.forEach(c=>tabG.remove(c.o));K=s.c;K.forEach(cardMesh);DK.forEach((d,k)=>{d.l=s.d[k]||[];deckMesh(d)});cont=true}}catch{}
  if(begin&&!cont)shuffleIsland(n);drawPieces();$('tn').textContent=ends[n]}
// 島を並べ替える。中央の島と首都はそのまま、地形の枚数も同じ。どの席から見ても同じ形になるよう、対になる所には同じ地形を置く
function shuffleIsland(n){const L=I.filter(i=>/^land_(forest|mountain|field|plain|ruin)$/.test(i.t)),C=L.map(i=>px(i)),k=p=>Math.round(p[0])+','+Math.round(p[1]),ix=new Map(C.map((p,i)=>[k(p),i])),c=.5,s=Math.sqrt(3)/2;
  const ops=n==='4'||n===4?[p=>[-p[0],-p[1]],p=>[c*p[0]+s*p[1],s*p[0]-c*p[1]],p=>[-c*p[0]-s*p[1],-s*p[0]+c*p[1]]]:[p=>[-p[0],-p[1]]],seen=new Set,O4=[],O2=[];
  C.forEach((p,i)=>{if(seen.has(i))return;const o=[...new Set([i,...ops.map(f=>ix.get(k(f(p))))])];if(o.some(v=>v===undefined))throw Error('島の対が見つかりません');o.forEach(v=>seen.add(v));(o.length===4?O4:O2).push(o)});
  const num={};for(const i of L)num[i.t]=(num[i.t]||0)+1;const caps=I.filter(i=>i.t==='land_capital').map(px);
  for(let z=0;z<3000;z++){const left={...num},T0=Array(L.length);let ok=true;for(const o of[...shuffle(O2.slice()),...shuffle(O4.slice())]){const bag=[];for(const t in left)if(left[t]>=o.length)for(let j=0;j<left[t];j++)bag.push(t);if(!bag.length){ok=false;break}const t=bag[Math.random()*bag.length|0];left[t]-=o.length;for(const v of o)T0[v]=t}
    if(!ok||!caps.every(q=>['land_forest','land_plain'].every(t=>C.some((p,i)=>T0[i]===t&&Math.hypot(p[0]-q[0],p[1]-q[1])<41))))continue;
    const at0={};T0.forEach((t,i)=>(at0[t]??=[]).push(C[i]));for(const i of L){const p=at0[i.t].pop();i.M.setPosition(p[0],p[1],0)}return true}return false}
// 当たり判定。小さい駒は少し広めに受ける
const ray=new T.Raycaster,probe=new T.Mesh(undefined,mat),im=new T.Matrix4,lr=new T.Ray,bb=new T.Box3,hp=V();probe.matrixAutoUpdate=false;
function hits(r,pad,skip){const o=[];for(const i of I){if(i===skip)continue;const g=G(i.t);lr.copy(r.ray).applyMatrix4(im.copy(i.M).invert());bb.copy(g.boundingBox);if(pad&&movable(i)&&!i.t.startsWith('land_'))bb.expandByScalar(pad);if(lr.intersectBox(bb,hp))o.push([hp.applyMatrix4(i.M).distanceTo(r.ray.origin),i])}return o.sort((a,b)=>a[0]-b[0])}
function exact(r,i){probe.geometry=G(i.t);probe.matrixWorld.copy(i.M);const h=[];probe.raycast(r,h);return h.length?Math.min(...h.map(x=>x.distance)):Infinity}
const RES=/^(wood|stone|bread|coin5?)$/,GONE=()=>new T.Matrix4().setPosition(5000,5000,-900),gone=i=>i.M.elements[14]<-500;
const bank=(x,y)=>I.some(k=>/^resources_/.test(k.t)&&Math.abs(px(k)[0]-x)<57&&Math.abs(px(k)[1]-y)<49),atHome=i=>Math.hypot(...[12,13,14].map(k=>i.M.elements[k]-i.H.elements[k]))<.5;
function redraw(t){tabG.remove(MM[t]);MM[t].dispose();const l=I.filter(i=>i.t===t),m=new T.InstancedMesh(G(t),mat,l.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;l.forEach((i,k)=>{i.k=k;m.setMatrixAt(k,i.M)});MM[t]=m;tabG.add(m)}
function refill(i){const h=i.H;if(!bank(h.elements[12],h.elements[13])||atHome(i)||I.some(k=>k!==i&&k.t===i.t&&Math.hypot(px(k)[0]-h.elements[12],px(k)[1]-h.elements[13],px(k)[2]-h.elements[14])<.5))return;const g=I.find(k=>k.t===i.t&&gone(k)&&k.x);if(g){g.M.copy(h);g.H=h.clone();upd(g)}else{I.push({t:i.t,M:h.clone(),H:h.clone(),x:1});redraw(i.t)}}
const movable=i=>!still.test(i.t)&&(tiles||!i.t.startsWith('land_'));
function pick(r){let best=null,d=Infinity;for(const[t,i]of hits(r,0)){if(t>d)break;const e=exact(r,i);if(e<d){d=e;best={i,d:e}}}
  for(const h of r.intersectObjects([...K.map(c=>c.o),...DK.map(x=>x.o).filter(Boolean),...board],false)){if(h.distance<d){d=h.distance;const u=h.object.userData;best={d,...(K.includes(u)?{c:u}:DK.includes(u)?{k:u}:{b:u})}}break}
  if(!best||!(best.i&&movable(best.i))&&!best.c&&!best.k){const n=hits(r,3.5).find(([,i])=>movable(i)&&!i.t.startsWith('land_'));if(n&&n[0]<d+25)return{i:n[1],d:n[0]}}return best}
const dr=new T.Raycaster;function floor(x,y,skip){dr.set(V(x,y,300),V(0,0,-1));let z=0;for(const b of board){const u=b.userData;if(Math.abs(x-u.x)<u.w/2&&Math.abs(y-u.y)<u.h/2)z=u.z}
  for(const c of K)if(c!==skip&&Math.abs(x-c.x)<31.5&&Math.abs(y-c.y)<44)z=Math.max(z,c.z+.6);for(const c of DK)if(c.l.length&&Math.abs(x-c.x)<31.5&&Math.abs(y-c.y)<44)z=Math.max(z,c.l.length*c.th);
  for(const[,i]of hits(dr,0,skip)){const e=exact(dr,i);if(e<300-z)z=300-e}return z}
const near=(l,x,y,r)=>{let b=null;for(const p of l){const d=Math.hypot(p[0]-x,p[1]-y);if(d<r){r=d;b=p}}return b};
const land=(x,y,skip)=>{const l=near(I.filter(i=>i.t.startsWith('land_')&&i!==skip).map(i=>[...px(i),i]),x,y,21);return l&&l[3]};
const seat=()=>sc.seats.flatMap(([c,X,Y,q])=>CELL.map(p=>q?[X-p[0],Y-p[1]]:[p[0]+X,p[1]+Y])),wseat=()=>sc.seats.flatMap(([c,X,Y,q])=>HOMEW.map(p=>q?[X-p[0],Y-p[1],c]:[p[0]+X,p[1]+Y,c]));
const free=(l,me,r=5)=>l.filter(p=>!I.some(i=>i!==me&&i.t.split('_')[0]===me.t.split('_')[0]&&Math.hypot(px(i)[0]-p[0],px(i)[1]-p[1])<r&&px(i)[2]<6));
// 置き先。吸い付く所があればそこ、なければ下にある物の上
function spot(i,x,y){const t=i.t;let p;
  if(/^flag_/.test(t)){const l=land(x,y);if(l){p=px(l);return{M:at(t,p[0]+POLE[0],p[1]+POLE[1],p[2]+POLE[2]),s:1}}}
  if(/^(b_|peak)/.test(t)){const l=land(x,y);if(l){p=px(l);return{M:at(t,p[0]+LOT[0],p[1]+LOT[1],p[2]+LOT[2]),s:1,l}}const h=I.find(k=>k.t==='buildings');if(h){const q=px(h),o=i.H.elements,inn=(a,b)=>Math.abs(a-q[0])<114&&Math.abs(b-q[1])<99;if(inn(x,y)&&inn(o[12],o[13]))return{M:i.H.clone(),s:1}}}
  if(/^worker_/.test(t)){p=near(free(WK,i),x,y,13)||near(free(wseat(),i),x,y,11);if(p)return{M:at(t,p[0],p[1],floor(p[0],p[1],i)<2?1.5:2.2),s:1}}
  if(/^cube_/.test(t)){p=near(seat(),x,y,7);if(p){let z=1.5;while(I.some(k=>k!==i&&/^cube_/.test(k.t)&&Math.hypot(px(k)[0]-p[0],px(k)[1]-p[1])<4&&Math.abs(px(k)[2]-z)<3))z+=7;return{M:at(t,p[0],p[1],z),s:1}}}
  if(t==='round'){p=near(RN,x,y,24);if(p)return{M:at(t,p[0],p[1],2.2),s:1,n:RN.indexOf(p)+1}}
  if(/^land_/.test(t)){const L=I.filter(k=>k!==i&&k.t.startsWith('land_')).map(px),c=[];for(const q of L)for(let k=0;k<6;k++){const a=k*Math.PI/3,n=[q[0]+40*Math.cos(a),q[1]+40*Math.sin(a)];if(!L.some(z=>Math.hypot(z[0]-n[0],z[1]-n[1])<20))c.push(n)}p=near(c,x,y,26);return{M:at(t,...(p||[x,y]),0),s:!!p}}
  if(RES.test(t)&&bank(x,y)){const h=i.H.elements;return bank(h[12],h[13])&&!I.some(k=>k!==i&&k.t===t&&Math.hypot(px(k)[0]-h[12],px(k)[1]-h[13],px(k)[2]-h[14])<.5)?{M:i.H.clone(),s:1}:{M:GONE(),s:0,back:1}}
  if(/^coin/.test(t)){p=near(I.filter(k=>k!==i&&k.t===t).map(px),x,y,8);if(p)[x,y]=p}
  return{M:at(t,x,y,floor(x,y,i)),s:0}}
const ring=new T.Mesh(new T.RingGeometry(8,10,40),new T.MeshBasicMaterial({color:'#ffd76a',transparent:true,opacity:.9,depthTest:false}));ring.visible=false;ring.renderOrder=9;S.add(ring);
const frame=new T.LineLoop(new T.BufferGeometry().setFromPoints([[-33,-45.5],[33,-45.5],[33,45.5],[-33,45.5]].map(p=>V(p[0],p[1],0))),new T.LineBasicMaterial({color:'#ffd76a',depthTest:false}));frame.visible=false;frame.renderOrder=9;S.add(frame);
let dn=null,dg=null;const setRay=e=>{ray.setFromCamera(new T.Vector2(e.clientX/VW*2-1,1-e.clientY/VH*2),cam);return ray};
const pt=(e,z)=>{const r=setRay(e).ray,k=(z-r.origin.z)/r.direction.z;return[r.origin.x+r.direction.x*k,r.origin.y+r.direction.y*k]};
const touch=new Set;
cv.addEventListener('pointerdown',e=>{fly=null;touch.add(e.pointerId);if(touch.size>1){if(dg)drop(null,true);dn=null;O.enabled=true;return}dn=[e.clientX,e.clientY];if(mode==='box'||mode==='case'||mode==='now')return;const h=pick(setRay(e));
  if(h&&(h.c||h.k||h.i&&movable(h.i))){O.enabled=false;const z=h.i?px(h.i)[2]:h.c?h.c.z:h.k.l.length*h.k.th,q=pt(e,z),o=h.i?px(h.i):h.c?[h.c.x,h.c.y]:[h.k.x,h.k.y];dg={...h,z,dx:o[0]-q[0],dy:o[1]-q[1],on:0,id:e.pointerId};if(h.i&&!/^land/.test(h.i.t)&&Math.hypot(dg.dx,dg.dy)>12)dg.dx=dg.dy=0;try{cv.setPointerCapture(e.pointerId)}catch{}}},true);
cv.addEventListener('pointermove',e=>{if(!dg||e.pointerId!==dg.id)return;if(!dg.on){if(Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<6)return;dg.on=1;panel();keep();
    if(dg.k){const d=dg.k;dg.c={f:d.l.pop(),b:d.b,up:false,x:d.x,y:d.y,z:20};K.push(dg.c);cardMesh(dg.c);deckMesh(d)}if(dg.i?.t.startsWith('land_')){const p=px(dg.i);dg.with=I.filter(k=>k!==dg.i&&!still.test(k.t)&&!k.t.startsWith('land_')&&Math.hypot(px(k)[0]-p[0],px(k)[1]-p[1])<20).map(k=>[k,px(k).map((v,j)=>v-p[j])])}}
  let[x,y]=pt(e,dg.z);x+=dg.dx;y+=dg.dy;x=Math.max(-900,Math.min(900,x));y=Math.max(-700,Math.min(900,y));dg.x=x;dg.y=y;
  if(dg.i){dg.sp=spot(dg.i,x,y);dg.i.M.copy(rest(dg.i.t)).setPosition(x,y,(dg.i.t.startsWith('land_')?14:28));upd(dg.i);for(const[k,o]of dg.with||[]){k.M.setPosition(x+o[0],y+o[1],14+o[2]);upd(k)}const p=dg.sp.M.elements;ring.visible=!!dg.sp.s;ring.position.set(p[12],p[13],p[14]+.6)}
  else{dg.c.o.position.set(x,y,24);dg.c.o.rotation.z=far(y)?Math.PI:0;const s=cardSpot(dg.c,x,y);frame.visible=s[2];frame.position.set(s[0],s[1],3)}shade()});
const far=y=>sc.act&&y>255?1:0;
function cardSpot(c,x,y){let b=null,d=1;for(const p of[...rowSpots,...DK.map(d=>[d.x,d.y,d,d.b])]){if(p[3]!==c.b||!p[2]&&K.some(k=>k!==c&&Math.hypot(k.x-p[0],k.y-p[1])<8))continue;const q=Math.max(Math.abs(x-p[0])/42,Math.abs(y-p[1])/56);if(q<d){d=q;b=p}}return b?[b[0],b[1],true,b[2]]:[x,y,false]}
function drop(e,cancel){const g=dg;dg=null;ring.visible=frame.visible=false;O.enabled=true;if(!g?.on)return g;if(cancel){restore(undo.pop());return}
  if(g.i){const s=g.sp;if(s.l){const o=I.find(k=>k!==g.i&&/^(b_|peak)/.test(k.t)&&lotOf(k)===s.l);if(o){sendTray(o);say((TB.types[o.t].nm)+'を外して、置き換えました',2200)}}if(s.n)round=s.n;g.i.M.copy(s.M);upd(g.i);if(RES.test(g.i.t))refill(g.i);if(g.with){const p=px(g.i);for(const[k,o]of g.with){k.M.setPosition(p[0]+o[0],p[1]+o[1],p[2]+o[2]);upd(k)}}}
  else{const c=g.c,s=cardSpot(c,g.x,g.y);if(s[3]){K.splice(K.indexOf(c),1);tabG.remove(c.o);s[3].l.push(c.f);deckMesh(s[3])}else{c.x=s[0];c.y=s[1];c.r=far(c.y);c.z=Math.max(...[[0,0],[-30,42],[30,42],[-30,-42],[30,-42]].map(o=>{let z=0;for(const b of board){const u=b.userData;if(Math.abs(c.x+o[0]-u.x)<u.w/2&&Math.abs(c.y+o[1]-u.y)<u.h/2)z=u.z}for(const k of K)if(k!==c&&Math.abs(c.x-k.x)<63&&Math.abs(c.y-k.y)<88)z=Math.max(z,k.z+.65);return z}));cardMesh(c)}}
  shadeNow();save();return null}
// 建物の戻り先はトレイ。最初から島にあった建物は、空いている所の横に置く
function sendTray(i){const h=I.find(k=>k.t==='buildings'),p=px(h),same=Math.abs(i.H.elements[12]-p[0])<114&&Math.abs(i.H.elements[13]-p[1])<99;if(same)return tween(i,i.H.clone());let x=p[0]+138,y=p[1]+85;while(I.some(k=>k!==i&&Math.hypot(px(k)[0]-x,px(k)[1]-y)<22)){y-=24;if(y<p[1]-90){y=p[1]+85;x+=30}}tween(i,at(i.t,x,y,0))}
function tween(i,M){tw=tw.filter(a=>a.i!==i);if(calm){i.M.copy(M);upd(i);return}tw.push({i,a:px(i),M:M.clone(),t:performance.now()});i.M.copy(M);}
cv.addEventListener('pointercancel',e=>{touch.delete(e.pointerId);if(dg)drop(null,true)});
cv.addEventListener('pointerup',e=>{touch.delete(e.pointerId);const was=dg;let h=null;if(dg)h=drop(e);if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6||was&&!h)return;setRay(e);mode==='box'||mode==='case'?tapBox():tapTable(pick(ray))});
function tapBox(){const h=ray.intersectObjects(boxG.userData.A.filter(m=>m.visible),false)[0];if(!h)return panel();let b=h.object.userData[h.instanceId];if(/^(箱の身の印刷|ふたの印刷)/.test(b.nm))b=D.bodies.find(x=>x.nm===(b.g==='lid'?'箱のふた':'箱の身'));const s=D.shapes[b.s],d=s.hi.map((v,i)=>((v-s.lo[i])*(i===2&&/目標カード/.test(b.nm)?b.m[10]:1)).toFixed(1)),k=b.g.match(/^pboard_(\d)/);
  panel(jp(b.nm),(nm[b.g]&&nm[b.g]!==b.nm?'しまう所　'+nm[b.g]+'　':'')+`${d[0]} × ${d[1]} × ${d[2]} mm`,k?[['大きく見る',()=>zoom('boards/'+TB.boards['赤青紫緑'[k[1]]],b.nm,1096,756)]]:b.g==='buildings'?[['近くで見る',()=>{panel();go(V(D.org.buildings[0],D.org.buildings[1],15),fit(tall()?262:270),V(0,-.55,1))}]]:b.g==='rules'?[['説明書を読む',()=>{location.hash='rules'}]]:[])}
const jp=s=>s.replace('(red)','（赤）').replace('(blue)','（青）').replace('(purple)','（紫）').replace('(green)','（緑）'),zoom=(src,t,w,h)=>window.__show([{src:src+'.webp',t,w,h}],0);
function panel(t,s,bs=[]){$('bcard').hidden=!t;if(!t)return;$('bcard').querySelector('b').textContent=t;$('bcard').querySelector('span').textContent=s||'';const d=$('bcard').querySelector('div');d.textContent='';for(const[n,f]of bs){const b=document.createElement('button');b.textContent=n;b.onclick=f;d.append(b)}}
const cn=c=>TB.names[c.f].replace(/（.*/,'');
// ---- いまの対局。ゲーム本体が書き出した状況のとおりに並べる（見るだけ）
let NS=null;const who=i=>NS.names?.[i]||'P'+(i+1),hiOf=t=>{const s=D.shapes[TB.types[t].s];return s.hi[2]-Math.min(0,s.lo[2])};
const nowTxt=s=>s.over?'ゲーム終了':s.setup?'準備中（個人目標を選んでいます）':`第${s.round}ラウンド　${who(s.turn)}の番`;
function setNow(s,move){NS=s;const L=layout(s,TB,hiOf,LOT,POLE),old=move?I.map(i=>[i.t,...px(i)]):[];key='now';sc=L;A=L.A;tabG.clear();MM={};PM={};undo=[];tw=[];round=s.round;WK=TB.work.map(p=>[p[0]+A[0],p[1]+A[1]-335]);RN=TB.rounds.map(p=>[p[0]+A[0],p[1]+A[1]-335]);rowSpots=[];
  I=L.items.map(o=>({t:o.t,M:at(o.t,o.x,o.y,o.z,o.q)}));for(const{t,r,x,y,z}of L.tray){const q=TB.rot[r];I.push({t,M:new T.Matrix4().set(q[0],q[3],q[6],x,q[1],q[4],q[7],y,q[2],q[5],q[8],z,0,0,0,1)})}
  for(const i of I){i.H=i.M;if(TR.t[i.t])tabG.add(trayArt(i.t,i.M))}
  board=[];const bd=(f,w,h,z,x,y,nm,q,p)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,z),[dark,dark,dark,dark,paper('boards/'+f),dark]);m.position.set(x,y,z/2);m.rotation.z=q?Math.PI:0;m.receiveShadow=m.castShadow=true;m.userData={f,nm,x,y,w,h,z,p};tabG.add(m);board.push(m)};
  bd(TB.action,580,290,2.2,A[0],A[1],'アクションボード');L.seats.forEach(([c,x,y,q],i)=>bd(TB.boards[CJ[c]],290,200,1.5,x,y,who(i),q,s.p[i]));
  K=L.cards;K.forEach(cardMesh);DK=L.decks;DK.forEach(deckMesh);drawPieces();
  // 前と場所が変わった駒だけ、元の場所から動かして見せる
  if(move&&!calm){const by={},n={};for(const o of old)(by[o[0]]??=[]).push(o);for(const t in by){const N=I.filter(i=>i.t===t),O=by[t];for(let a=N.length-1;a>=0;a--){const p=px(N[a]),b=O.findIndex(o=>Math.hypot(o[1]-p[0],o[2]-p[1],o[3]-p[2])<.6);if(b>=0){O.splice(b,1);N.splice(a,1)}}for(const i of N){const o=O.shift();if(o)tw.push({i,a:o.slice(1),M:i.M.clone(),t:performance.now()})}}}
  $('nw').textContent=nowTxt(s)+(s.shot?'（開いた時の様子）':'');dirty=true}
function news(s){if(!good(s)||mode!=='now')return;const same=NS&&JSON.stringify(s)===JSON.stringify(NS);if(same)return;const n=NS;panel();setNow(s,n&&n.n===s.n);if(!n||n.n!==s.n){vi=0;views()[0][1]()}}
addEventListener('storage',e=>{if(e.key===KEY&&!NS?.shot)news(read())});addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.insulaNow)news(e.data.insulaNow)});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode==='now'&&!NS?.shot)news(read())});
function tapNow(h){const big=f=>['大きく見る',()=>zoom(face(f),TB.names[f],600,839)];if(h.k)return panel(h.k.b+'の山札','残り'+h.k.l.length+'枚');if(h.c)return h.c.up?panel(cn(h.c),h.c.b+'カード',[big(h.c.f)]):panel('裏向きのカード',h.c.b+'カード');
  if(h.b){const p=h.b.p,v=['大きく見る',()=>zoom('boards/'+h.b.f,h.b.nm,p?1096:2192,p?756:1096)];return panel(h.b.nm,p?`木材${p.w}　石材${p.s}　食料${p.f}　貨幣${p.c}　武力${p.mil}`:nowTxt(NS),[v])}
  const i=h.i,t=i.t,n=jp(TB.types[t].nm),own=l=>{const p=px(l),f=I.find(k=>k.t.startsWith('flag_')&&Math.hypot(px(k)[0]-p[0]-POLE[0],px(k)[1]-p[1]-POLE[1])<2);return f?who(CL.indexOf(f.t.slice(5)))+'の土地':'だれの土地でもありません'};
  if(t.startsWith('b_')){const l=lotOf(i);return panel(n,l?own(l):'まだ建っていません',[big(TB.plan[t])])}if(t.startsWith('land_')){const o=I.find(k=>/^(b_|peak)/.test(k.t)&&lotOf(k)===i);return panel(n,own(i)+(o?'　'+jp(TB.types[o.t].nm):''))}
  const c=CL.findIndex(c=>t.endsWith('_'+c));panel(still.test(t)?nm[t]||n:n,c>=0&&c<NS.n?who(c):'')}
function tapTable(h){if(!h)return panel();if(mode==='now')return tapNow(h);const big=f=>()=>zoom(face(f),TB.names[f],600,839);
  if(h.k)return panel(h.k.b+'の山札','残り'+h.k.l.length+'枚。引っぱると、裏向きのまま1枚引けます',[['1枚めくる',()=>{turn(h.k);tapTable(h)}],['切り直す',()=>{keep();shuffle(h.k.l);save();say('山札を切りました',1500)}]]);
  if(h.c){const c=h.c;return panel(c.up?cn(c):'裏向きのカード',c.b+'カード',[...(c.up?[['大きく見る',big(c.f)]]:[]),...(c.up&&spare(c.f)?[['この建物の駒を出す',()=>{keep();const i=spare(c.f);tween(i,at(i.t,c.x,c.y-8,c.z+.7));save();panel(TB.types[i.t].nm,'カードの上に出しました。土地まで動かして建てます')}]]:[]),['裏返す',()=>{keep();c.up=!c.up;cardMesh(c);shadeNow();save();tapTable({c})}]])}
  if(h.b){const n=t=>I.filter(i=>i.t===t&&Math.abs(px(i)[0]-h.b.x)<h.b.w/2&&Math.abs(px(i)[1]-h.b.y)<h.b.h/2).length;h.b.sub=h.b.w>300?'':`木材${n('wood')}　石材${n('stone')}　食料${n('bread')}　貨幣${n('coin')+5*n('coin5')}`}
  if(h.b)return panel(h.b.nm,h.b.sub||`${h.b.w} × ${h.b.h} mm`,[['大きく見る',()=>zoom('boards/'+h.b.f,h.b.nm,h.b.w>300?2192:1096,h.b.w>300?1096:756)]]);
  const i=h.i,t=i.t,n=jp(TB.types[t].nm);
  if(t.startsWith('b_')){const l=lotOf(i);return panel(n,l?TB.types[l.t].nm+'の上':'まだ建てていません',[['カードを見る',big(TB.plan[t])],...(l?[['別の建物に替える',()=>choose(l,i)],['島から外す',()=>{keep();sendTray(i);save();panel()}]]:[])])}
  if(t.startsWith('land_')){const o=I.find(k=>/^(b_|peak)/.test(k.t)&&lotOf(k)===i);return panel(n,o?jp(TB.types[o.t].nm)+'が建っています':'空き地',[[o?'別の建物に替える':'建物を選んで建てる',()=>choose(i,o)]])}
  if(/^(lid|print_)/.test(t))return panel('箱のふた');if(still.test(t))return panel(nm[t]||n,'中の駒は、つまんで出せます');panel(n,'つまんで動かせます')}
const inTray=i=>{const h=px(I.find(k=>k.t==='buildings')),p=px(i);return Math.abs(p[0]-h[0])<114&&Math.abs(p[1]-h[1])<99},spare=f=>I.find(i=>TB.plan[i.t]===f&&inTray(i));
function turn(d){if(!d.l.length)return;keep();const c={f:d.l.pop(),b:d.b,up:true};let p=d.b==='設計図'&&rowSpots.filter(s=>s[1]===d.y).find(s=>!K.some(k=>Math.hypot(k.x-s[0],k.y-s[1])<30));if(!p){p=[Math.max(...DK.map(k=>k.x))+70,d.y];while(K.some(k=>Math.hypot(k.x-p[0],k.y-p[1])<30))p=[p[0]+67,p[1]]}Object.assign(c,{x:p[0],y:p[1],z:0});K.push(c);cardMesh(c);deckMesh(d);shadeNow();save()}
// 建物を選ぶ一覧。トレイに残っているものだけ選べる
function choose(l,old){const L=$('pl');L.textContent='';$('pk').querySelector('h2').textContent=l?'建物を選ぶ':'建物を探す';for(const t of Object.keys(TB.plan)){const left=I.filter(i=>i.t===t&&!lotOf(i)),b=document.createElement('button'),g=document.createElement('img');g.loading='lazy';g.src=face(TB.plan[t])+'.webp';g.width=600;g.height=839;g.alt='';b.append(g,TB.types[t].nm+(left.length?'':'（残りなし）'));b.disabled=!left.length;
    b.onclick=()=>{$('pk').hidden=true;if(!l){const i=left[0],p=px(i);go(V(p[0],p[1],10),fit(150),V(0,-.7,1));tapTable({i});return}keep();const i=left[0],p=px(l);if(old)sendTray(old);tween(i,at(t,p[0]+LOT[0],p[1]+LOT[1],p[2]+LOT[2]));save();panel()};L.append(b)}$('pk').hidden=false;$('pk').scrollTop=0}
$('px').onclick=()=>$('pk').hidden=true;
const views=()=>[['全体',()=>sc.act?go(V(-176,-50,0),fit(tall()?1400:1140),V(0,-.5,1)):go(V(0,tall()?120:105,0),fit(tall()?mode==='now'?1420:1330:1130),V(0,-.62,1))],['島',()=>go(V(0,0,8),fit(410),V(.1,-1,.95))],['建物トレイ',()=>{const h=px(I.find(i=>i.t==='buildings'));go(V(h[0],h[1],15),fit(tall()?262:270),V(0,-.55,1))}],['アクションボード',()=>go(V(A[0],A[1],0),fit(tall()?600:640),V(0,-.45,1))],...sc.seats.map(([c,x,y,q],i)=>[mode==='now'?who(i)+'の手元':'手元（'+CJ[c]+'）',()=>go(V(sc.act?x+(x<-176?-40:40):x*1.12,y,0),fit(tall()?430:480),V(0,q?.55:-.55,1))]),...(sc.act?[['向こうの席から見た全体',()=>go(V(-176,50,0),fit(tall()?1400:1140),V(0,.5,1))]]:[])];let vi=0;
$('tv').onclick=()=>{const v=views();vi=(vi+1)%v.length;v[vi][1]();say(v[vi][0],1300)};
$('tu').onclick=()=>{if(!undo.length)return say('これより前はありません',1500);restore(undo.pop());save();panel()};
$('tr').onclick=()=>{if(round>=12)return say('12ラウンドで終わりです',2000);keep();round++;const m=I.find(i=>i.t==='round');tween(m,at('round',...RN[round-1],2.2));let n=0;
  for(const i of I)if(i.t.startsWith('worker_')){const[x,y]=px(i);if(Math.abs(x-A[0])<290&&Math.abs(y-A[1])<145){const p=free(wseat().filter(s=>s[2]===i.t.slice(7)),i)[0];if(p){tween(i,at(i.t,p[0],p[1],1.5));n++}}}say(`${round}ラウンド目${n?'。ワーカーを手元に戻しました':''}`,2500);save()};
$('tm').onclick=()=>$('tx').hidden=!$('tx').hidden;const shut=f=>()=>{$('tx').hidden=true;f()};
$('tn2').onclick=shut(()=>{ends[mode]=ends[mode]==='開始時'?'終了時':'開始時';setTable(mode);lab()});$('tf').onclick=shut(()=>choose(null));document.querySelectorAll('#tbar [data-k]').forEach(b=>b.onclick=()=>{panel();$('tx').hidden=true;toggle(b.dataset.k)});$('tl').onclick=()=>{tiles=!tiles;lab()};$('t0').onclick=shut(()=>{const u=snap();setTable(mode,true);undo=[u];save();say(ends[mode]==='開始時'?'カードと島を切り直して、最初から始めます':'最初の並びに戻しました',2500)});
const lab=()=>{$('t0').textContent=ends[mode]==='開始時'?'カードと島を切り直して最初から':'最初の並びに戻す';$('tl').textContent='島のタイル：'+(tiles?'動かせる':'固定');$('tn2').textContent=ends[mode]==='開始時'?'終了時の並びを見る':'開始時の並びにする'};
let last=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.4,(t-last)/1000);last=t;if(!['box','2','4','case','now'].includes(document.body.dataset.tab))return;slow+=(dt-slow)*.1;
  const boxy=mode==='box'||mode==='case';if(boxy&&play!==null){const n=now+play*dt*(play>0?1.7:4);const e1=empty&&play>0?IN:top();if(play>0&&n>=e1||n<=0){const p=play;play=null;setBox(p>0?e1:0);p>0?close():wide()}else setBox(n)}
  if(tw.length){for(const a of tw){const k=Math.min(1,(performance.now()-a.t)/450),e=k*k*(3-2*k),p=a.M.elements,m=a.M.clone().setPosition(a.a[0]+(p[12]-a.a[0])*e,a.a[1]+(p[13]-a.a[1])*e,a.a[2]+(p[14]-a.a[2])*e+Math.sin(k*Math.PI)*40);setM(a.i,k<1?m:a.i.M);a.x=k>=1}tw=tw.filter(a=>!a.x);tw.length?shade():shadeNow()}
  if(fly){const k=Math.min(1,(t-fly.t)/fly.d),e=1-(1-k)**3;O.target.lerpVectors(fly.a,fly.b,e);cam.position.lerpVectors(fly.c,fly.e,e);dirty=true;if(k>=1)fly=null}O.update();if(dirty){dirty=false;R.render(S,cam)}}
export function enter(m){if(m===mode){dirty=true;return}lens(35);const first=!mode;mode=m;const bxm=m==='box'||m==='case';play=null;touch.clear();panel();$('tx').hidden=true;boxG.visible=bxm;tabG.visible=!bxm;$('bb').hidden=!bxm;$('tbar').hidden=bxm;table(!bxm);
  if(bxm){if(!setBox)buildBox();only(m==='case');$('be').hidden=m==='case';light(0,0,560);if(first)cam.position.set(100,-1700,1500);if(empty){setBox(IN);close();say('つまみを右まで動かすと、ふたが閉まります',4500)}else{setBox(END);close();say('「広げる」を押すと、中身が出てきます',4500)}
    if(first){cam.position.copy(fly.e);O.target.copy(fly.b);fly=null}}
  else if(m==='now'){const s=read();if(!s){location.hash='box';return}setNow(s);sc.act?light(-176,0,760):light(0,130,760);if(first)cam.position.set(0,-1500,1900);vi=0;views()[0][1]();say('ゲームの今の様子です。駒やカードを押すと、くわしく見られます',4500)}
  else{setTable(m);lab();sc.act?light(-176,0,760):light(0,130,760);if(first)cam.position.set(0,-1500,1900);vi=0;views()[0][1]();say(cont?'前回の続きです。「その他」で最初の並びに戻せます':'駒やカードをつまむと動かせます',4500)}}
requestAnimationFrame(loop);window.__w={O,cam,px,get I(){return I},get K(){return K},get DK(){return DK},setBox:t=>setBox(t),get END(){return END},views,get undo(){return undo},spot,get round(){return round},get NS(){return NS}};
