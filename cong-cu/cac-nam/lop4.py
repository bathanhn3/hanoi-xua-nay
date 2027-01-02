from lop3 import *
W=lambda P,x0,y1,s:[(x0+x/s,y1-y/s) for x,y in P]
def reg(ink,w0,lo,hi,thr):  # vùng kín giữa các nét, lấy vùng nào phần lớn từng là nước
    n,l,st,_=cv2.connectedComponentsWithStats((1-ink).astype(np.uint8),connectivity=4);c=np.bincount(l.ravel(),weights=w0.ravel(),minlength=n)/np.maximum(st[:,4],1);A=st[:,4]*G*G;k=(c>thr)&(A>lo)&(A<hi);k[0]=False;return k[l].astype(np.uint8),l,st
# ---- 1894
d90_=M['a1890']['dark']
g=pickle.load(open('w1894.pkl','rb'));L_,a,b=lab(g);loc=cv2.GaussianBlur(L_.astype(np.float32),(0,0),12);ink=((loc-L_>16)).astype(np.uint8);blk=ink&(a<16)
F=box(-1040,-2560,2670,1700);ok=ras([F])
bw=[(740,1500),*W([(110,200),(165,270),(210,310),(275,345),(265,390),(300,440),(350,475),(410,505),(465,570),(510,650),(550,730),(600,830),(650,940),(690,1040),(740,1130),(750,1185),(800,1230),(820,1290)],600,1750,.52),(2217,-800),(2300,-1200),(2350,-1500),(2467,-1867),(2600,-2200),(2717,-2333)]
be=[(2717,-500),(2700,100),*W([(1045,745),(1010,620),(975,520),(945,400),(918,280),(905,100)],600,1750,.52),(2330,1720)]
isl=Polygon([(1690,1720),*W([(640,80),(680,180),(715,260),(765,370),(795,480),(820,590),(820,640),(800,770),(795,880),(790,975),(765,1005),(715,950),(670,870),(635,790),(600,720),(540,640),(460,540),(395,430),(360,375),(350,320),(300,255),(205,210),(105,140)],600,1750,.52),(780,1720)])
R94=Polygon(bw+be).buffer(0).difference(isl.buffer(0)).intersection(F).union(Polygon([(1690,1690),(2200,1690),(2200,2700)])).union(Polygon([(2640,-380),(2700,-500),(2800,-1000),(2900,-1500),(3100,-2000),(3250,-2300),(2640,-2400)]));pickle.dump(R94,open('r94.pkl','wb'));r=ras([R94])
wb=((M['a1890']['w']>0)|(M['a1902']['w']>0)).astype(np.uint8);w,l,st=reg(cv2.dilate(ink,K(3)),wb,350,4e5,.45);w=cv2.dilate(w,K(5))&ok;cit=ras([Polygon(json.load(open('chung.json'))['cit']).buffer(60)])
hn=M['a1890']['w']&ras([box(1120,-480,1450,210),box(-1100,1420,-395,1700),box(-380,1420,330,1700)]);hn[ras([box(40,1560,190,1700)])>0]=0
w|=hn;nl,ll,sl,_=cv2.connectedComponentsWithStats(blk,connectivity=8);dot=((sl[:,4]<=14)&(sl[:,2]<9)&(sl[:,3]<9));dot[0]=False;dens_=S(dot[ll].astype(np.uint8),9);print('cham',np.percentile(dens_[ok>0],[20,50,70,80,90,95]));CT=ras([Polygon([(560,-200),(560,1500),(760,1560),(1100,1000),(1700,500),(2150,-500),(2350,-1150),(1950,-1180),(1400,-960),(1000,-900),(560,-500)])])
V=((dens_>.042)&(ok>0)&(CT==0)).astype(np.uint8);V[cit>0]=0;V=cv2.morphologyEx(V,cv2.MORPH_OPEN,K(15));V=V_(V,r,w)if 0 else smooth(drop(cv2.morphologyEx(V,cv2.MORPH_CLOSE,K(11)),2500),2)
w|=M['a1902']['w']&ok;w[(d90_>0)&(hn==0)]=0;w[cit>0]=0;w[(V>0)&(hn==0)&(S(w,6)<.5)]=0;w[r>0]=0;w=smooth(drop(w,450),1.3);V[(w|r)>0]=0
# nhà vẽ riêng từng cái: ô nhỏ vuông vắn
n,l,st,_=cv2.connectedComponentsWithStats((1-cv2.dilate(blk,np.ones((1,1),np.uint8))).astype(np.uint8),connectivity=4);A=st[:,4]*G*G;rec=st[:,4]/np.maximum(st[:,2]*st[:,3],1);asp=np.maximum(st[:,2],st[:,3])/np.maximum(np.minimum(st[:,2],st[:,3]),1)
k=(A>90)&(A<1600)&(rec>.6)&(asp<7);hs=cv2.dilate(k[l].astype(np.uint8),K(3));hs[(V>0)|(w>0)|(ok==0)|(r>0)]=0
d90=M['a1890']['dark'].copy();d90[(w|r)>0]=0
M['a1894']=dict(ok=ok,w=w,red=(hs|(M['a1890']['red']&ok&(1-w)&(1-r)))&ok,V=V,dark=d90&ok,r=r,C=None)
# ---- 1952
g=pickle.load(open('w1952.pkl','rb'));L_,a,b=lab(g);o42=M['a1942'];F=Polygon([(-1230,2150),(2830,2500),(3010,-1900),(-1060,-2250)]).buffer(-25);ok=ras([F])
v=lambda P:W(P,200,2600,.32)
bw=v([(95,0),(130,60),(200,140),(290,260),(350,340),(395,420),(440,540),(435,600),(455,650),(500,700),(560,745),(590,790),(640,860),(690,940),(720,1040),(760,1150),(800,1260),(830,1340),(880,1400),(925,1465)]);be=v([(960,1465),(930,1200),(895,1080),(885,1010),(860,930),(830,850),(830,760),(810,660),(780,560),(755,470),(740,350),(745,250),(715,180),(700,90),(660,0)])
ia=Polygon(v([(250,0),(275,50),(340,120),(400,180),(430,240),(455,270),(470,310),(475,360),(465,440),(480,500),(530,570),(600,650),(670,735),(680,765),(687,735),(690,680),(685,560),(690,480),(680,440),(655,400),(655,320),(640,300),(560,240),(510,170),(430,110),(345,60),(300,0)]))
R52=Polygon(bw+be).buffer(0).difference(ia.buffer(0));pickle.dump(R52,open('r52.pkl','wb'));r=ras([R52])&ok
blue=(S((-(b)-0)+0.,2.2));bl=((S(b,3)<4)&(S(a,3)<1)&(ok>0)).astype(np.uint8);bl=smooth(drop(fillh(cv2.morphologyEx(cv2.morphologyEx(bl,cv2.MORPH_OPEN,K(5)),cv2.MORPH_CLOSE,K(13)),3000),900),2.5)
print('mau xanh: ho Guom',np.median(b[int((Y1+144)/G)-15:int((Y1+144)/G)+15,int((1268-X0)/G)-8:int((1268-X0)/G)+8]),'giay',np.median(b[ok>0]),np.median(a[ok>0]))
pickle.dump(bl,open('bl52.pkl','wb'))
ink=((cv2.GaussianBlur(L_.astype(np.float32),(0,0),12)-L_)>18).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(1-ink,connectivity=4);A=st[:,4]*G*G;rec=st[:,4]/np.maximum(st[:,2]*st[:,3],1);k=(A>250)&(A<5000)&(rec>.5);blc=cv2.dilate(k[l].astype(np.uint8),K(3))&ras([Polygon([(250,2600),(560,2600),(1300,1600),(1420,1250),(1250,1180),(900,1700),(180,2450)]),Polygon([(1900,-120),(2230,-130),(2190,-520),(2000,-480)]),Polygon([(2650,-1750),(2950,-2250),(2850,-2250),(2600,-1800)])])
city=ras([Polygon([(-1000,1400),(600,2300),(1700,500),(2450,-1000),(2450,-2200),(-900,-2200),(-1000,-500)])])
w=(o42['w']&ok&(1-city))|bl;bl[ras([ia])>0]=0;bl[ras([box(1850,-9e3,9e3,9e3)])>0]=0;bl|=o42['w']&ras([box(1120,-480,1450,210)]);bl|=ras([Polygon(v(p)).buffer(6) for p in ([(520,790),(545,790),(560,830),(545,840),(530,830),(520,815)],[(545,870),(560,885),(570,910),(600,930),(625,970),(640,1010),(635,1055),(610,1020),(570,960),(555,910)],[(668,1070),(690,1070),(710,1110),(722,1170),(705,1210),(690,1215),(672,1180),(678,1110)],[(690,1225),(735,1210),(765,1235),(765,1275),(735,1320),(720,1320),(690,1290)],[(725,1320),(765,1370),(765,1395),(730,1395)],[(745,1420),(785,1405),(800,1420),(790,1450),(800,1490),(830,1520),(850,1540),(835,1550),(800,1520),(785,1480),(755,1450)])])
r=smooth(cv2.morphologyEx(r,cv2.MORPH_OPEN,K(25)),5)&ok;w=(o42['w']&ok&(1-city)&(1-ras([box(1850,-9e3,9e3,700)])))|bl|(o42['w']&ras([box(-1300,1380,620,2500)])&ok)|ras([Polygon([(230,-2000),(350,-1920),(480,-1950),(520,-2080),(490,-2300),(470,-2420),(230,-2420),(210,-2200)]).buffer(40).buffer(-40)]);w[r>0]=0;w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,K(9));w[ras([ia])>0]=0
# ao trong làng phía tây nam, giữ của 1942; trong phố chỉ giữ hồ còn vẽ
sw=ras([Polygon([(-1100,-500),(-50,-700),(150,-2300),(-1100,-2300)])]);w|=o42['w']&sw
red=o42['red'].copy();red[(w|r)>0]=0;red|=blc&(1-w)&(1-r);V=o42['V'].copy();V[(w|r|cv2.dilate(blc,K(21)))>0]=0
M['a1952']=dict(ok=ok,w=w,red=red&ok,V=V&ok,dark=np.zeros_like(w),r=r,C=None)
# ---- 1975: sông và hồ lớn theo ảnh Landsat 7/8/1975, còn lại giữ bản 1968
A=np.load('mss75.npy').astype(np.float32);ams=M['ams'];yy,xx=np.mgrid[0:Hd,0:Wd];lon=105.84+(X0+G*(xx+.5))/103906.6;lat=21.03+(Y1-G*(yy+.5))/110574
def toG(z,dx=0,dy=0):return cv2.remap(z,((lon-105.775-dx/103906.6)*468/.135-.5).astype(np.float32),((21.095-lat-(-dy)/110574)*480/.13-.5).astype(np.float32),cv2.INTER_LINEAR,borderValue=0)
gr,rd,n8,n9,mk_=A;wat=(n8<48)&(n9<24);wat=(wat&(mk_>0)).astype(np.float32)
rv=((rd>70)&(n9<62)&(rd>n8-2)&(gr<110)&(mk_>0)).astype(np.float32)
# lệch ảnh: so mép hồ Tây
T=(M['a1925']['w']>0).astype(np.float32);bx=(slice(int((Y1-3000)/G),int((Y1-1300)/G)),slice(int((-3600-X0)/G),int((300-X0)/G)));best=max((float(np.corrcoef(toG(wat,dx,dy)[bx].ravel()[::7],T[bx].ravel()[::7])[0,1]),dx,dy) for dx in range(-240,241,30) for dy in range(-240,241,30));print('khop ho Tay',best)
_,dx,dy=best;ok=(toG((mk_>0).astype(np.float32),dx,dy)>.99).astype(np.uint8);r=(S(toG(rv,dx,dy),8)>.5).astype(np.uint8)&ok;r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,K(45));n,l,st,_=cv2.connectedComponentsWithStats(r,connectivity=4);r=(l==1+np.argmax(st[1:,4])).astype(np.uint8);r=smooth(fillh(r,40000),8)&ok
import json as _j
M['a1975']=dict(ok=ok,w=ams['w']&(1-r),red=ams['red']&(1-r),V=ams['V']&(1-r),dark=np.zeros_like(r),r=r,C=ams.get('C'))
g5=np.dstack([np.clip(toG(z,dx,dy)*2.2,0,255) for z in(gr,rd,n8)]).astype(np.uint8);pickle.dump(g5,open('w1975.pkl','wb'));o=M['a1975']['ok'].copy();show('a1975',g5,'s3.png',bx=(-5700,-3800,6500,4600),f=.2)
pickle.dump(M,open('masks.pkl','wb'));show('a1894',pickle.load(open('w1894.pkl','rb')),'s1.png');show('a1952',g,'s2.png')
cv2.imwrite('g.png',np.hstack([cv2.imread('s1.png'),cv2.imread('s2.png')]))
