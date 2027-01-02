from nan3 import *
import sys
rd=roadimg();y=int(sys.argv[1])
CF={1965:((1890,2020),(800,2910),(1288,-133),(-2016,-2919),('ams',),(-3000,-2600,2900,3000)),1962:((1740,1345),(676,2227),(1288,-133),(-2016,-2919),('ams',),(-2300,-2600,2600,2300)),1920:((965,612),(395,322),(1288,-133),(-364,697),('a1922',),(-700,-1300,1800,1500))}
p1,p2,w1,w2,rf,bx=CF[y];im=cv2.imread(f'm{y}.png');lab=cv2.cvtColor(cv2.medianBlur(im,3),cv2.COLOR_BGR2LAB).astype(np.float32);L=lab[...,0];a=lab[...,1]-128;b=lab[...,2]-128
bb=cv2.GaussianBlur(b,(0,0),3);wat=np.clip((cv2.GaussianBlur(b,(0,0),200)-bb-3)/4,0,1);cv2.imwrite('wat.png',cv2.resize((wat*255).astype(np.uint8),None,fx=.3,fy=.3))
m=M[rf[0]];R=((m['w']>0)|((m['r']>0) if 'r' in m else 0)).astype(np.float32);R=cv2.GaussianBlur(R,(0,0),6);W_=cv2.GaussianBlur(wat,(0,0),3)
sl=(slice(int((Y1-bx[3])/G),int((Y1-bx[1])/G)),slice(int((bx[0]-X0)/G),int((bx[2]-X0)/G)));A0=simi(w1,p1,w2,p2);s0=np.sqrt(abs(np.linalg.det(A0[:,:2])))
def sc(p,f=8):
    dx,dy,th,k=p;c,n=np.cos(th)*k,np.sin(th)*k;B=np.array([[c,-n],[n,c]]);A=A0.copy();A[:,:2]=A0[:,:2]@B;A[:,2]=np.array(p1)-A[:,:2]@(np.array(w1)+[dx,dy]);w=warp(W_,A)[sl];return float(np.corrcoef(w[::f,::f].ravel(),R[sl][::f,::f].ravel())[0,1]),A
P=[0,0,0,1];st=[80,80,.03,.03];v=sc(P)[0];print('dau',v)
for it in range(80):
    ok=False
    for d in range(4):
        for q in(1,-1):
            Q=list(P);Q[d]+=q*st[d];u=sc(Q)[0]
            if u>v:P,v,ok=Q,u,True
    if not ok:st=[x/2 for x in st]
    if st[0]<1:break
print('khop nuoc %.3f'%v,P);A=sc(P)[1]
gl=cv2.GaussianBlur(L,(0,0),12);th=cv2.morphologyEx(L,cv2.MORPH_TOPHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)));src=np.clip((L-gl-4)/14,0,1)*(wat<.3)
dens=cv2.GaussianBlur((L<gl-12).astype(np.float32),(0,0),25);src=(src*(dens>.06)).astype(np.float32)
A=refine(src,cv2.dilate(rd,K(5)).astype(np.float32),A,[(150,300,700,60),(90,200,600,35),(50,200,500,25),(40,150,400,18)],(-1500,-2600,2400,1500) if y>1950 else (-500,-1400,2200,1400),.22)
np.save(f'T{y}.npy',A);g=np.dstack([warp(im[...,i],A,255) for i in range(3)]);pickle.dump(g,open(f'w{y}.pkl','wb'));s=A[:,:2];print('kx %.3f ky %.3f goc %.2f'%(1/np.hypot(*s[:,0]),1/np.hypot(*s[:,1]),np.degrees(np.arctan2(s[1,0],s[0,0]))))
view(g,(-2600,-3200,3000,2200) if y>1950 else (-1400,-1700,2600,1700),.42 if y>1950 else .55,f'o{y}.png',500,rd)
