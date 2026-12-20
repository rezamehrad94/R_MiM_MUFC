#!/usr/bin/env python3
"""Add a kit pack:  python tools/add-kit.py "<folder with kit-home/away/third/gk images>" "<Pack name>"
Needs: pip install pillow numpy scipy opencv-python
Cuts out the background, shrinks each kit to 140x160 and writes kits/<id>/{home,away,third,gk}.png
then registers the pack in kits/index.json."""
import sys,os,re,glob,json
import numpy as np,cv2
from PIL import Image
from scipy import ndimage
W,H=140,160
def cutout(path):
    im=Image.open(path).convert('RGBA');im.thumbnail((420,420),Image.LANCZOS);a=np.array(im)
    if (a[...,3]<250).mean()>0.05: m=a[...,3]>128               # already transparent
    else:                                                       # solid background: GrabCut
        h,w=a.shape[:2];g=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
        g[:int(h*.03)]=g[-int(h*.03):]=cv2.GC_BGD;g[:,:int(w*.03)]=g[:,-int(w*.03):]=cv2.GC_BGD
        g[int(h*.2):int(h*.8),int(w*.2):int(w*.8)]=cv2.GC_PR_FGD
        cv2.grabCut(cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2BGR),g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
        m=(g==cv2.GC_FGD)|(g==cv2.GC_PR_FGD)
    l,n=ndimage.label(m);m=l==np.argmax(np.bincount(l.ravel())[1:])+1      # drop stray bits / neighbours
    m=ndimage.binary_erosion(ndimage.binary_fill_holes(m),iterations=1)
    al=ndimage.gaussian_filter(m.astype(float),.7);a[...,3]=(al*255).astype(np.uint8)
    im=Image.fromarray(a);return im.crop(im.getbbox())
def fit(im):                                                    # same proportions for every kit
    r=im.height/im.width;s=min(max(r/(H/W),1),1.3);h=r/s
    ww,hh=(W,round(W*h)) if h<=H/W else (round(H/h),H)
    out=Image.new('RGBA',(W,H));out.paste(im.resize((ww,hh),Image.LANCZOS),((W-ww)//2,(H-hh)//2));return out
def main(folder,name):
    pid=re.sub(r'[^a-z0-9]+','-',name.lower()).strip('-');root=os.path.join(os.path.dirname(__file__),'..','kits');os.makedirs(f'{root}/{pid}',exist_ok=True)
    for k in ['home','away','third','gk']:
        f=glob.glob(os.path.join(folder,f'kit-{k}.*'))
        if f: fit(cutout(f[0])).quantize(colors=160,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(f'{root}/{pid}/{k}.png',optimize=True)
    ix=f'{root}/index.json';d=json.load(open(ix)) if os.path.exists(ix) else {'packs':[]}
    d['packs']=[p for p in d['packs'] if p['id']!=pid]+[{'id':pid,'name':name}];json.dump(d,open(ix,'w'),ensure_ascii=False,indent=1)
if __name__=='__main__': main(sys.argv[1],sys.argv[2])
