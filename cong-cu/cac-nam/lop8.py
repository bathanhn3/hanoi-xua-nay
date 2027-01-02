import sys;sys.path.insert(0,'.')
from l5f import *
from sklearn.ensemble import HistGradientBoostingClassifier as HG
CL=lambda m,k:cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,K(k));OP=lambda m,k:cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,K(k))
import mask as mk
ams=M['ams'];F=4;h_,w_=Hd//F,Wd//F
def sdv(L,s):m=S(L,s);return m,np.sqrt(np.maximum(S(L*L,s)-m*m,0))
def feats(L):
    o=[];nx=(L-S(L,40));gx=cv2.Sobel(S(L,.8),cv2.CV_32F,1,0);gy=cv2.Sobel(S(L,.8),cv2.CV_32F,0,1);gm=np.hypot(gx,gy);hi=(L>S(L,14)+22).astype(np.float32);lo=(L<S(L,14)-18).astype(np.float32);e=np.abs(L-S(L,1.5))
    c2=(gx*gx-gy*gy);s2=2*gx*gy
    for s in(3,8,20):m,d=sdv(L,s);o+=[m,d,S(gm,s),S(hi,s),S(lo,s),S(e,s),np.hypot(S(c2,s),S(s2,s))/(S(gm*gm,s)+1)]
    o+=[S(L,60),S(gm,45)]
    return np.stack([cv2.resize(z,(w_,h_),interpolation=cv2.INTER_AREA) for z in o],-1)
dn=lambda z:cv2.resize(z.astype(np.float32),(w_,h_),interpolation=cv2.INTER_AREA)
# nhãn học: bản đồ 1968 (phố, làng, còn lại)
m65=M['a1965'];town68=(S(m65['red'],8)>.38);Yl=np.zeros((h_,w_),np.int64);Yl[dn(m65['V'])>.6]=2;Yl[dn(town68)>.6]=1;use=(dn(m65['ok'])>.99)&(dn((m65['w']>0)|(m65['r']>0))<.05)
from nan3 import roadimg
import math,json
from load import xy
def line(L):
    loc=S(L,12);sd=np.sqrt(S((L-loc)**2,12))+4;z=np.clip((S(L,1)-loc)/sd,0,2).astype(np.float32);b=np.zeros_like(z)
    for a in range(0,180,15):
        k=np.zeros((31,31),np.float32);c,q=math.cos(math.radians(a)),math.sin(math.radians(a));cv2.line(k,(int(15-14*c),int(15-14*q)),(int(15+14*c),int(15+14*q)),1,2);k/=k.sum();b=np.maximum(b,cv2.filter2D(z,-1,k)-S(z,7))
    return b
RR=[]
for r_ in json.load(open('roads.json')):
    if r_[3]!='T' and r_[2]!='T' and r_[0].split('_')[0] in('primary','secondary','tertiary','residential','trunk','unclassified','living_street','pedestrian'):
        for q in r_[6]:RR.append((r_[0],np.array([xy(*t[:2]) for t in q])))
def duong(b):  # điểm "có đường" của từng đoạn
    im=np.zeros((Hd,Wd),np.uint8);v=[];bb=cv2.dilate(b,K(5))
    for c,p in RR:
        n=max(2,int(np.hypot(*np.diff(p,axis=0).T).sum()/6));t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];u=np.linspace(0,t[-1],n);x=np.interp(u,t,p[:,0]);y=np.interp(u,t,p[:,1]);a=((Y1-y)/G).astype(int);d=((x-X0)/G).astype(int);k=(a>=0)&(a<Hd)&(d>=0)&(d<Wd)
        if k.sum()<2:continue
        s_=float(np.median(bb[a[k],d[k]]));v.append((s_,x.mean(),y.mean(),t[-1]))
        if s_>.3:cv2.polylines(im,[np.round(np.c_[(p[:,0]-X0)/G,(Y1-p[:,1])/G]).astype(np.int32)],False,1,4 if c[:4] in('prim','seco','trun') else 3)
    v=np.array(v);old=(v[:,1]>600)&(v[:,1]<1700)&(v[:,2]>-1500)&(v[:,2]<1100);ruong=(v[:,1]<-2600)&(v[:,2]<0);print('   duong: trong pho cu',np.percentile(v[old,0],[10,25,50]).round(2),'ngoai ruong',np.percentile(v[ruong,0],[25,50,75]).round(2));return im
