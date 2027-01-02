import sys;sys.path.insert(0,'.')
from f6 import *
CL=lambda m,k:cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,K(k));OP=lambda m,k:cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,K(k))
g,mx=pickle.load(open('w1891.pkl','rb'));m=np.zeros((3477,3000),np.uint8);m[232:3250,186:2824]=1;m[232:530,2290:2824]=0;m[232:345,186:695]=0
ok=(cv2.remap(m,mx[...,0],mx[...,1],cv2.INTER_NEAREST)>0).astype(np.uint8);L_,a,b,ink=flat(g,2.2)
wt=((a<-2.2)&(b<15.5)&(ok>0)).astype(np.uint8);wt=CL(OP(wt,3),9);n9=M['a1890'];E=ras([Polygon([(-1500,4800),(-500,3700),(450,2900),(900,2100),(1020,1500),(1150,1130),(1500,560),(1900,-250),(2300,-1100),(2700,-2600),(3400,-2600),(3400,4800)])])
r=cc(wt&E,5e4);r=fillh(r,60000);r=smooth(OP(r,7),3);V=((a<-3.6)&(b>17)&(ok>0)).astype(np.uint8);V=smooth(cc(OP(CL(V,9),9),5000),3)
w=smooth(fillh(cc(wt&(1-r),1500),6000),2);R91=ras([pickle.load(open('r90.pkl','rb'))]);r=np.where(ok>0,r,0).astype(np.uint8)
f9=(n9['ok']>0);tay=ras([box(-4200,1330,230,4750)])>0;use9=f9&~tay;w[use9]=n9['w'][use9];V[f9]=n9['V'][f9]
V[(w|r)>0]=0;cit=ras([Polygon(json.load(open('chung.json'))['cit']).buffer(70)]);V[cit>0]=0;red=np.where(f9,n9['red'],0).astype(np.uint8);dark=np.where(f9,n9['dark'],0).astype(np.uint8)
l_,aa,bb=lab(g);dk=((cv2.GaussianBlur(l_,(0,0),12)-l_)>24)&(aa<8);n,l,st,_=cv2.connectedComponentsWithStats(dk.astype(np.uint8),connectivity=8);A=st[:,4]*G*G;k=(A>110)&(A<1500)&(st[:,4]/np.maximum(st[:,2]*st[:,3],1)>.55)&(np.maximum(st[:,2],st[:,3])*G<55);k[0]=False;hs=k[l]&~f9&(ok>0)&(cv2.dilate(V,K(9))>0);dark[hs]=1
for z in(red,dark):z[(w|r)>0]=0
okk=(ok|n9['ok']).astype(np.uint8);M['a1891']=dict(ok=okk,w=w,r=r,red=red,V=V,dark=dark,C=None);pickle.dump(M,open('masks.pkl','wb'));show('a1891',g,'s1891.png',bx=(-4700,-3000,3700,4700),f=.35)
