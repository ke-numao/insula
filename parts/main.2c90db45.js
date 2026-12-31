// タブの切り替えと、カード・ボードの一覧、拡大表示
import {load,say} from './common.2f2e0a1f.js';
const $=i=>document.getElementById(i),W=['now','box','2','4','case'],T=[...W,'cards','boards','piece','rules'],done={};
import {read} from './now.be1d832b.js';
// 遊んでいるゲームがあるときだけ「対局」を出す
const live=()=>{const s=read();$('tabs').firstElementChild.hidden=!s;return!!s};
async function open(t,push){if(t.startsWith('now'))t='now';if(!live()&&t==='now'||!T.includes(t))t='box';document.body.dataset.tab=t;say('');const w=W.includes(t);$('p-world').hidden=!w;for(const x of['cards','boards','piece','rules'])$('p-'+x).hidden=x!==t;$('sub').hidden=w&&t!=='case';
  for(const b of $('tabs').children)b.setAttribute('aria-selected',b.dataset.t===(w&&t!=='case'?t:'rules'));for(const b of $('sub').children)b.setAttribute('aria-current',b.dataset.t===t);if(push)history.replaceState(null,'','#'+t);
  try{if(w){if(!done.w)say('部品を読み込んでいます');const x=await import('./world.918c387c.js');done.w=1;if(document.body.dataset.tab===t)x.enter(t)}
    else if(!done[t]){done[t]=1;if(t==='piece'){say('読み込んでいます');await import('./app.ce495872.js')}else await gallery(t)}}catch(e){done[t]=0;console.error(e);newer(true)}}
// 公開されている版が新しければ知らせる。古い部品が読めなかったときは、そのまま開き直す
async function newer(go){try{const h=await(await fetch('./?r='+Date.now(),{cache:'no-store'})).text(),v=h.match(/name="build" content="(\w+)"/)?.[1];if(!v||v===document.querySelector('meta[name=build]')?.content)return;if(go)return location.reload();$('nv').hidden=false}catch{}}
$('nv').onclick=()=>location.reload();document.addEventListener('visibilitychange',()=>document.hidden||newer());
$('sub').onclick=e=>{const b=e.target.closest('button');if(b)open(b.dataset.t,1)};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)open(b.dataset.t,1)};addEventListener('hashchange',()=>open(location.hash.slice(1)));
let G;const el=(n,p={},...k)=>{const e=Object.assign(document.createElement(n),p);e.append(...k);return e};
async function gallery(t){G??=await load('gallery.c5539af6.json','json');
  const cell=(x,i,l,dir,w,h,sub)=>el('button',{onclick:()=>show(l,i)},el('img',{loading:'lazy',decoding:'async',src:`${dir}/${x.f}.webp`,width:w,height:h,alt:x.t}),x.t+(sub?`　${sub}`:''));
  if(t==='cards'){const l=G.cards.map(x=>({src:`cards/${x.f}.webp`,t:x.c+'　'+x.t,w:600,h:839}));for(const c of['設計図','個人目標','公開目標']){const g=el('div',{className:'g'});G.cards.forEach((x,i)=>x.c===c&&g.append(cell(x,i,l,'cards',600,839)));$('gc').append(el('h2',{textContent:c+'カード'}),g)}}
  else if(t==='rules'){const l=G.rules.map(x=>({src:`rules/${x.f}.webp`,t:x.t,w:x.w,h:x.h})),g=el('div',{className:'g'});G.rules.forEach((x,i)=>g.append(cell(x,i,l,'rules',x.w,x.h)));$('gr').append(el('h2',{textContent:'ルールブック　全24ページ'}),g)}
  else{const l=G.boards.map(x=>({src:`boards/${x.f}.webp`,t:x.t,w:x.w,h:x.h})),g=el('div',{className:'g'});G.boards.forEach((x,i)=>g.append(cell(x,i,l,'boards',x.w,x.h,x.s)));$('gb').append(g)}say('')}
// 拡大表示: 2本指で拡大、なぞって移動、横に払うと次へ
let L,I,s,x,y,s0,P=new Map,g0,tap=0;const li=$('li');
const put=()=>{li.style.transform=`translate(${x}px,${y}px) scale(${s})`};
function fit(){const q=L[I],W=innerWidth,H=innerHeight-150;s0=s=Math.min(W*.96/q.w,H/q.h);x=(W-q.w*s)/2;y=70+(H-q.h*s)/2;put()}
function show(l,i){L=l;I=(i+l.length)%l.length;const q=L[I];li.src=q.src;li.width=q.w;li.height=q.h;li.alt=q.t;$('lt').textContent=q.t;$('lb').hidden=false;fit()}
const zoom=(k,cx,cy)=>{const n=Math.min(s0*8,Math.max(s0,s*k));x=cx-(cx-x)*n/s;y=cy-(cy-y)*n/s;s=n;if(s===s0)fit();else put()};
const mid=()=>{const[a,b]=[...P.values()];return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:{x:a.x,y:a.y}};
$('lb').onpointerdown=e=>{if(e.target.closest('button'))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});g0={...mid(),sx:e.clientX,sy:e.clientY,one:P.size===1};$('lb').setPointerCapture(e.pointerId)};
$('lb').onpointermove=e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});const m=mid();if(m.d&&g0.d){x+=m.x-g0.x;y+=m.y-g0.y;zoom(m.d/g0.d,m.x,m.y)}else if(s>s0*1.01){x+=m.x-g0.x;y+=m.y-g0.y;put()}Object.assign(g0,m)};
$('lb').onpointerup=$('lb').onpointercancel=e=>{if(!P.delete(e.pointerId))return;if(P.size){Object.assign(g0,mid(),{d:0,one:false});return}const dx=e.clientX-g0.sx,dy=e.clientY-g0.sy;
  if(g0.one&&Math.hypot(dx,dy)<8){const n=Date.now();if(n-tap<320){s>s0*1.05?fit():zoom(3,e.clientX,e.clientY);tap=0}else tap=n}else if(g0.one&&s<=s0*1.01&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))show(L,I+(dx<0?1:-1))};
$('lb').addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY/300),e.clientX,e.clientY)},{passive:false});
$('lp').onclick=()=>show(L,I-1);$('ln').onclick=()=>show(L,I+1);$('lx2').onclick=()=>$('lb').hidden=true;
addEventListener('keydown',e=>{if($('lb').hidden)return;if(e.key==='Escape')$('lb').hidden=true;if(e.key==='ArrowRight')show(L,I+1);if(e.key==='ArrowLeft')show(L,I-1)});addEventListener('resize',()=>$('lb').hidden||fit());
window.__show=show;open(location.hash.slice(1));
if('serviceWorker'in navigator)setTimeout(()=>navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>r.active?.postMessage('more')).catch(()=>{}),4000);
