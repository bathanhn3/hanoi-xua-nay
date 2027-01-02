from nan3 import *
from scipy.interpolate import RBFInterpolator
import sys,math
y=int(sys.argv[1]);im=cv2.imread(f'm{y}.png',0);h,w=im.shape
LO0,LA0,LO1,LA1=105.84-4150/103906.6,21.03-3900/110574,105.84+6450/103906.6,21.03+4700/110574
my=lambda la:np.log(np.tan(np.radians(la))+1/np.cos(np.radians(la)))
yy,xx=np.mgrid[0:Hd,0:Wd].astype(np.float64);EX=X0+G*(xx+.5);NY=Y1-G*(yy+.5)
def samp(dx,dy,src=im,bv=0):
    lo=105.84+(EX+dx)/103906.6;la=21.03+(NY+dy)/110574
    u=(lo-LO0)/(LO1-LO0)*w-.5;v=(my(LA1)-my(la))/(my(LA1)-my(LA0))*h-.5
    return cv2.remap(src,u.astype(np.float32),v.astype(np.float32),cv2.INTER_LINEAR,borderValue=bv)
L=im.astype(np.float32);loc=cv2.GaussianBlur(L,(0,0),12);sd=np.sqrt(cv2.GaussianBlur((L-loc)**2,(0,0),12))+4;z=np.clip((cv2.GaussianBlur(L,(0,0),1)-loc)/sd,0,2).astype(np.float32)
# đường = vạch sáng dài: lọc hướng
best=np.zeros_like(z)
for a in range(0,180,15):
    k=np.zeros((31,31),np.float32);c,s_=math.cos(math.radians(a)),math.sin(math.radians(a));cv2.line(k,(int(15-14*c),int(15-14*s_)),(int(15+14*c),int(15+14*s_)),1,2);k/=k.sum();best=np.maximum(best,cv2.filter2D(z,-1,k)-cv2.GaussianBlur(z,(0,0),7))
src=np.clip(best*1.6,0,1);rd=cv2.dilate(roadimg(),K(3)).astype(np.float32)
D=np.zeros((2,Hd,Wd),np.float32);AR=(-2600,-3000,2700,1700)
def match(D,S_,step,win,vm,nb):
    wr=cv2.GaussianBlur(samp(D[0],D[1],src),(0,0),1.4);r=cv2.GaussianBlur(rd,(0,0),1.4);o=[];hh=int(win/G/2);k=int(S_/G)
    for cy in range(AR[1],AR[3]+1,step):
        for cx in range(AR[0],AR[2]+1,step):
            c=int((cx-X0)/G);q=int((Y1-cy)/G);T=r[q-hh:q+hh,c-hh:c+hh];Z=wr[q-hh-k:q+hh+k,c-hh-k:c+hh+k]
            if T.std()<.1 or Z.shape[0]<2*(hh+k):continue
            m=cv2.matchTemplate(Z,T,cv2.TM_CCOEFF_NORMED);_,v,_,l=cv2.minMaxLoc(m);m2=m.copy();cv2.circle(m2,l,8,-1,-1)
            if v>vm and v-m2.max()>nb:o.append((cx,cy,(l[0]-k)*G,-(l[1]-k)*G,v))
    return np.array(o)
def loc_ok(o,R,tol):
    d=np.hypot(o[:,None,0]-o[None,:,0],o[:,None,1]-o[None,:,1]);k=[]
    for i in range(len(o)):
        n=(d[i]<R)&(d[i]>0);k.append(n.sum()>=3 and np.hypot(*(np.median(o[n][:,2:4],0)-o[i,2:4]))<tol)
    return np.array(k)
for it,(S_,step,win,vm,nb,R,tol,sm) in enumerate([(260,300,1100,.2,.015,1100,45,.5),(70,200,700,.22,.01,700,18,.05),(35,150,500,.25,.01,500,11,.02)]):
    o=match(D,S_,step,win,vm,nb);k=loc_ok(o,R,tol);p=o[k];print(y,it,'diem',len(o),len(p),'lech',np.round(np.median(p[:,2:4],0),1),np.round(p[:,2:4].std(0),1),'v %.2f'%p[:,4].mean())
    # trường lệch: bậc hai + TPS mềm, ngoài vùng khớp dùng bậc nhất
    F=lambda a,b:np.c_[np.ones(len(a)),a/3000,b/3000,(a/3000)**2,a*b/9e6,(b/3000)**2] if it else np.c_[np.ones(len(a)),a/3000,b/3000]
    c,*_=np.linalg.lstsq(F(p[:,0],p[:,1]),p[:,2:4],rcond=None);res=p[:,2:4]-F(p[:,0],p[:,1])@c;ok=np.hypot(*res.T)<3*np.median(np.hypot(*res.T))+4;c,*_=np.linalg.lstsq(F(p[ok,0],p[ok,1]),p[ok,2:4],rcond=None);res=p[:,2:4]-F(p[:,0],p[:,1])@c
    gx=np.linspace(X0,X1,63);gy=np.linspace(Y1,Y0,44);GX,GY=np.meshgrid(gx,gy);cl=lambda v,a,b:np.clip(v,a,b);fx,fy=cl(GX.ravel(),-4300,4600),cl(GY.ravel(),-4000,3600);f=F(fx,fy)@c
    f+=RBFInterpolator(np.r_[p[ok,:2],[[-5200,-4500],[-5200,4300],[5500,4300],[5500,-4500],[-4300,0],[5000,0],[0,3800],[0,-4500]]]/1000,np.r_[res[ok],np.zeros((8,2))],smoothing=sm*3,kernel='thin_plate_spline')(np.c_[GX.ravel(),GY.ravel()]/1000)
    f=f.reshape(44,63,2).astype(np.float32);d=cv2.resize(f,(Wd,Hd),interpolation=cv2.INTER_CUBIC);print('   du sau nan: rms %.1f m'%np.sqrt((res[ok]**2).sum(1).mean()));D=D+np.moveaxis(d,2,0)
o=match(D,30,170,500,.25,.01);k=loc_ok(o,500,11);p=o[k];print('KIEM',len(o),len(p),'trung vi lech con lai %.1f m, 90%% %.1f'%(np.median(np.hypot(p[:,2],p[:,3])),np.percentile(np.hypot(p[:,2],p[:,3]),90)))
g=samp(D[0],D[1]);ok=(samp(D[0],D[1],np.full_like(im,255))>250).astype(np.uint8);pickle.dump((g,ok,D),open(f'w{y}.pkl','wb'))
v=cv2.cvtColor(cv2.convertScaleAbs(g,alpha=1.5),cv2.COLOR_GRAY2BGR);view(v,(-2600,-3200,3000,2000),.42,f'o{y}.png',500,roadimg())
