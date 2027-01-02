from lop3 import *
from shapely.geometry import LineString
def frame(y,box4,shape):
    A=np.load(f'T{y}.npy');m=np.zeros(shape,np.uint8);x0,y0,x1,y1=box4;m[y0:y1,x0:x1]=1;return (warp(m,A)>0).astype(np.uint8)
def cc(m,lo=0,hi=1e12):
    n,l,st,c=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=4);k=(st[:,4]*G*G>lo)&(st[:,4]*G*G<hi);k[0]=False;return k[l].astype(np.uint8)
def song(w,xmin):
    n,l,st,c=cv2.connectedComponentsWithStats(w,connectivity=4);r=np.zeros_like(w)
    for i in range(1,n):
        if st[i,4]*G*G>1.5e5 and X0+c[i][0]*G>xmin:r[l==i]=1
    return r
# ---- 1936 (in tháng 9/1936)
g=pickle.load(open('w1936.pkl','rb'));ok=frame(1936,(556,276,2752,2466),(2778,3300));L_,a,b=lab(cv2.medianBlur(g,3))
w=((S(a,1)<-1)&(S(b,1)<15.3)&(S(L_,1)<197)&(L_>120)&(ok>0)).astype(np.uint8);w=cv2.morphologyEx(w,cv2.MORPH_OPEN,K(3));w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,K(7));w=smooth(fillh(cc(w,350),300),1.2)
grn=((a<-7)&(b>6)).astype(np.uint8);w[S(grn,4)>.4]=0
r=song(cv2.morphologyEx(w,cv2.MORPH_CLOSE,K(13)),1500);r[ras([box(-9e3,-9e3,2050,-1000)])>0]=0;r=cv2.morphologyEx(fillh(r,2500),cv2.MORPH_OPEN,K(9));w[r>0]=0
pk=((a>7)&(ok>0)).astype(np.uint8);red=((a>28)&(ok>0)).astype(np.uint8);blk=smooth(cv2.morphologyEx(pk,cv2.MORPH_CLOSE,K(3)),.8);V=((S(b,2)>24)&(S(a,2)<6)&(ok>0)).astype(np.uint8);V=smooth(cc(cv2.morphologyEx(V,cv2.MORPH_CLOSE,K(9)),2500),2)
V[(w|r)>0]=0;V[S(pk,6)>.5]=0
M['a1936n']=dict(ok=ok,w=w,red=(blk|red)&(1-w)&(1-r),V=V,dark=np.zeros_like(w),r=r,C=None);show('a1936n',g,'s1.png')
# ---- 1984 (biên vẽ năm 1984, 1:50.000)
g=pickle.load(open('w1984.pkl','rb'));ok=frame(1984,(0,0,1750,1440),(1500,1750));L_,a,b=lab(g);bs=S(b,2.2);as_=S(a,2.2)
w=((bs<-7)&(ok>0)).astype(np.uint8);w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,K(15));w=smooth(fillh(cc(cv2.morphologyEx(w,cv2.MORPH_OPEN,K(5)),900),9000),2.5)
wc=cv2.morphologyEx(w,cv2.MORPH_CLOSE,K(27));n,l,st,_=cv2.connectedComponentsWithStats(wc,connectivity=4);at=lambda x,y:int((Y1-y)/G)*Wd+int((x-X0)/G);lk=l.ravel()[at(-1500,2200)];big_=[i for i in range(1,n) if st[i,4]*G*G>4e5 and i!=lk and X0+(st[i,0]+st[i,2])*G>1500];r=np.isin(l,big_).astype(np.uint8);br=ras([LineString([(1230,1060),(2620,1745)]).buffer(125),LineString([(1980,-130),(2800,230)]).buffer(125)]);r|=cv2.morphologyEx(r,cv2.MORPH_CLOSE,K(85))&br;r=fillh(r,15000);w[r>0]=0
red=((S(a,2)>14)&(S(b,2)>8)&(ok>0)).astype(np.uint8);zone=cc(cv2.morphologyEx((S(red,11)>.42).astype(np.uint8),cv2.MORPH_OPEN,K(31)),15000);zone=smooth(zone,1.5)
ink=((L_<95)&(np.abs(a)<14)&(ok>0)).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(ink,connectivity=8);k=(st[:,4]*G*G>250)&(st[:,4]*G*G<2600)&(np.maximum(st[:,2],st[:,3])*G<62);k[0]=False;dot=k[l].astype(np.uint8)
grn=((S(a,2)<-5)&(S(b,2)>4)&(ok>0)).astype(np.uint8);lng=((S(dot,16)>.06)|(S(grn,5)>.5)).astype(np.uint8);V=smooth(cc(cv2.morphologyEx(lng,cv2.MORPH_OPEN,K(13)),12000),4);V[(w|r|zone)>0]=0
M['a1984']=dict(ok=ok,w=w,raw=red,zone=zone,red=zone&(1-w)&(1-r),V=V,dark=np.zeros_like(w),dot=dot&(1-w)&(1-r)&(1-zone),r=r,C=None);show('a1984',g,'s2.png')
# ---- 1972 sông theo Landsat 1 ngày 6/10/1972
import math
def utm(lon,lat):
    k0,a_,f=.9996,6378137.,1/298.257223563;e2=f*(2-f);ep=e2/(1-e2);p=np.radians(lat);dl=np.radians(lon-105.);N=a_/np.sqrt(1-e2*np.sin(p)**2);T=np.tan(p)**2;C=ep*np.cos(p)**2;A_=np.cos(p)*dl
    Mm=a_*((1-e2/4-3*e2**2/64-5*e2**3/256)*p-(3*e2/8+3*e2**2/32+45*e2**3/1024)*np.sin(2*p)+(15*e2**2/256+45*e2**3/1024)*np.sin(4*p)-35*e2**3/3072*np.sin(6*p))
    return k0*N*(A_+(1-T+C)*A_**3/6)+5e5,k0*(Mm+N*np.tan(p)*(A_**2/2+(5-T+9*C+4*C*C)*A_**4/24))
