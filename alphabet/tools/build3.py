import cv2,numpy as np,json,os
im=cv2.imread('/mnt/user-data/uploads/a5456d33-image.jpg')
cat=json.load(open('catalogue2.json')); lab=np.load('lab2.npy'); ink=cv2.imread('ink2.png',0)
H,W=ink.shape
C=80; cols=24; rows=(len(cat)+cols-1)//cols
atlas=np.zeros((rows*C,cols*C),np.uint8); norms=[]; masks={}
for k,g in enumerate(cat):
    x,y,w,h=g['box']
    if g.get('clip'):
        cx,cy,cw,ch=g['clip']; x0,y0=max(0,cx),max(0,cy); x1,y1=min(W,cx+cw),min(H,cy+ch)
        m=np.isin(lab[y0:y1,x0:x1],g['comps'])&(ink[y0:y1,x0:x1]>0)
        mu=m.astype(np.uint8); k2,l2,s2,_=cv2.connectedComponentsWithStats(mu,8); tot=s2[1:,4].sum()
        for j in range(1,k2):
            xx,yy,ww,hh,aa=s2[j]; edge=xx==0 or yy==0 or xx+ww>=mu.shape[1] or yy+hh>=mu.shape[0]
            if aa<15 or (edge and aa<0.12*tot): m[l2==j]=False
        ys,xs=np.where(m); m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]; g['box']=[int(x0+xs.min()),int(y0+ys.min()),int(m.shape[1]),int(m.shape[0])]
    else:
        m=np.isin(lab[y:y+h,x:x+w],g['comps'])&(ink[y:y+h,x:x+w]>0)
    m=m.astype(np.uint8)*255; masks[g['id']]=m
    x,y,w,h=g['box']; s=min(1.0,(C-6)/max(w,h))
    mm=cv2.resize(m,(max(1,round(w*s)),max(1,round(h*s))),interpolation=cv2.INTER_AREA)
    R,Cc=divmod(k,cols); oy=R*C+(C-mm.shape[0])//2; ox=Cc*C+(C-mm.shape[1])//2
    atlas[oy:oy+mm.shape[0],ox:ox+mm.shape[1]]=mm; g['a']=k; g['s']=round(s,3)
    pad=cv2.copyMakeBorder(m,4,4,4,4,cv2.BORDER_CONSTANT,0); side=max(pad.shape)
    sq=np.zeros((side,side),np.uint8); oy2=(side-pad.shape[0])//2; ox2=(side-pad.shape[1])//2; sq[oy2:oy2+pad.shape[0],ox2:ox2+pad.shape[1]]=pad
    nn=cv2.GaussianBlur(cv2.resize(sq,(40,40),interpolation=cv2.INTER_AREA).astype(np.float32),(0,0),1.5); nn=(nn-nn.mean())/(nn.std()+1e-6); norms.append(nn.ravel())
rgba=np.zeros((*atlas.shape,4),np.uint8); rgba[...,3]=atlas
cv2.imwrite('atlas.png',rgba,[cv2.IMWRITE_PNG_COMPRESSION,9])
np.save('masks.npy',masks,allow_pickle=True)
N=np.array(norms); S=(N@N.T)/N.shape[1]; idx={g['id']:i for i,g in enumerate(cat)}
pinks=[g for g in cat if g.get('pink') and not g.get('wide')]
letters=[chr(65+i) for i in range(26)]; digits=[str(i) for i in range(10)]
slots={ch:{'primary':g['id'],'alts':[],'status':'provisional'} for ch,g in zip(letters+digits,pinks)}
leftover=[g['id'] for g in pinks[36:]]
bottom=sorted([g for g in cat if g['row']==max(x['row'] for x in cat) and g['box'][2]<=90],key=lambda g:g['col'])
punct=['.',',','?','!',"'",'-',':',';','"']
for ch,g in zip(punct,bottom): slots[ch]={'primary':g['id'],'alts':[],'status':'provisional'}
cer=['open','close','seal','pause']
for ch,g in zip(cer,bottom[len(punct):]): slots[ch]={'primary':g['id'],'alts':[],'status':'provisional'}
for ch,gid in zip(letters,leftover): slots[ch]['alts'].append(gid)  # pink extras offered as alternates
prim=[v['primary'] for v in slots.values()]
look=[[a,b,round(float(S[idx[a],idx[b]]),2)] for i,a in enumerate(prim) for b in prim[i+1:] if S[idx[a],idx[b]]>0.66]
sim={g['id']:[cat[j]['id'] for j in np.argsort(-S[idx[g['id']]])[1:6] if S[idx[g['id']],j]>0.5] for g in cat}
th=cv2.resize(im,(626,1024),interpolation=cv2.INTER_AREA); cv2.imwrite('photo.jpg',th,[cv2.IMWRITE_JPEG_QUALITY,70])
data=dict(glyphs=[dict(id=g['id'],row=g['row'],col=g['col'],box=g['box'],pink=bool(g.get('pink')),wide=bool(g.get('wide')),a=g['a'],s=g['s']) for g in cat],cell=C,cols=cols,slots=slots,lookalikes=look,similar=sim,size=[im.shape[1],im.shape[0]],pinkCount=len([g for g in cat if g.get('pink')]))
json.dump(data,open('wb_data.json','w'))
json.dump(cat,open('catalogue3.json','w'))
print(len(pinks),len(leftover),len(bottom),look,os.path.getsize('atlas.png'))
