import cv2, numpy as np, json
im=cv2.imread('/mnt/user-data/uploads/a5456d33-image.jpg')
H,W=im.shape[:2]
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
b,gr,r=[im[:,:,i].astype(int) for i in range(3)]
pink=((r-gr>35)&(r-b>0)&(r>140)).astype(np.uint8)*255
ink=((g<115)&(pink==0)&((r-gr)<25)).astype(np.uint8)*255
ink=cv2.morphologyEx(ink,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
# enclosed pink regions
pk=cv2.dilate(pink,np.ones((5,5),np.uint8))
ff=pk.copy(); mask=np.zeros((H+2,W+2),np.uint8); cv2.floodFill(ff,mask,(0,0),255)
enclosed=((ff==0)).astype(np.uint8)  # inside closed pink boxes
cv2.imwrite('enclosed.png',enclosed*255)
# rows
lines=[90]+[146+56*i for i in range(33)]+[2004]
lines=[90, 146, 203, 259, 316, 372, 429, 485, 541, 597, 653, 710, 766, 822, 878, 934, 990, 1045, 1101, 1157, 1213, 1268, 1324, 1379, 1435, 1491, 1547, 1603, 1659, 1715, 1773, 1831, 1889, 1948, 2006]
n,lab,st,cen=cv2.connectedComponentsWithStats(ink,8)
rows=[[] for _ in range(len(lines)-1)]
for i in range(1,n):
    x,y,w,h,a=st[i]
    if a<12: continue
    cy=cen[i][1]
    ri=np.searchsorted(lines,cy)-1
    if 0<=ri<len(rows): rows[ri].append(i)
glyphs=[]
for ri,comps in enumerate(rows):
    if not comps: continue
    prof=np.zeros(W)
    for i in comps:
        x,y,w,h,a=st[i]; prof[x:x+w]+=1
    # segments of nonzero
    segs=[];inside=False
    for x in range(W):
        if prof[x]>0 and not inside: s=x;inside=True
        if prof[x]==0 and inside: segs.append([s,x]);inside=False
    if inside: segs.append([s,W])
    # merge small gaps / small segs
    merged=[]
    for s in segs:
        if merged and (s[0]-merged[-1][1]<6 or (s[1]-s[0])<14 and s[0]-merged[-1][1]<14):
            merged[-1][1]=s[1]
        else: merged.append(s)
    # split wide
    out=[]
    for s,e in merged:
        w=e-s; k=max(1,int(round(w/58)))
        if k==1 or w<80: out.append((s,e)); continue
        cuts=[s]
        for j in range(1,k):
            c=s+w*j//k; lo,hi=c-12,c+12
            # choose cut at min of component count
            cuts.append(lo+int(np.argmin(prof[lo:hi])))
        cuts.append(e)
        out+= [(cuts[j],cuts[j+1]) for j in range(k)]
    out=[o for o in out if o[1]-o[0]>=8]
    for ci,(s,e) in enumerate(out):
        mids=[i for i in comps if s<=cen[i][0]<e]
        if not mids: continue
        x0=min(st[i][0] for i in mids); x1=max(st[i][0]+st[i][2] for i in mids)
        y0=min(st[i][1] for i in mids); y1=max(st[i][1]+st[i][3] for i in mids)
        cx=(x0+x1)//2; cy=(y0+y1)//2
        hl=bool(enclosed[cy, cx]) or enclosed[max(0,cy-6):cy+6, max(0,cx-6):cx+6].mean()>0.5
        glyphs.append(dict(row=ri+1,col=ci+1,box=[int(x0),int(y0),int(x1-x0),int(y1-y0)],comps=[int(i) for i in mids],pink=bool(hl)))
print(len(glyphs), 'pink', sum(g['pink'] for g in glyphs))
from collections import Counter
print(Counter(g['row'] for g in glyphs))
np.save('lab2.npy',lab); cv2.imwrite('ink2.png',ink)
json.dump(glyphs,open('catalogue.json','w'))
# overlay
ov=im.copy()
for gg in glyphs:
    x,y,w,h=gg['box']; cv2.rectangle(ov,(x,y),(x+w,y+h),(0,0,255) if gg['pink'] else (0,160,0),1)
    cv2.putText(ov,f"{gg['col']}",(x,y+8),cv2.FONT_HERSHEY_SIMPLEX,0.3,(255,0,0),1)
cv2.imwrite('overlay.jpg',ov)
