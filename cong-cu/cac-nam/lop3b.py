from lop3 import *
from shapely.geometry import LineString
fin85=None
def V_(m,r,w,box_=None):
    V=(cv2.boxFilter(m.astype(np.float32),-1,(17,17))>.35).astype(np.uint8);V[(w|cv2.dilate(r,K(45)))>0]=0;return smooth(drop(fillh(cv2.morphologyEx(V,cv2.MORPH_CLOSE,K(9)),4000),2500),2)
# ---- 1922
g=g22;L_,a,b=lab(g);ok=ras([box(-2600,-3500,3330,2230).difference(box(1755,-715,9e3,9e3))]);ok[S(L_,1)>250]=0
w=((S(b,2.6)<13.1)&(S(a,2.6)<.9)&(S(L_,2.6)>184)&(ok>0)).astype(np.uint8)
fold=((np.abs(S(b,1))<7)&(L_<185)&(ok>0)).astype(np.uint8)
w=cv2.morphologyEx(w,cv2.MORPH_OPEN,K(5));w=cv2.morphologyEx(w|(cv2.morphologyEx(fold,cv2.MORPH_OPEN,K(5))&cv2.dilate(w,K(17))),cv2.MORPH_CLOSE,K(7));w=smooth(fillh(drop(w,450),500),1.4)
n,l,st,c=cv2.connectedComponentsWithStats(w,connectivity=4);r=np.zeros_like(w)
for i in range(1,n):
    if st[i,4]*G*G>2e5 and X0+c[i][0]*G>1250 and Y1-c[i][1]*G>-1900:r[l==i]=1
