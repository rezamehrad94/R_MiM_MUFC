#!/usr/bin/env python3
"""Tidies the kits/ folder and rebuilds kits/index.json (run by the GitHub Action after every push).
- folder names become clean ids (lower case, - instead of spaces)
- image names are found by meaning, in any case: Home.PNG, HOME.png, kit-away.jpg, Third (1).webp, GK.png ...
  and are saved as home.png / away.png / third.png / gk.png
- a folder is listed when it has a home image; old packs keep their name and order, new ones go to the end"""
import json,os,re
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','kits');ix=os.path.join(root,'index.json')
try:
    from PIL import Image
except Exception: Image=None
SLOTS=[('home',r'home'),('away',r'away'),('third',r'third|3rd'),('gk',r'gk|keeper|goal')]
EXT=('.png','.jpg','.jpeg','.webp')
slot=lambda stem:next((k for k,p in SLOTS if re.search(p,stem.lower())),None)
clean=lambda n:re.sub(r'[^a-z0-9]+','-',n.lower()).strip('-')
for d in sorted(os.listdir(root)):
    p=os.path.join(root,d)
    if not os.path.isdir(p) or d.startswith('.'): continue
    cid=clean(d)
    if cid and cid!=d and not os.path.exists(os.path.join(root,cid)): os.rename(p,os.path.join(root,cid));p=os.path.join(root,cid);print('folder',d,'->',cid)
    done=set()
    for f in sorted(os.listdir(p)):
        stem,ext=os.path.splitext(f)
        if ext.lower() not in EXT: continue
        s=slot(stem)
        if not s or s in done: continue
        src,dst=os.path.join(p,f),os.path.join(p,s+'.png')
        if f==s+'.png': done.add(s);continue
        if os.path.exists(dst) and os.path.samefile(src,dst)==False: print('skip (already exists):',f);continue
        if ext.lower()=='.png': os.rename(src,dst)
        elif Image: Image.open(src).convert('RGBA').save(dst,optimize=True);os.remove(src)
        else: print('cannot convert (Pillow missing):',f);continue
        print('image',d+'/'+f,'->',s+'.png');done.add(s)
ids=[d for d in sorted(os.listdir(root)) if os.path.isfile(os.path.join(root,d,'home.png'))]
old=json.load(open(ix))['packs'] if os.path.exists(ix) else []
names={q['id']:q['name'] for q in old}
nice=lambda i:re.sub(r'^(\d{4})-(\d{2})$',r'\1/\2',i) if re.match(r'^\d{4}-\d{2}$',i) else i.replace('-',' ').title()
order=[q['id'] for q in old if q['id'] in ids]+[i for i in ids if i not in names]
json.dump({'packs':[{'id':i,'name':names.get(i) or nice(i)} for i in order]},open(ix,'w'),ensure_ascii=False,indent=1)
print('packs:',len(order))
