import cv2,numpy as np,json
exec(open('build_data.py').read().split("cat=json.load")[0])  # gets im, cells (pink boxes)
cat=json.load(open('catalogue.json'))
lab=np.load('lab2.npy'); ink=cv2.imread('ink2.png',0)
n,_,st,cen=cv2.connectedComponentsWithStats(ink,8)
H,W=ink.shape
# --- bottom row re-cut
bottomRow=max(g['row'] for g in cat)
bcomps=[i for g in cat if g['row']==bottomRow for i in g['comps']]
bcomps=sorted(bcomps,key=lambda i:st[i][0])
groups=[]
for i in bcomps:
    x,y,w,h,a=st[i]
    if groups and x<=groups[-1]['x1']+2 and not (w>25 and groups[-1]['x1']-groups[-1]['x0']>25):
        g=groups[-1]; g['c'].append(i); g['x1']=max(g['x1'],x+w)
    else: groups.append(dict(c=[i],x0=x,x1=x+w))
cat=[g for g in cat if g['row']!=bottomRow]
for k,gp in enumerate(groups):
    cs=gp['c']; x0=min(st[i][0] for i in cs); x1=max(st[i][0]+st[i][2] for i in cs); y0=min(st[i][1] for i in cs); y1=max(st[i][1]+st[i][3] for i in cs)
    if max(x1-x0,y1-y0)<10: continue
    cat.append(dict(row=bottomRow,col=k+1,box=[int(x0),int(y0),int(x1-x0),int(y1-y0)],comps=[int(i) for i in cs]))
# --- pink boxes become their own entries
def iou(a,b):
    ax,ay,aw,ah=a; bx,by,bw,bh=b
    ix=max(0,min(ax+aw,bx+bw)-max(ax,bx)); iy=max(0,min(ay+ah,by+bh)-max(ay,by))
    return ix*iy/min(aw*ah,bw*bh)
ded=[]
for c in sorted(cells,key=lambda c:-c[2]*c[3]):
    if all(iou(c,d)<0.4 for d in ded): ded.append(c)
cells=ded
cells=sorted(cells,key=lambda c:(round((c[1]+c[3]/2-90)/56.3),c[0]))
pinkEntries=[]
for k,(x,y,w,h) in enumerate(cells):
    lb=lab[y:y+h,x:x+w]; ids,cnt=np.unique(lb[lb>0],return_counts=True)
    cs=[int(i) for i,c in zip(ids,cnt) if st[i][4]>=12 and (c/st[i][4]>=0.35 or (x-4<=cen[i][0]<=x+w+4 and y-4<=cen[i][1]<=y+h+4))]
    if not cs: continue
    pinkEntries.append(dict(box=[x,y,w,h],comps=cs,clip=[x-4,y-4,w+8,h+8],pink=True,wide=w>80))
# drop auto glyphs whose centre falls in a pink box
def inbox(g):
    x,y,w,h=g['box']; cx,cy=x+w/2,y+h/2
    return any(a<=cx<=a+b and c<=cy<=c+d for a,c,b,d in cells)
cat=[dict(g,pink=False) for g in cat if not inbox(g)]
allg=cat+pinkEntries
for g in allg:
    x,y,w,h=g['box']; g['row']=int(round((y+h/2-90-28)/56.3))+1
allg.sort(key=lambda g:(g['row'],g['box'][0]))
from itertools import groupby
for r,grp in groupby(allg,key=lambda g:g['row']):
    for c,g in enumerate(grp): g['col']=c+1; g['id']=f"DG-{g['row']:02d}{c+1:02d}"
print(len(allg),sum(g['pink'] for g in allg))
json.dump(allg,open('catalogue2.json','w'),default=int)