r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,K(15));w[r>0]=0
red=((a>6.5)&(ok>0)).astype(np.uint8);core=ras([box(500,-1100,2300,1900)]);red|=((S(a,2)>5.5)&(core>0)&(a>3)).astype(np.uint8);dk=((L_<120)&(ok>0)).astype(np.uint8)
vil=((S(b,3)>17)&(S(a,3)<1.9)).astype(np.uint8);V=V_(vil&ok,r,w);V[S(red,12)>.3]=0
red=cv2.morphologyEx(red,cv2.MORPH_OPEN,K(3));ln=(S(L_<150,6)>.16);red|=((M['a1911']['red']>0)&(ok>0)&(w==0)).astype(np.uint8);red|=((M['a1925']['red']>0)&ln&(ok>0)&(w==0)).astype(np.uint8);red[r>0]=0
M['a1922']=dict(ok=ok,w=w,red=red,V=V,dark=np.zeros_like(red),r=r,C=None)
# ---- 1890
g=g90;L_,a,b=lab(g);q=lambda P:Polygon([(-3600+x/.2,4600-y/.2) for x,y in P]).buffer(0)
CS=[(765,1500),(830,1380),(950,1270),(1100,1170),(1130,1130),(1090,1060),(1100,1000),(1190,900),(1320,850),(1360,810),(1470,660),(1540,560),(1600,440),(1690,260),(1750,110),(1810,0),(1850,-120),(1890,-240),(2000,-370),(2030,-480),(2110,-560),(2170,-670),(2200,-850),(2230,-1000),(2250,-1300),(2325,-1650),(2400,-1950),(2550,-2150),(2700,-2325),(2900,-2525)]
BS=[(2150,1900),(2130,1700),(2150,1500),(2170,1250),(2185,1000),(2200,750),(2195,580),(2160,450),(2135,250),(2140,0),(2120,-130),(2070,-190),(2000,-120),(1900,20),(1800,180),(1700,370),(1600,540),(1510,690),(1420,830),(1340,900),(1290,1020),(1200,1200),(1090,1290),(940,1370),(850,1450),(775,1512)]
W2=lambda P:[(-3600+x/.2,4600-y/.2) for x,y in P]
R90=Polygon(W2([(790,75),(850,130),(865,200),(880,250),(915,300),(960,335),(1010,370),(1060,410),(1110,450),(1150,505)])+BS+CS+W2([(1360,1380),(1340,1320),(1320,1250),(1290,1180),(1270,1100),(1245,1000),(1240,900),(1230,800),(1228,700),(1225,600),(1220,520),(1200,450),(1160,390),(1110,330),(1050,280),(1005,240),(975,190),(965,150),(890,50)])).buffer(0)
CITY=ras([Polygon([(560,-1150),(560,1500),(690,1560)]+[(x-12,y) for x,y in CS[:24]]).buffer(0)])
TAY=q([(300,560),(228,555),(195,622),(225,630),(265,625),(330,640),(400,655),(450,670),(480,675),(510,640),(545,625),(560,622),(562,634),(585,636),(590,628),(598,640),(628,642),(637,560),(650,525),(690,483),(690,455),(640,425),(590,418),(562,412),(560,290)]);TB=q([(640,540),(655,522),(692,488),(705,495),(740,505),(765,522),(770,560),(775,600),(792,612),(750,625),(700,625),(638,632)]).difference(q([(738,540),(756,545),(756,590),(735,590),(728,560)]));KN=q([(785,590),(810,605),(850,612),(862,640),(845,660),(822,668),(820,655),(840,640),(825,628),(790,612)])
HG=q([(946,895),(955,880),(985,878),(1003,890),(1000,930),(998,970),(1000,1003),(985,1010),(965,1000),(955,950)]);BM=q([(758,1205),(772,1150),(782,1110),(800,1112),(805,1140),(825,1165),(815,1200),(830,1260),(835,1320),(845,1380),(862,1415),(770,1425),(757,1400)])
ok=ras([Polygon([(-2400,80),(-3300,1080),(700,4420),(2560,1950),(2600,-900),(3050,-2450),(2800,-2550),(100,-2600),(-2350,-780)])])
H=ras([TAY,TB,KN,HG,BM]);r=ras([R90]);riverbank=cv2.dilate(r,K(75));o85=M['a1885'];w=((o85['w']>0)&(ok>0)&(S(b,3)<19)&(S(a,3)<2.6)).astype(np.uint8);w[:int((Y1-1330)/G)]=0;w=cv2.morphologyEx(w,cv2.MORPH_OPEN,K(5));w|=H;w[ras([Polygon(json.load(open('chung.json'))['cit']).buffer(50)])>0]=0
hat=((L_<175)&(ok>0)).astype(np.uint8);hat[:,:int((560-X0)/G)]=0;hat[ras([box(700,-1100,2400,1500)])==0]=0;hat=(S(hat,3)>.36).astype(np.uint8);brn=((S(b,3)>20)&(S(a,3)>2.8)&(ok>0)).astype(np.uint8);town=ras([box(560,-200,1750,1500)])
red=((a>14)&(ok>0)).astype(np.uint8);dark=((hat|(brn&town))&CITY).astype(np.uint8);w[(dark|red|riverbank)>0]=0;w|=ras([TAY,TB,KN]);w[r>0]=0;w=smooth(drop(w,450),1.4)
rb=ras([Polygon([(-700,3300),(-300,2400),(200,1800),(560,1560),(1000,1500),(2300,-300),(2600,1500),(1700,4700)])]);edge90=ras([Polygon([(-2400,80),(-3300,1080),(700,4420),(2560,1950),(2600,-900),(3050,-2450),(2800,-2550),(100,-2600),(-2350,-780)]).buffer(-130)]);V=V_(brn&(1-town)&(1-rb)&edge90,r,w);V[dark>0]=0;M['a1890']=dict(ok=ok,w=w,red=red,V=V,dark=dark,r=r,C=None);pickle.dump(R90,open('r90.pkl','wb'))
# ---- 1873
g=g73;L_,a,b=lab(g);ok=ok73.copy();w=((S(a,2.4)<-3.3)&(S(L_,2.4)<227)&(S(L_,2.4)>186)&(S(b,2.4)<21)&(ok>0)).astype(np.uint8);w=cv2.morphologyEx(w,cv2.MORPH_OPEN,K(5));w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,K(9))
R73=Polygon([(-900,4750),(-300,4150),(300,3500),(250,2900),(284,2216),(507,2126),(864,1948),(1177,1725),(1400,1457),(1489,1100),(1623,921),(1891,698),(2159,386),(2337,73),(2427,-240),(2516,-640),(2560,-1130),(2700,-1600),(3100,-2200),(3830,-2941),(3830,-2300),(3500,-1400),(3300,-700),(3200,0),(3050,700),(2873,1323),(2650,1500),(2516,1903),(2382,2260),(2114,2528),(1846,2840),(1900,3500),(1660,4248),(1480,4750)]).buffer(60).buffer(-60);pickle.dump(R73,open('r73.pkl','wb'))
r=ras([R73]);z=w&ras([Polygon([(600,2300),(4200,2300),(4200,-3300),(3300,-3000),(2700,-2100),(2250,-700),(2000,100),(1500,1000)])]);z=cv2.morphologyEx(z|r,cv2.MORPH_CLOSE,K(41));n,l,st,_=cv2.connectedComponentsWithStats(z,connectivity=4);z=(l==1+np.argmax(st[1:,4])).astype(np.uint8);r=smooth(cv2.morphologyEx(z,cv2.MORPH_OPEN,K(61))|r,8)
w[r>0]=0;w=smooth(fillh(drop(w,900),1500),1.6);tay=ras([box(-2500,1380,-430,3300)]);n,l,st,_=cv2.connectedComponentsWithStats((w&tay),connectivity=4);k=1+np.argmax(st[1:,4]);w|=fillh((l==k).astype(np.uint8),60000)*tay
mark=(((L_<125)|((a>28)&(L_<200)))&(ok>0)).astype(np.uint8);w[ras([Polygon(json.load(open('chung.json'))['cit']).buffer(50)])>0]=0
dark=(mark&(S(mark,10)>.16)).astype(np.uint8);dark=cv2.dilate(dark,K(5))&(1-w);grn=((a<-7)&(b>17)&(ok>0)).astype(np.uint8);V=V_((S(grn,8)>.1).astype(np.uint8)&(1-w),r,w);V[S(dark,10)>.3]=0
M['a1873']=dict(ok=ok,w=w,red=np.zeros_like(w),V=V,dark=dark,r=r,C=None)
pickle.dump(M,open('masks.pkl','wb'))
show('a1922',g22,'s1.png');show('a1890',g90,'s2.png');show('a1873',g73,'s3.png')
ims=[cv2.imread(f's{i}.png') for i in(1,2,3)];cv2.imwrite('g.png',np.hstack(ims))
