from nan3 import *
import sys
def run(y,A,steps,area,vm,q=0):
    im=cv2.imread(f'm{y}.png');lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(int);L=lab[...,0];a=lab[...,1]-128;rd=roadimg()
    gl=cv2.GaussianBlur(L.astype(np.float32),(0,0),14)
    src=np.clip((L-gl-10)/40,0,1)*(cv2.GaussianBlur((a>9).astype(np.float32),(0,0),8)>.3) if y==1936 else np.maximum(np.clip((L-gl-15)/50,0,1)*(cv2.GaussianBlur((a>14).astype(np.float32),(0,0),6)>.4),0)
    print('m/px',1/np.sqrt(abs(np.linalg.det(A[:,:2]))));A=refine(src.astype(np.float32),cv2.dilate(rd,K(5)).astype(np.float32),A,steps,area,vm)
    np.save(f'T{y}.npy',A);g=np.dstack([warp(im[...,i],A,255) for i in range(3)]);pickle.dump(g,open(f'w{y}.pkl','wb'));print(A);return g,rd
best=None
im=cv2.imread('m1936.png');lb=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(int)
wat=((lb[...,2]-128<8)&(lb[...,1]-128<2)&(lb[...,0]<185)&(lb[...,0]>140)).astype(np.float32);ref=cv2.GaussianBlur((M['a1942']['w']>0).astype(np.float32),(0,0),3);sl=(slice(int((Y1-1900)/G),int((Y1+1700)/G)),slice(int((-600-X0)/G),int((1700-X0)/G)))
W2=cv2.GaussianBlur(wat,(0,0),2)
def sc(p,f=6):
    th,s,tx,ty=p;c,n=np.cos(th)/s,np.sin(th)/s;A=np.array([[c,-n,tx-c*1268-n*144],[-n,-c,ty+n*1268-c*144]]);w=warp(W2,A)[sl];return float(np.corrcoef(w[::f,::f].ravel(),ref[sl][::f,::f].ravel())[0,1]),A
P=[0,2.52,1882,1252];st=[.03,.05,30,30];v=sc(P)[0]
for it in range(60):
    ok=False
    for d in range(4):
        for q in(1,-1):
            Q=list(P);Q[d]+=q*st[d];u=sc(Q)[0]
            if u>v:P,v,ok=Q,u,True
    if not ok:st=[x/2 for x in st]
    if st[2]<.3:break
print('khop ho 1936',v,P);A=sc(P)[1]
g,rd=run(1936,A,[(70,150,450,30),(40,150,400,18),(30,150,400,14)],(-900,-1900,2300,1500),.2)
view(g,(-900,-1700,2500,1600),.55,'ov.png',500,rd)
