// 画面の下の知らせと、失敗したらやり直す読み込み
const $=i=>document.getElementById(i);let tm;
export const say=(t,ms)=>{$('msg').textContent=t;$('msg').hidden=!t;clearTimeout(tm);if(ms)tm=setTimeout(()=>$('msg').hidden=true,ms)};
// 通信が途切れても読み直す。1回目がだめなら、保存済みの控えを通さず取り直す
export async function load(f,kind){let last;for(let i=0;i<5;i++){try{const r=await fetch(i?`${f}?r=${Date.now()}`:f,i?{cache:'no-store'}:{});if(!r.ok)throw new Error(f+' '+r.status);const v=await r[kind]();if(kind==='arrayBuffer'&&v.byteLength<1e6)throw new Error(f+' '+v.byteLength);return v}catch(e){last=e;say(`読み込み直しています（${i+1}回目）`);await new Promise(r=>setTimeout(r,500*2**i))}}fail(last);throw last}

function fail(e){say('読み込めませんでした（'+(e?.message||e)+'）');if($('again'))return;const b=document.createElement('button');b.id='again';b.textContent='もう一度読み込む';b.style.cssText='position:fixed;z-index:4;left:50%;top:50%;transform:translate(-50%,-50%)';b.onclick=async()=>{try{for(const k of await caches.keys())if(k.startsWith('parts-'))await caches.delete(k);for(const r of await navigator.serviceWorker.getRegistrations())if(r.scope.endsWith('/parts/'))await r.unregister()}catch{}location.reload()};document.body.append(b)}
