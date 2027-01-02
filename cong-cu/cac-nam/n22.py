from nan3 import *
im=cv2.imread('m1922.png');lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(int);a=lab[...,1]-128;red=(a>9).astype(np.float32);print('red',red.mean(),np.percentile(a,[5,50,95]))
best=None
for s in(1.85,1.9,1.95,2.0,2.05,2.1):
    A=np.array([[1/s,0,2111-1290/s],[0,-1/s,1305-117/s]],float);w=cv2.GaussianBlur(warp(red,A),(0,0),2);R=cv2.GaussianBlur((M['a1925']['red']>0).astype(np.float32),(0,0),2)
    c0,c1,r0,r1=[int(v) for v in((500-X0)/G,(2000-X0)/G,(Y1-900)/G,(Y1+900)/G)];m=cv2.matchTemplate(R[r0-80:r1+80,c0-80:c1+80],w[r0:r1,c0:c1],cv2.TM_CCOEFF_NORMED);_,v,_,l=cv2.minMaxLoc(m);print(s,round(v,3),((l[0]-80)*G,(80-l[1])*G))
    if best is None or v>best[0]:best=(v,s,(l[0]-80)*G,(80-l[1])*G)
v,s,dx,dy=best;A=np.array([[1/s,0,2111-(1290+dx)/s],[0,-1/s,1305+(-117+dy)/s]],float)
A=refine(red,(M['a1925']['red']>0).astype(np.float32),A,[(160,400,600,60),(60,300,500,20),(40,250,400,12),(30,250,400,10)],(-2200,-2600,2100,2100))
np.save('T1922.npy',A);print(A);g=np.dstack([warp(im[...,i],A,255) for i in range(3)]);pickle.dump(g,open('w1922.pkl','wb'))
view(g,(-400,-900,2200,1400),1.25,'ov.png',500,roadimg())
