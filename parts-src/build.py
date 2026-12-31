#!/usr/bin/env python3
"""parts-src から parts を作る。中身が変わったファイルは名前も変わるので、端末に残った古いファイルと混ざらない"""
import hashlib,json,os,re,glob
S=os.path.dirname(os.path.abspath(__file__))+'/';P=os.path.join(S,'..','parts')+'/'
h=lambda b:hashlib.sha256(b).hexdigest()[:8]
for f in glob.glob(P+'*.*'):
    if re.search(r'\.[0-9a-f]{8}\.(js|json|bin)$',f): os.remove(f)
N={}
def out(f,b):
    a,e=f.rsplit('.',1);N[f]=f'{a}.{h(b)}.{e}';open(P+N[f],'wb').write(b)
for f in('parts.json','box.json','table.json','trays.json','gallery.json','parts.bin','box.bin','three.js'): out(f,open(S+f,'rb').read())
def js(f):
    s=open(S+f).read()
    for k,v in N.items(): s=re.sub(r"(['\"])(\./)?"+re.escape(k)+r"\1",lambda m:m[1]+(m[2] or '')+v+m[1],s)
    left=[x for x in re.findall(r"from '([^']+)'|import\('([^']+)'\)",s) for x in x if x and x!='three' and not re.search(r'\.[0-9a-f]{8}\.js$',x)]
    assert not left,(f,left); out(f,s.encode())
for f in('OrbitControls.js','common.js','plates.js','now.js','guide.js','world.js','app.js','main.js'): js(f)
s=open(S+'index.html').read()
for k in('main.js','three.js'): s,n=re.subn(r'(["\'])(\./)?'+re.escape(k)+r'\1',lambda m:m[1]+(m[2] or '')+N[k]+m[1],s); assert n,k
F=[N[k] for k in N if not k.startswith(('box','table','trays'))]+['manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png']
M=[N['box.json'],N['table.json'],N['trays.json'],N['box.bin'],'trays.webp']+sorted(d+'/'+f for d in('cards','boards','rules') for f in os.listdir(P+d))
v=h(s.encode()+b''.join(open(P+f,'rb').read() for f in F+M))
s=s.replace('</head>',f'<meta name="build" content="{v}"></head>',1); assert 'name="build"' in s
open(P+'index.html','w').write(s)
open(P+'sw.js','w').write(f'''// 一度開けば、通信がなくても見られるように端末に保存する。画面の枠(index.html)は、いつも先に通信で確かめる
const C='parts-{v}',F={json.dumps(["./"]+F)},M={json.dumps(M)};
const get=f=>new Request(f,{{cache:'reload'}});
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(get))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('parts-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{{if(e.data==='more')e.waitUntil(caches.open(C).then(async c=>{{for(const f of M)if(!await c.match(f))try{{await c.add(get(f))}}catch{{}}}}))}});
self.addEventListener('fetch',e=>{{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin||q.url.includes('?r='))return;
 if(q.mode==='navigate')return e.respondWith(fetch(q.url,{{cache:'no-cache'}}).catch(()=>caches.open(C).then(c=>c.match('./'))));
 e.respondWith(caches.open(C).then(c=>c.match(q)).then(h=>h||fetch(q)))}});
''')
print(v,len(F)+len(M)+1)
