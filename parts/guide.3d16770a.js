// 遊びながら見る、ルールブックとカード一覧。横長の画面では右、縦長では下に開く
import {load} from './common.2f2e0a1f.js';
const $=i=>document.getElementById(i),el=(n,p={},...k)=>{const e=Object.assign(document.createElement(n),p);e.append(...k);return e},KEY='insula_guide_v1';
let kind=null,want=null,on=false,G=null,page=0,cat='設計図',card=null,seq=0;try{const s=JSON.parse(localStorage.getItem(KEY));page=s.page|0;cat=s.cat||cat}catch{}
const CH=[['準備',4],['流れ',7],['アクション',8],['土地',11],['建設',12],['改築',13],['収穫期',14],['公開目標',15],['個人目標',16],['襲撃',17],['侵攻',18],['得点',19],['建物一覧',21],['早見表',24]];
export const dock=()=>!kind?{r:0,b:0}:innerWidth>innerHeight?{r:Math.round(Math.min(640,Math.max(320,innerWidth*.45))),b:0}:{r:0,b:Math.round(innerHeight*.5)};
function place(){const d=dock(),s=document.body.style;s.setProperty('--dr',d.r+'px');s.setProperty('--db',d.b+'px');document.body.dataset.dock=d.r?'r':d.b?'b':'';$('gd').hidden=!kind;Object.assign($('gd').style,d.r?{width:d.r+'px',height:'100%'}:{width:'100%',height:d.b+'px'})}
// 2本指で拡大、なぞって移動、2回押すと拡大、横に払うと次へ
function zoomer(box,step){const im=box.querySelector('img'),P=new Map;let w=1,h=1,s=1,s0=1,s1=1,x=0,y=0,g,tap=0;const put=()=>im.style.transform=`translate(${x}px,${y}px) scale(${s})`;
  const hold=()=>{const W=box.clientWidth,H=box.clientHeight;x=w*s<=W?(W-w*s)/2:Math.min(0,Math.max(W-w*s,x));y=h*s<=H?(H-h*s)/2:Math.min(0,Math.max(H-h*s,y));put()};
  const fit=()=>{const a=box.clientWidth/w,b=box.clientHeight/h;s1=Math.min(a,b);s0=s=b<a*.75?Math.min(a,b*2.4):s1;y=0;x=0;hold()},zoom=(k,a,b)=>{const n=Math.min(s0*7,Math.max(s1,s*k));x=a-(a-x)*n/s;y=b-(b-y)*n/s;s=n;hold()};
  const mid=()=>{const[a,b]=[...P.values()];return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:{x:a.x,y:a.y,d:0}},at=e=>{const r=box.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  box.onpointerdown=e=>{const p=at(e);P.set(e.pointerId,p);g={...mid(),sx:p.x,sy:p.y,one:P.size===1};box.setPointerCapture(e.pointerId)};
  box.onpointermove=e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,at(e));const m=mid();x+=m.x-g.x;y+=m.y-g.y;if(m.d&&g.d)zoom(m.d/g.d,m.x,m.y);else hold();Object.assign(g,m)};
  box.onpointerup=box.onpointercancel=e=>{const p=at(e);if(!P.delete(e.pointerId))return;if(P.size){Object.assign(g,mid(),{d:0,one:false});return}const dx=p.x-g.sx,dy=p.y-g.sy;if(!g.one||e.type!=='pointerup')return;
    if(Math.hypot(dx,dy)<8){const n=Date.now();if(n-tap<320){s>s0*1.05?fit():zoom(2.4,p.x,p.y);tap=0}else tap=n}else if(s<=s0*1.01&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.8)step(dx<0?1:-1)};
  box.onwheel=e=>{e.preventDefault();const p=at(e);zoom(Math.exp(-e.deltaY/300),p.x,p.y)};
  return{set(q){w=q.w;h=q.h;im.width=w;im.height=h;im.src=q.src;im.alt=q.t;fit()},fit}}
const list=()=>kind==='rules'?G.rules.map(q=>({src:`rules/${q.f}.webp`,t:q.t,w:q.w,h:q.h})):G.cards.filter(q=>q.c===cat).map(q=>({src:`cards/${q.f}.webp`,t:q.t,w:600,h:839}));
const step=d=>{const n=list().length;if(kind==='rules')page=(page+d+n)%n;else card=(card+d+n)%n;draw()},Z=zoomer($('gv'),step);
function draw(){try{localStorage.setItem(KEY,JSON.stringify({page,cat}))}catch{}
  for(const b of $('gt').children)b.setAttribute('aria-selected',b.dataset.k===kind);for(const b of document.querySelectorAll('#tbar [data-k]'))b.setAttribute('aria-pressed',b.dataset.k===kind);
  const chips=$('gn');chips.textContent='';const look=kind==='rules'||card!==null;
  if(kind==='rules')for(const[n,p]of CH){const i=CH.findIndex(c=>c[1]>page+1),cur=CH[(i<0?CH.length:i)-1];chips.append(el('button',{textContent:n,ariaPressed:String(cur?.[1]===p),onclick:()=>{page=p-1;draw()}}))}
  else for(const c of['設計図','個人目標','公開目標'])chips.append(el('button',{textContent:c,ariaPressed:String(c===cat),onclick:()=>{cat=c;card=null;draw()}}));
  chips.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
  $('gv').hidden=$('gf').hidden=!look;$('gg').hidden=look;$('gb2').hidden=kind==='rules';const L=list();
  if(look){const i=kind==='rules'?page:card;$('gc2').textContent=L[i].t+(kind==='rules'?` / ${L.length}`:'');Z.set(L[i])}
  else{$('gg').textContent='';L.forEach((q,i)=>$('gg').append(el('button',{onclick:()=>{card=i;draw()}},el('img',{loading:'lazy',decoding:'async',src:q.src,width:600,height:839,alt:''}),q.t)));$('gg').scrollTop=0}}
async function open(k){const n=++seq,was=kind;kind=want=k;if(k==='cards')card=null;place();if(!was)dispatchEvent(new Event('resize'));if(!G)try{$('gc2').textContent='読み込んでいます';G=await load('gallery.c5539af6.json','json')}catch{return}if(n===seq&&kind)draw()}
function shut(){seq++;kind=null;place();for(const b of document.querySelectorAll('#tbar [data-k]'))b.setAttribute('aria-pressed',false);dispatchEvent(new Event('resize'))}
export function toggle(k){if(kind===k){want=null;shut()}else open(k)}
// 卓を離れたら閉じ、戻ったら開き直す
export function table(v){on=v;if(!v&&kind)shut();else if(v&&want&&!kind)open(want)}
$('gt').onclick=e=>{const b=e.target.closest('button');if(b)open(b.dataset.k)};$('gx').onclick=()=>{want=null;shut()};$('gp').onclick=()=>step(-1);$('gq').onclick=()=>step(1);$('gb2').onclick=()=>{card=null;draw()};
$('gw').onclick=()=>window.__show(list(),kind==='rules'?page:card);
addEventListener('resize',()=>{if(!kind)return;place();if(!$('gv').hidden)Z.fit()});
