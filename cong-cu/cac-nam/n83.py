from nan3 import *
from scipy.interpolate import RBFInterpolator
im=cv2.imread('m1883.png');q=lambda a,b:(a/.6,b/.6);PX=lambda a,b:(-460+1.77*(a-225),1268-1.77*(b-90))
PR=[((735,490),(825,570)),((765,680),(860,812)),((740,712),(812,835)),((735,880),(752,992)),((995,725),(1025,875)),((878,865),(900,990)),((980,868),(990,990)),((570,730),(660,785)),((420,665),(440,735)),((375,718),(410,745)),((985,915),(1010,1065)),((855,492),(945,597)),((262,207),(398,128)),((492,440),(605,450)),((396,668),(448,708)),((128,675),(158,655)),((28,433),(70,352)),((1190,800),(1190,1000)),((1110,850),(1100,1040)),((452,250),(612,222)),((690,497),(800,552))]
P=np.array([(550+a[0]/.62,380+a[1]/.62) for a,_ in PR]);T=np.array([((c[0]-342)/.38,(646-c[1])/.38) for _,c in PR]);A=np.linalg.lstsq(np.c_[T,np.ones(len(T))],P,rcond=None)[0].T
s=1/np.sqrt(abs(np.linalg.det(A[:,:2])));print('m/px %.3f'%s,'lech nan cung',np.round(np.hypot(*((np.c_[T,np.ones(len(T))]@A.T-P).T))*s).astype(int))
lo=[np.hypot(*(RBFInterpolator(T[np.arange(len(T))!=i]/1000,P[np.arange(len(T))!=i],kernel='thin_plate_spline',smoothing=.01)(T[i:i+1]/1000)[0]-P[i]))*s for i in range(len(T))];print('bo tung moc',np.round(lo).astype(int),'trung vi %.0f'%np.median(lo))
lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);L=lab[...,0];a=lab[...,1]-128;loc=cv2.GaussianBlur(L,(0,0),15);dk=(np.clip((loc-L-15)/30,0,1)*(a<12)).astype(np.float32);R=(M['a1885']['dark']>0).astype(np.float32)
far=np.array([(-1700,2500),(-1700,-1700),(2900,-2300),(2900,1900),(500,-2400)],float);fp=np.c_[far,np.ones(5)]@A.T
st=20;gx=np.arange(0,Wd+st,st);gy=np.arange(0,Hd+st,st);X,Y=np.meshgrid(X0+G*(gx+.5),Y1-G*(gy+.5))
def maps(W,Q,sm):
    f=RBFInterpolator(np.r_[W,far]/1000,np.r_[Q,fp],kernel='thin_plate_spline',smoothing=sm);m=f(np.c_[X.ravel(),Y.ravel()]/1000).reshape(*X.shape,2).astype(np.float32);mx=cv2.resize(m,(len(gx)*st,len(gy)*st));return f,cv2.warpAffine(mx,np.float32([[1,0,-(st/2-.5)],[0,1,-(st/2-.5)]]),(Wd,Hd),borderMode=cv2.BORDER_REPLICATE)
W1,P1=T,P
for S_,h,tol in((110,90,45),(60,70,25)):
    f,mx=maps(W1,P1,.02);w=cv2.GaussianBlur(cv2.remap(dk,mx[...,0],mx[...,1],cv2.INTER_LINEAR),(0,0),2);r=cv2.GaussianBlur(R,(0,0),2);k=int(S_/G);o=[]
    for cy in range(-1000,1600,110):
        for cx in range(-500,2000,110):
            c=int((cx-X0)/G);qy=int((Y1-cy)/G);Te=w[qy-h:qy+h,c-h:c+h];Z=r[qy-h-k:qy+h+k,c-h-k:c+h+k]
            if Te.std()<.05 or Z.std()<.05:continue
            m=cv2.matchTemplate(Z,Te,cv2.TM_CCOEFF_NORMED);_,v,_,l=cv2.minMaxLoc(m);m2=m.copy();cv2.circle(m2,l,10,-1,-1)
            if v>.25 and v-m2.max()>.03:o.append((cx,cy,(l[0]-k)*G,-(l[1]-k)*G,v))
    o=np.array(o);d=np.hypot(o[:,None,0]-o[None,:,0],o[:,None,1]-o[None,:,1]);kk=np.array([((d[i]<300)&(d[i]>0)&(np.hypot(*(o[:,2:4]-o[i,2:4]).T)<tol)).sum()>=2 for i in range(len(o))]);print('khop tung cho',len(o),kk.sum());o=o[kk]
    Wn=o[:,:2]+o[:,2:4];Pn=f(o[:,:2]/1000);keep=[i for i in range(len(T)) if np.hypot(*(Wn-T[i]).T).min()>260];W1=np.r_[Wn,T[keep]];P1=np.r_[Pn,P[keep]]
f,mx=maps(W1,P1,.02);lo=[]
for i in range(len(W1)):
    q_=np.arange(len(W1))!=i;lo.append(np.hypot(*(RBFInterpolator(np.r_[W1[q_],far]/1000,np.r_[P1[q_],fp],kernel='thin_plate_spline',smoothing=.02)(W1[i:i+1]/1000)[0]-P1[i]))*s)
print('CUOI moc',len(W1),'bo tung moc trung vi %.0f, 90%% %.0f'%(np.median(lo),np.percentile(lo,90)))
g=cv2.remap(im,mx[...,0],mx[...,1],cv2.INTER_LINEAR,borderValue=(255,255,255));pickle.dump((g,mx),open('w1883.pkl','wb'))
ov=(M['a1885']['dark']>0).astype(np.uint8);view(g,(-1400,-1900,2500,2100),.55,'o1883.png',500,ov)
gx=np.arange(-1300,2501,200);gy=np.arange(-1900,2301,200);U=[]
for y in gy:U+=[[round(float(a)/3000,4),round(float(b)/2511,4)] for a,b in f(np.c_[gx,np.full(len(gx),y)]/1000)]
json.dump(dict(x=int(gx[0]),y=int(gy[0]),s=200,nx=len(gx),ny=len(gy),uv=U),open('warp83.json','w'))
