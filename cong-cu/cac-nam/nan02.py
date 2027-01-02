import numpy as np,cv2,pickle
from mask import *
M=pickle.load(open('masks.pkl','rb'));im=cv2.imread('m1902.png')
lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(int);a=lab[...,1]-128;b=lab[...,2]-128;Lx=lab[...,0]
print('a,b,L pct',np.percentile(a,[5,50,95]),np.percentile(b,[5,50,95]),np.percentile(Lx,[2,50,95]))
red=((a>18)).astype(np.float32)
# dich: met -> px
f=3840/1211;ox,oy=469.64,378.47;s=8.0/f
P=lambda x,y:(x*f-ox,y*f-oy)
A=np.array([[1/s,0,0],[0,-1/s,0]],float);gx,gy=P(681,488);A[0,2]=gx-1290/s;A[1,2]=gy+(-117)/s
ref=M['a1911'];R=(ref['red']>0).astype(np.float32)
def warp(src,A,inter=cv2.INTER_AREA):
    # luoi 2.5m: x=X0+G*(c+.5), y=Y1-G*(r+.5)
    Q=np.array([[A[0,0]*G,-A[0,1]*G,A[0,0]*(X0+G/2)+A[0,1]*(Y1-G/2)+A[0,2]],[A[1,0]*G,-A[1,1]*G,A[1,0]*(X0+G/2)+A[1,1]*(Y1-G/2)+A[1,2]]])
    return cv2.warpAffine(src,Q,(Wd,Hd),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
def match(A,S,step,win):
    w=cv2.GaussianBlur(warp(red,A),(0,0),1.2);r=cv2.GaussianBlur(R,(0,0),1.2);o=[]
    for cy in np.arange(-2300,2500,step):
        for cx in np.arange(-2500,2600,step):
            c=int((cx-X0)/G);q=int((Y1-cy)/G);h=int(win/G/2);k=int(S/G)
            T=w[q-h:q+h,c-h:c+h];Z=r[q-h-k:q+h+k,c-h-k:c+h+k]
            if T.sum()<h*h*.12 or Z.sum()<h*h*.12:continue
            m=cv2.matchTemplate(Z,T,cv2.TM_CCOEFF_NORMED);_,v,_,l=cv2.minMaxLoc(m)
            if v>.3:o.append((cx,cy,(l[0]-k)*G,-(l[1]-k)*G,v))
    return np.array(o)
for S,step,win,th in((400,500,900,80),(160,400,600,40),(60,300,450,18),(40,250,400,12),(30,250,400,10)):
    o=match(A,S,step,win)
    # diem (cx,cy) tren luoi hien tai that ra la (cx+dx,cy+dy)
    px_=np.c_[o[:,0],o[:,1],np.ones(len(o))]@A.T;wd=o[:,:2]+o[:,2:4]
    B,inl=cv2.estimateAffine2D(wd.astype(np.float32),px_.astype(np.float32),method=cv2.RANSAC,ransacReprojThreshold=th/2.5,maxIters=20000)
    inl=inl.ravel()>0;e=(np.c_[wd,np.ones(len(wd))]@B.T-px_)[inl]*2.5;print(S,len(o),inl.sum(),'rms',round(float(np.sqrt((e**2).sum(1).mean())),1),'v',round(float(o[:,4].mean()),2));A=B
np.save('T1902.npy',A);print(A,'xoay',np.degrees(np.arctan2(A[1,0],A[0,0])),'m/px',1/np.hypot(A[0,0],A[1,0]),1/np.hypot(A[0,1],A[1,1]))
g=np.dstack([warp(im[...,i],A) for i in range(3)]);cv2.imwrite('w1902.png',g);pickle.dump(g,open('w1902.pkl','wb'))
# chong: vien nuoc 1911
ov=g.copy();c,_=cv2.findContours(ref['w'],cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE);cv2.drawContours(ov,c,-1,(255,0,255),2)
import json
from load import xy
for r in json.load(open('roads.json')):
    if r[0].split('_')[0] in('primary','secondary','tertiary','residential') and r[3]!='T':
        for q in r[6]:
            p=np.array([xy(*t[:2]) for t in q]);cv2.polylines(ov,[np.round(np.c_[(p[:,0]-X0)/G,(Y1-p[:,1])/G]).astype(np.int32)],False,(0,120,0),1)
r0,r1,c0,c1=[int(v) for v in((Y1-1400)/G,(Y1+1400)/G,(-700-X0)/G,(2300-X0)/G)];cv2.imwrite('ov.png',ov[r0:r1,c0:c1])
