from nan3 import *
from scipy.interpolate import RBFInterpolator
im=cv2.imread('m1891.png');q=lambda a,b:(a*2,b*2)
PR=[(q(922,770),(-197,2267)),(q(870,905),(-353,1437)),(q(265,840),(-3460,1946)),(q(735,1378),(-1081,-1039)),(q(968,1578),(125,-2488)),(q(1135,1550),(1216,-2532)),(q(1155,1130),(1271,200)),(q(1160,1245),(1363,-437)),(q(955,935),(147,1363)),(q(1065,1095),(692,516)),(q(985,1170),(279,-163)),(q(815,1120),(-484,-24)),(q(805,1025),(-716,774))]
P=np.array([p for p,_ in PR],float);T=np.array([t for _,t in PR],float);fit=lambda T,P:np.linalg.lstsq(np.c_[T,np.ones(len(T))],P,rcond=None)[0].T
A=fit(T,P);s=1/np.sqrt(abs(np.linalg.det(A[:,:2])));print('m/px %.3f'%s,np.round(np.hypot(*((np.c_[T,np.ones(len(T))]@A.T-P).T))*s).astype(int))
lab=cv2.cvtColor(cv2.medianBlur(im,5),cv2.COLOR_BGR2LAB).astype(np.float32);a,b=lab[...,1]-128,lab[...,2]-128;print('nuoc',a[1590,1260],b[1590,1260],'rung',a[1560,760],b[1560,760],'ruong',a[2640,1200],b[2640,1200],'giay',a[2700,1460],b[2700,1460])
wat=(np.clip((-cv2.GaussianBlur(a,(0,0),2)-1.5)/2.5,0,1)*(cv2.GaussianBlur(b,(0,0),2)<15)).astype(np.float32)
m9,m2=M['a1890'],M['a1925'];R=np.where(m9['ok']>0,m9['w']>0,(m2['w']>0)).astype(np.float32);tay=ras([box(-4200,1350,230,4750)])>0;R[tay]=(m2['w']>0)[tay]
far=np.array([(-5500,4600),(-5500,-4500),(5500,-4500),(5500,4600),(0,-4600),(0,5200)],float);st=20;gx=np.arange(0,Wd+st,st);gy=np.arange(0,Hd+st,st);X,Y=np.meshgrid(X0+G*(gx+.5),Y1-G*(gy+.5))
def maps(W,Q,A,sm):
    f=RBFInterpolator(np.r_[W,far]/1000,np.r_[Q,np.c_[far,np.ones(len(far))]@A.T],kernel='thin_plate_spline',smoothing=sm);m=f(np.c_[X.ravel(),Y.ravel()]/1000).reshape(*X.shape,2).astype(np.float32);mx=cv2.resize(m,(len(gx)*st,len(gy)*st));return f,cv2.warpAffine(mx,np.float32([[1,0,-(st/2-.5)],[0,1,-(st/2-.5)]]),(Wd,Hd),borderMode=cv2.BORDER_REPLICATE)
W1,P1=T,P
for S_,h,tol,vm in((260,160,70,.35),(130,110,40,.4),(70,90,25,.45)):
    f,mx=maps(W1,P1,A,.05);w=cv2.GaussianBlur(cv2.remap(wat,mx[...,0],mx[...,1],cv2.INTER_LINEAR),(0,0),3);r=cv2.GaussianBlur(R,(0,0),3);k=int(S_/G);o=[]
    for cy in range(-2500,4200,200):
        for cx in range(-3700,2000,200):
            c=int((cx-X0)/G);qy=int((Y1-cy)/G)
            if qy-h-k<0 or qy+h+k>Hd or c-h-k<0:continue
            Te=w[qy-h:qy+h,c-h:c+h];Z=r[qy-h-k:qy+h+k,c-h-k:c+h+k]
            if Te.std()<.12 or Z.std()<.12:continue
            m=cv2.matchTemplate(Z,Te,cv2.TM_CCOEFF_NORMED);_,v,_,l=cv2.minMaxLoc(m);m_=m.copy();cv2.circle(m_,l,14,-1,-1)
            if v>vm and v-m_.max()>.01 and 2<l[0]<2*k-2 and 2<l[1]<2*k-2:o.append((cx,cy,(l[0]-k)*G,-(l[1]-k)*G,v))
    o=np.array(o);d=np.hypot(o[:,None,0]-o[None,:,0],o[:,None,1]-o[None,:,1]);kk=np.array([((d[i]<650)&(d[i]>0)&(np.hypot(*(o[:,2:4]-o[i,2:4]).T)<tol)).sum()>=2 for i in range(len(o))]);o=o[kk];print('khop',len(kk),kk.sum(),np.round(np.hypot(o[:,2],o[:,3]).mean()))
    Wn=o[:,:2]+o[:,2:4];Pn=f(o[:,:2]/1000);keep=[i for i in range(len(T)) if np.hypot(*(Wn-T[i]).T).min()>450];W1=np.r_[Wn,T[keep]];P1=np.r_[Pn,P[keep]];A=fit(W1,P1);s=1/np.sqrt(abs(np.linalg.det(A[:,:2])))
f,mx=maps(W1,P1,A,.05);lo=np.array([np.hypot(*(RBFInterpolator(np.r_[W1[np.arange(len(W1))!=i],far]/1000,np.r_[P1[np.arange(len(W1))!=i],np.c_[far,np.ones(len(far))]@A.T],kernel='thin_plate_spline',smoothing=.05)(W1[i:i+1]/1000)[0]-P1[i]))*s for i in range(len(W1))]);print('bo tung moc',len(W1),'trung vi %.0f, 90%% %.0f m'%(np.median(lo),np.percentile(lo,90)))
g=cv2.remap(im,mx[...,0],mx[...,1],cv2.INTER_LINEAR,borderValue=(255,255,255));pickle.dump((g,mx),open('w1891.pkl','wb'))
e=(R>0).astype(np.uint8);e=e-cv2.erode(e,K(5));e|=roadimg()*(ras([box(600,-1100,2100,1300)])>0);view(g,(-4200,-3000,3000,4700),.33,'o1891.png',500,e)
h,w=im.shape[:2];gx=np.arange(-4700,3701,300);gy=np.arange(-3600,5401,300);U=[]
for yy in gy:U+=[[round(float(a)/w,4),round(float(b)/h,4)] for a,b in f(np.c_[gx,np.full(len(gx),yy)]/1000)]
json.dump(dict(x=int(gx[0]),y=int(gy[0]),s=300,nx=len(gx),ny=len(gy),uv=U),open('warp91.json','w'))
