// ゲーム本体の「いまの状況」を、駒の置き場所に直す
export const KEY='insula_now',CL=['red','blue','purple','green'];
const B={saw:'sawmill',quarry:'quarry',mill:'watermill',apiary:'apiary',inn:'tavern',trade:'emporium',guild:'mason_guild',survey:'surveyor',oven:'bakery',granary:'granary',casa:'casa',lodge:'insula',dock:'shipyard',port:'harbour',light:'lighthouse',coop:'farm',hall:'basilica',lord:'praetorium',theater:'amphitheatre',monu:'triumphal_arch',church:'temple',toll:'customs',road:'highway',spy:'informants',fort:'fort',wall:'city_wall',tower:'watchtower',barracks:'barracks',armory:'armory',merc:'camp',archive:'library',atelier:'atelier',council:'curia',sawmill2:'great_sawmill',quarry2:'great_quarry',mill2:'great_mill',hotel:'domus',academy:'training_yard',castle:'citadel',bourse:'forum'};
const G={land:66,build:64,workers:68,ship:77,mil:75,bpn:65,field:60,store:76,coin:58,raids:72,capt:59,center:67,forest:62,mount:70,upg:69,bvp:71,pact:63,bland:74,food:73};
const P={lord:35,coast:57,farmer:42,harmony:33,pioneer:31,miser:54,merchant:34,general:48,conq:49,builder:47,planner:37,family:39,scholar:44,actor:36,notable:51,diverse:41};
const LT={F:'land_forest',M:'land_mountain',P:'land_field',G:'land_plain',R:'land_ruin'};
const SP={wood:[0],stone:[1],fish:[2],market:[3],claim:[4,5],settle:[6],bp:[7,8],idea:[9],build:[10,11],town:[12],rush:[13],produce:[14],ship:[15],family:[16],train:[17],raid:[18],conquer:[19],first:[20],odd:[21,22]};
// 半径と首都の位置。ゲーム本体と同じ並び順
function cells(n){const R=n>=3?4:3,C=[];for(let q=-R;q<=R;q++)for(let r=-R;r<=R;r++)if(Math.abs(q+r)<=R)C.push([40*(q+r/2),-34.641*r,q,r]);const S={2:[[-R,R],[R,-R]],3:[[-R,R],[R,0],[0,-R]],4:[[-R,R],[R,-R],[-R,0],[R,0]]}[n];return{C,caps:S.map(s=>C.findIndex(c=>c[2]===s[0]&&c[3]===s[1])),mid:C.findIndex(c=>!c[2]&&!c[3])}}
export const good=s=>!!s&&s.v===1&&[2,3,4].includes(s.n)&&Array.isArray(s.p)&&s.p.length===s.n&&Array.isArray(s.own)&&s.own.length===(s.n>2?61:37)&&s.t?.length===s.own.length;
let shot=null;export function read(){const h=location.hash.match(/^#now=([\w-]+)/);if(!h&&shot)return shot;try{if(h){const s=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));return shot=good(s)?{...s,shot:1}:null}const s=JSON.parse(localStorage.getItem(KEY));return good(s)?s:null}catch{return null}}
const num=(v,m=999)=>Math.max(0,Math.min(m,v|0)),swap=t=>t.endsWith('_red')?t.slice(0,-3)+'blue':t.endsWith('_blue')?t.slice(0,-4)+'red':t;
export function layout(s,TB,hi,LOT,POLE){const big=s.n>2,sc=TB.scenes.find(x=>x.t===(big?4:2)+'人の開始時'),fin=TB.scenes.find(x=>x.t===(big?4:2)+'人の終了時'),{C,caps,mid}=cells(s.n),act=sc.act||[0,335],
  W=TB.work.map(p=>[p[0]+act[0],p[1]+act[1]-335]),seats=(big?[[28,-365,0],[28,365,1],[-380,-365,0],[-380,365,1]]:[[-345,0,0],[345,0,0]]).slice(0,s.n).map((p,i)=>[CL[i],...p]);
  let odk=0;const out=[],n={},add=(t,x,y,z,q)=>{out.push({t,x,y,z,q});n[t]=(n[t]||0)+1},cards=[],decks=[];
  // 同じ物を決まった間隔で並べ、いっぱいになったら上に重ねる
  const pile=(t,c,xs,ys,f,z,q,per=1)=>{const m=xs.length*ys.length;for(let k=0;k<c;k++){const a=per>1?Math.floor(k/per)%m:k%m,l=per>1?k%per+per*Math.floor(k/per/m):Math.floor(k/m),[x,y]=f(xs[a%xs.length],ys[Math.floor(a/xs.length)]);add(t,x,y,z+l*(hi(t)+.05),q)}};
  C.forEach(([x,y],h)=>{add(h===mid?'land_sacred':caps.includes(h)?'land_capital':LT[s.t[h]]||'land_forest',x,y,0);const o=s.own[h],b=B[s.bld[h]];if(o>=0&&o<s.n)add('flag_'+CL[o],x+POLE[0],y+POLE[1],POLE[2]);if(b)add('b_'+b,x+LOT[0],y+LOT[1],LOT[2])});
  s.p.forEach((p,i)=>{const[c,X,Y,q]=seats[i],g=q?-1:1,f=(x,y)=>[X+g*x,Y+g*y],cube=(x,y)=>add('cube_'+c,...f(x,y),1.9,q),dig=v=>-26.2+9.155*v,gl=num(p.gvp+(p.pvp||0),99),sh=num(p.vp,99);
    cube(-40.1+15.16*num(p.mil,12),57.7);[[sh/10|0,36.8],[sh%10,27.8],[gl/10|0,18.2],[gl%10,8.7],[num(p.bpn,10),-.5],[num(p.act,10),-9.8]].forEach(([v,y])=>cube(dig(v),y));[[p.raids,30.4],[p.capt,11.4],[p.beg,-7.7]].forEach(([v,y])=>cube(82.5+9.32*num(v,5),y));
    pile('wood',num(p.w,60),[39.4,54,68.6],[-52,-41.4],f,1.8,q);pile('stone',num(p.s,60),[92.9,104.3,115.7,127.1],[-52,-41.4],f,1.8,q);pile('bread',num(p.f,60),[40.2,54,67.8],[-86,-72.4],f,1.8,q);
    const five=num(p.c)/5|0;pile('coin',num(p.c)%5,[94],[-83],f,1.8,q,5);pile('coin5',five,[109,124],[-83,-68],f,1.8,q,5);
    // ワーカー: アクションの丸、個人アクションの建物、日雇い、残りは手元
    let away=0;const put=(x,y,z)=>{add('worker_'+c,x,y,z);away++};for(const[id,l]of Object.entries(SP))if(id!=='odd'){if(s.used[id]===i)put(...W[l[0]],2.3);if(l[1]!==undefined&&(s.used2||{})[id]===i)put(...W[l[1]],2.3)}
    for(const id of p.pu||[]){const b=id.replace(/^pa_/,''),h=s.own.findIndex((o,k)=>o===i&&s.bld[k]===b);if(h>=0)put(C[h][0]+14,C[h][1]-13,3)}
    const born=s.used.family===i&&!s.over?1:0,odd=Math.max(0,num(p.workers,4)-num(p.left,4)-born-away);for(let k=0;k<odd;k++){const a=odk++,o=W[SP.odd[a%2]];put(o[0],o[1]-(a>>1)*13,2.3)}
    for(let k=0;k<num(p.workers,4)-away;k++)add('worker_'+c,...f(-52.1+21.1*k,-37.6),2,q);
    // カード
    const pg=Array.isArray(p.pg)?p.pg.map(x=>'personal-'+P[x]):Array(num(p.pg,3)).fill(null);pg.forEach((x,k)=>cards.push({f:x||'personal-40',b:'個人目標',up:!!x,x:f(-102.66+k*9,29.63)[0],y:f(0,29.63-k*7)[1],z:1.8+k*.65,r:q}));
    const hd=Array.isArray(p.hand)?p.hand.map(x=>TB.plan['b_'+B[x]]):Array(num(p.hand,9)).fill(null),d=big?(i<2?1:-1):(i?1:-1),x0=big?(i<2?216:-568):533*d,st=hd.length>2?Math.min(67,(big?134:110)/(hd.length-1)):67;hd.forEach((x,k)=>{const a=d>0?k:hd.length-1-k;cards.push({f:x||TB.back['設計図'],b:'設計図',up:!!x,x:x0+d*a*st,y:big?(q?399:-399):-34,z:k*.65,r:q})});
    if(s.first===i&&!s.over)add('first',...f(118,86),1.5,q)});
  const A=s.acc||{},cp=k=>(x,y)=>[W[k][0]+x,W[k][1]+y];pile('wood',num(A.wood,60),[-14.6,0,14.6],[14,24.6],cp(0),2.3);pile('stone',num(A.stone,60),[-17.1,-5.7,5.7,17.1],[14,25.4],cp(1),2.3);pile('bread',num(A.fish,60),[-13.6,0,13.6],[14,27.6],cp(2),2.3);pile('coin',num(A.market,60),[-13,0,13],[15],cp(3),2.3,0,5);
  const pk=(s.bld[mid]?fin:sc).bodies.find(b=>b[0]==='peak');add('peak',pk[2],pk[3],pk[4]);add('round',TB.rounds[num(s.round,12)-1][0]+act[0],TB.rounds[num(s.round,12)-1][1]+act[1]-335,2.3);
  // 公開列、山札、公開目標
  const slot=sc.cards.filter(c=>c.h<1&&c.f?.startsWith('plans')&&c.f!==TB.plan.b_casa),pub=sc.cards.filter(c=>c.f?.startsWith('public'));
  (s.open||[]).slice(0,4).forEach((x,k)=>{const[a,b]=slot[k].p;cards.push({f:TB.plan['b_'+B[x]],b:'設計図',up:true,x:a,y:b,z:0});pile('coin',num(s.bounty?.[k],20),[0,16],[0],(u,v)=>[a+u-8,b+v-32],.7,0,5)});
  (s.goals||[]).flat().slice(0,7).forEach((x,k)=>cards.push({f:'public-'+G[x],b:'公開目標',up:true,x:pub[k].p[0],y:pub[k].p[1],z:0}));
  for(const c of sc.cards)if(c.h>1)decks.push({b:c.back,x:c.p[0],y:c.p[1],l:Array(num(c.back==='設計図'?s.deck:s.pgdeck,99)).fill(null),th:.29});
  // 残りはトレイに。使った分だけ減らす
  const all={},left={},tray=[],gone=big?CL.slice(s.n):[];for(const[t]of sc.items)all[t]=(all[t]||0)+1;for(const b of sc.bodies)if(!/^(peak|first|round|lid|print_)/.test(b[0]))all[b[0]]=(all[b[0]]||0)+1;
  for(const[t0,r,x,y,z]of sc.bodies){if(/^(peak|first|round|lid|print_)/.test(t0))continue;const t=swap(t0);if(gone.some(c=>t.endsWith('_'+c)))continue;left[t]??=/^(buildings|player_|resources_)/.test(t)?99:all[t0]-(n[t]||0);if(left[t]-->0)tray.push({t,r,x,y,z})}
  return{act:sc.act,A:act,seats,items:out,tray,cards,decks}}