def lam(y):
    g,ok,_=pickle.load(open(f'w{y}.pkl','rb'));L=g.astype(np.float32);m2,s2=sdv(L,2);m5,s5=sdv(L,5);o8=ams
    if y==1974:
        riv=(m2>78)&(m2<122)&(s2<9);lk=(m2<24)&(s2<5.5);pale=(s2<4.5)&(m2>24)&(m2<135)
    else:riv=(m2>110)&(m2<160)&(s2<7.5);lk=(s2<7.5)&(m2<60);pale=(s2<7)&(m2>=60)&(m2<150)
    E=ras([Polygon([(-900,4700),(-300,3900),(300,3100),(800,2300),(1100,1600),(1500,700),(1800,0),(2150,-900),(2350,-1700),(2700,-2400),(3800,-3900),(6600,-3900),(6600,-2600),(4200,-1100),(3000,200),(2650,1500),(2700,2600),(3900,4700)])])
    r=OP(CL(riv&(E>0)&(ok>0),9),9);n,l,st,_=cv2.connectedComponentsWithStats(r,connectivity=4);keep=st[:,4]*G*G>(4e4 if y==1974 else 9e4);keep[0]=False;r=fillh(CL(keep[l],21),25000);r=smooth(OP(r,7),2.5)
    n,l,st,c=cv2.connectedComponentsWithStats(r,connectivity=4);k=(st[:,4]*G*G>1.5e5);k[0]=False;r=k[l].astype(np.uint8)
    w=OP(lk&(ok>0),5).astype(np.uint8)
    if y==1974:
        n,l,st,_=cv2.connectedComponentsWithStats((ams['w']>0).astype(np.uint8),connectivity=4);f=np.bincount(l.ravel(),weights=((lk|pale)).ravel().astype(float),minlength=n)/np.maximum(st[:,4],1);k=(f>.5)&(st[:,4]*G*G>1500);k[0]=False
        w|=(k[l]&(S((lk|pale).astype(np.uint8),3)>.35)).astype(np.uint8);bt=ras([box(-1350,330,760,1330)]);w[(bt>0)&(ams['w']==0)]=0
    else:
        w=((ams['w']>0)&(ok>0)&~((m2>112)&(E>0))).astype(np.uint8);tay=ras([box(-4200,1380,230,4750)]);w|=(m65['w']&tay);r|=(CL((m65['r']>0)&(s2<11)&(m2>100),9))&(m2<165).astype(np.uint8);r=smooth(OP(CL(r,9),7),2)
    w=smooth(fillh(cc(CL(w,7),900),2500),1.3);ww=cc(w&(E>0),1);r=r|cc(ww&cv2.dilate(r,K(41)),1);w[r>0]=0
    if y==1974:
        n,l,st,_=cv2.connectedComponentsWithStats(w,connectivity=4);f=np.bincount(l.ravel(),weights=(ras([Polygon([(700,2500),(1950,500),(2100,0),(2500,1500),(1500,3000)])])).ravel().astype(float),minlength=n)/np.maximum(st[:,4],1);k=f>.6;k[0]=False;r|=k[l].astype(np.uint8);w[r>0]=0
    w&=ok
    X=feats(L);tr=use&(dn(ok)>.99)&(dn((w|r)>0)<.02);ii=np.argwhere(tr);yl=Yl[tr];Xt=X[tr];blk=((ii[:,0]//100)*7+(ii[:,1]//100))%5;wt=np.where(yl==0,1,np.where(yl==1,1.3,1.8));P=np.zeros((len(yl),3))
    for q in range(5):a=blk!=q;P[~a]=HG(max_iter=220,learning_rate=.07,max_leaf_nodes=24,l2_regularization=1).fit(Xt[a],yl[a],wt[a]).predict_proba(Xt[~a])
    pr=P.argmax(1);print(y,'dung (thu cheo theo o 1 km)','%.2f'%(pr==yl).mean(),'| pho: bat duoc %.2f, dung %.2f'%((pr==1)[yl==1].mean(),(yl==1)[pr==1].mean()),'| lang %.2f'%((pr==2)[yl==2].mean()))
    md=HG(max_iter=220,learning_rate=.07,max_leaf_nodes=24,l2_regularization=1).fit(Xt,yl,wt);A=md.predict_proba(X.reshape(-1,X.shape[-1])).reshape(h_,w_,3).astype(np.float32);up=lambda z:cv2.resize(z,(Wd,Hd),interpolation=cv2.INTER_LINEAR)
    pt,pv=up(cv2.GaussianBlur(A[...,1],(0,0),1.3)),up(cv2.GaussianBlur(A[...,2],(0,0),1.5))
    wt_=((w|r)>0);T=((pt>.5)|((pt>.22)&town68))&(ok>0)&~wt_;core=(S(M['a1942']['red'],14)>.22)&(M['a1942']['ok']>0);T=T.astype(bool)|core;T=T&~wt_;T=cc(OP(CL(T,9),9),6000);V=(pv>.45)&(T==0)&(ok>0)&~wt_;V=smooth(cc(OP(CL(V,17),13),9000),3)
    # mái nhà sáng, đứng riêng
    hi=(L>S(L,9)+(30 if y==1974 else 26))&(S(L,1)>(95 if y==1974 else 100))&((T|cv2.dilate(V,K(9)))>0);hi=cc(OP(hi,2),45,4200);hi[wt_]=0
    # đường trong khu phố: vạch sáng dài trùng đường còn đến nay
    dg=duong(line(L));moi=~cv2.dilate(town68.astype(np.uint8),K(7)).astype(bool)
    cat=smooth(cc(OP(((m2>(132 if y==1974 else 158))&(s5<(16 if y==1974 else 14))&(E>0)&(ok>0)&~wt_&(T==0)).astype(np.uint8),9),20000),2);V[cat>0]=0
    red=((T>0)&(((m65['red']>0)&~moi)|moi)&(dg==0)).astype(np.uint8);red|=((T>0)&(m65['ok']==0)&(dg==0)).astype(np.uint8);red|=((T>0)&core&(dg==0)).astype(np.uint8);red|=hi.astype(np.uint8)&(1-dg);red[wt_]=0;red=OP(red,3)
    M[f'a{y}']=dict(ok=ok,w=w,r=r,red=red,V=V&(1-red),dark=np.zeros_like(w),raw=red,hi=hi,dg=dg,cat=cat,C=None)
    print('   dat pho km2 %.1f (ban do 1965: %.1f)'%((T>0).sum()*G*G/1e6,(town68&(m65['ok']>0)).sum()*G*G/1e6));show(f'a{y}',np.dstack([cv2.convertScaleAbs(g,alpha=1.5)]*3),f's{y}.png',bx=(-4100,-3850,6400,4650),f=.33)
for y in(1974,1967):lam(y)
pickle.dump(M,open('masks.pkl','wb'))
