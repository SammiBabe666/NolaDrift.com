import cv2,numpy as np,json
im=cv2.imread('/mnt/user-data/uploads/a5456d33-image.jpg')
b,g,r=[im[:,:,i].astype(int) for i in range(3)]
pink=((r-g>15)&(b-g>10)&(g>110)&(r>160)).astype(np.uint8)*255
pink=cv2.morphologyEx(pink,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
pink[1900:]=0  # ignore noise in bottom ink row
big=cv2.dilate(pink,np.ones((25,25),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(big)
def peaks(p,minsep=30):
    sm=np.convolve(p,np.ones(5),'same'); thr=max(6,sm.max()*0.25); out=[]
    for i in np.argsort(-sm):
        if sm[i]<thr: break
        if all(abs(i-o)>=minsep for o in out): out.append(int(i))
    return sorted(out)
cells=[]
for i in range(1,n):
    x,y,w,h,a=st[i]
    if w<35 or h<35: continue
    P=pink[y:y+h,x:x+w]>0
    xs=peaks(P.sum(0)); ys=peaks(P.sum(1))
    for a0,a1 in zip(xs,xs[1:]):
        for b0,b1 in zip(ys,ys[1:]):
            if not(30<=a1-a0<=95 and 30<=b1-b0<=95): continue
            def cov(seg): return seg.any(axis=0 if seg.shape[0]<seg.shape[1] else 1).mean()
            top=P[max(0,b0-4):b0+5,a0:a1].any(0).mean(); bot=P[max(0,b1-4):b1+5,a0:a1].any(0).mean()
            lef=P[b0:b1,max(0,a0-4):a0+5].any(1).mean(); rig=P[b0:b1,max(0,a1-4):a1+5].any(1).mean()
            s=sorted([top,bot,lef,rig])
            if s[1]>0.3 and s[0]+s[1]+s[2]+s[3]>1.9:
                cells.append([int(x+a0),int(y+b0),int(a1-a0),int(b1-b0)])
print(len(cells))
cells.sort(key=lambda c:(c[1]//45,c[0]))
json.dump(cells,open('pinkcells.json','w'))
ov=im.copy()
for k,(x,y,w,h) in enumerate(cells):
    cv2.rectangle(ov,(x,y),(x+w,y+h),(255,140,0),3); cv2.putText(ov,str(k),(x+3,y+14),cv2.FONT_HERSHEY_SIMPLEX,0.5,(255,0,0),2)
cv2.imwrite('overlay.jpg',ov)