yy,xx=np.mgrid[0:Hd,0:Wd];lon=105.84+(X0+G*(xx+.5))/103906.6;lat=21.03+(Y1-G*(yy+.5))/110574;E,Nn=utm(lon,lat);ox,oy=496380+1327*60,2485920-2465*60
A7=np.load('mss72.npy').astype(np.float32);toG=lambda z,dx=0,dy=0:cv2.remap(z,((E+dx-ox)/60-.5).astype(np.float32),((oy-Nn-dy)/60-.5).astype(np.float32),cv2.INTER_LINEAR)
q=lambda x,y:[float(toG(z)[int((Y1-y)/G),int((x-X0)/G)]) for z in A7]
for n,p in dict(song=(1400,2800),song2=(2600,-500),tay=(-1500,2200),ruong=(4500,0)).items():print(n,q(*p))
pickle.dump((A7,E,Nn),open('a72.pkl','wb'));g7=np.dstack([np.clip(toG(z)*f,0,255) for z,f in zip(A7,(4,4,5))]).astype(np.uint8);pickle.dump(g7,open('w1972.pkl','wb'))
dxy=max((float(np.corrcoef(((toG(A7[2],dx,dy)<30)[int((Y1-3000)/G):int((Y1-1300)/G):7,int((-3600-X0)/G):int((300-X0)/G):7]).ravel(),(M['a1925']['w']>0)[int((Y1-3000)/G):int((Y1-1300)/G):7,int((-3600-X0)/G):int((300-X0)/G):7].ravel())[0,1]),dx,dy) for dx in range(-300,301,30) for dy in range(-300,301,30));print('lech 1972',dxy);_,dx,dy=dxy
gr,rd7,n7=[toG(z,dx,dy) for z in A7];rv=((rd7>80)&(rd7<165)&(n7<80)&(rd7>n7*1.55)).astype(np.float32);r=(S(rv,7)>.45).astype(np.uint8);cl=cv2.dilate((gr>170).astype(np.uint8),K(61));r[cl>0]=0;r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,K(41));r|=ras([LineString([(3050,-1750),(3300,-2250),(3750,-2600),(4500,-2900)]).buffer(290)]);r=cv2.morphologyEx(r,cv2.MORPH_OPEN,K(41));n,l,st,_=cv2.connectedComponentsWithStats(r,connectivity=4);r=(l==1+np.argmax(st[1:,4])).astype(np.uint8);r=smooth(fillh(r,60000),8);M['a1972']=dict(r=r,ok=np.ones_like(r));g7=np.dstack([np.clip(toG(z,dx,dy)*f,0,255) for z,f in zip(A7,(1.6,1.6,2))]).astype(np.uint8);json.dump([dx,dy],open('d72.json','w'));e=cv2.morphologyEx(r,cv2.MORPH_GRADIENT,K(7));g7[e>0]=(0,255,255)
cv2.imwrite('s3.png',cv2.resize(g7,None,fx=.2,fy=.2,interpolation=cv2.INTER_AREA));pickle.dump(M,open('masks.pkl','wb'))
ims=[cv2.imread(f's{i}.png') for i in(1,2,3)];h=max(i.shape[0] for i in ims);cv2.imwrite('g.png',np.hstack([cv2.copyMakeBorder(i,0,h-i.shape[0],0,0,cv2.BORDER_CONSTANT) for i in ims]))
