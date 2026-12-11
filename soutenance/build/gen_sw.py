import os, hashlib, json
import sys; root=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files=[]
for dp,dn,fn in os.walk(root):
    for f in fn:
        p=os.path.relpath(os.path.join(dp,f),root)
        if p in ('sw.js',) or p.startswith('.') or p.endswith('.md') or p.startswith('build'): continue
        files.append(p.replace(os.sep,'/'))
files.sort()
hh=hashlib.sha1()
for f in files: hh.update(open(os.path.join(root,f),'rb').read())
h=hh.hexdigest()[:10]
core=[f for f in files if not f.startswith('assets/img/fig/') and not f.startswith('assets/img/slides/')]
lazy=[f for f in files if f not in core]
sw=f"""// Service worker : la plateforme fonctionne hors connexion après la première visite.
const V = 'soutenance-{h}';
const CORE = {json.dumps(['./']+core)};
const LAZY = {json.dumps(lazy)};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(() => caches.open(V)).then(c => c.addAll(LAZY).catch(() => {{}}))); }});
self.addEventListener('fetch', e => {{
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, {{ignoreSearch: true}}).then(r => r || fetch(e.request).then(res => {{ const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); return res; }})));
}});
"""
open(os.path.join(root,'sw.js'),'w').write(sw)
print(len(core),len(lazy),h)
