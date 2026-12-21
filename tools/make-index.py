import json,os,re
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','kits');ix=os.path.join(root,'index.json')
old=json.load(open(ix))['packs'] if os.path.exists(ix) else []
ids=[d for d in sorted(os.listdir(root)) if os.path.exists(os.path.join(root,d,'home.png'))]
names={p['id']:p['name'] for p in old}
nice=lambda i:re.sub(r'^(\d{4})-(\d{2})$',r'\1/\2',i) if re.match(r'^\d{4}-\d{2}$',i) else i.replace('-',' ').title()
order=[p['id'] for p in old if p['id'] in ids]+[i for i in ids if i not in names]
json.dump({'packs':[{'id':i,'name':names.get(i) or nice(i)} for i in order]},open(ix,'w'),ensure_ascii=False,indent=1)
