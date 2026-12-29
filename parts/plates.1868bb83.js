// 建物駒に付ける表札。1枚の絵に全部の名前を並べ、駒ごとに必要な所だけを貼る。単位はmm
import * as T from 'three';
const N=4,CW=512,CH=128,cv=document.createElement('canvas');cv.width=N*CW;cv.height=1408;const x=cv.getContext('2d');x.fillStyle='#6b3a22';x.fillRect(0,1290,cv.width,118);
const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
export const plateMat=new T.MeshStandardMaterial({map:tex,roughness:.7});
const F='"Hiragino Mincho ProN","Noto Serif CJK JP","Noto Serif JP",serif',got={};let n=0;
export function plate(name){return got[name]??=(()=>{const u=n%N*CW,v=(n++/N|0)*CH,k=CH/6;x.font=`800 94px ${F}`;let tw=x.measureText(name).width;const w=Math.min(24,Math.max(9,tw/k+2.2)),W=w*k,q=Math.min(1,(W-36)/tw);
  x.fillStyle='#8e3b22';x.fillRect(u,v,W,CH);x.fillStyle='#fff6dd';x.fillRect(u+7,v+7,W-14,CH-14);x.fillStyle='#2b1c10';x.textBaseline='middle';x.textAlign='center';x.save();x.translate(u+W/2,v+CH/2+5);x.scale(q,1);x.fillText(name,0,0);x.restore();tex.needsUpdate=true;
  const P=[],M=[],U=[],I=[],add=(g,face)=>{const b=P.length/3;P.push(...g.attributes.position.array);M.push(...g.attributes.normal.array);const a=g.attributes.uv.array;for(let i=0;i<a.length;i+=2)face&&i>=32&&i<40?U.push((u+a[i]*W)/cv.width,1-(v+(1-a[i+1])*CH)/cv.height):U.push(.5,.04);I.push(...Array.from(g.index.array,i=>i+b))};
  const right=12.9;add(new T.BoxGeometry(w,6,.7).rotateX(Math.PI/4).translate(right-w/2,-10.3,15),true);for(const px of[right-1.3,right-w+1.3])add(new T.BoxGeometry(.8,.7,14.8).translate(px,-8.9,8.4));
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(M,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g})()}
