import json,pickle,math,gzip,os,random,shutil,sys,collections,numpy as np,cv2,shapely
from shapely.geometry import Polygon,LineString,Point,box,MultiLineString
from shapely.ops import unary_union,linemerge
from shapely import STRtree,contains_xy
from mask import *; from enc import W,polysof,wmesh,wtile
from load import xy,dec
BB=(-4000,-3800,6300,4600);BX=box(*BB);M=pickle.load(open('masks.pkl','rb'));OUT='oldout'
U26=pickle.load(open('water_u.pkl','rb'))
import mask as mk
# sửa lại sông ngoài mép bản đồ
R25x=Polygon([(-1500,4750),(-900,4750),(-560,3520),(-1050,4300)]).buffer(0).union(mk.R25).buffer(1).buffer(-1)
W36=Polygon([(3830,-2540),(4800,-3050),(5900,-3500),(6700,-4000),(5200,-4000),(4650,-3550),(3830,-2941)])
R36=mk.R36.union(W36).union(R25x.intersection(box(-9e3,2270,9e3,9e3)))
cut85=Polygon([(3500,-1630),(4100,-1740),(4720,-1995),(4720,3000),(3500,3000)])
N85=Polygon([(1140,2500),(1145,2700),(1000,3100),(600,3600),(-300,4150),(-900,4750),(1480,4750),(1660,4248),(1969,3856),(2040,3250),(1955,2700),(1960,2500)])
N11=Polygon([(980,2560),(914,2700),(700,3200),(200,3700),(-500,4250),(-900,4750),(1480,4750),(1660,4248),(1969,3856),(2200,3100),(2262,2700),(2290,2560)]).difference(Polygon([(1790,2500),(1774,2690),(1690,3100),(1630,3500),(1760,3420),(1980,3050),(2083,2690),(2120,2500)]))
R85=mk.R85.intersection(box(-9e3,-9e3,3600,2600)).union(N85.intersection(box(-9e3,2560,9e3,9e3))).union(R25x.intersection(box(3560,-9e3,9e3,9e3)).difference(cut85))
L11=Polygon([(2992,-843),(3050,-980),(3050,-1400),(3200,-1900),(3570,-2450),(4070,-2833),(4720,-2833),(4720,-1995),(4300,-1700),(3950,-1200),(3700,-520),(3443,-170),(2980,-120)])
R11=mk.R11.intersection(box(-9e3,-900,9e3,2660)).union(L11).union(R25x.intersection(box(4050,-9e3,9e3,-1990))).union(N11.intersection(box(-9e3,2640,9e3,9e3))).buffer(8).buffer(-8)
def big(w,keep):
    n,l,st,c=cv2.connectedComponentsWithStats(w,connectivity=4);o=np.zeros_like(w)
    for i in range(1,n):
        if st[i,4]*G*G>2.5e5 and keep(X0+c[i][0]*G,Y1-c[i][1]*G):o[l==i]=1
    return o
YR={1873:'a1873',1883:'a1883',1885:'a1885',1890:'a1890',1891:'a1891',1894:'a1894',1902:'a1902',1911:'a1911',1920:'a1920',1922:'a1922',1925:'a1925',1929:'a1936',1936:'a1936n',1942:'a1942',1952:'a1952',1962:'a1962',1965:'a1965',1967:'a1967',1968:'ams',1972:'ams',1974:'a1974',1975:'ams',1984:'a1984'}
fin={}
T90=np.load('T1890.npy')*3840/3000;T22=np.load('T1922.npy')*3840/3300;L['a1890']=dict(T=T90.ravel().tolist());L['a1922']=dict(T=T22.ravel().tolist());L['a1873']=dict(T=None);L['a1883']=dict(T=None);L['a1891']=dict(T=None);L['a1967']=L['a1974']=dict(T=[.3,0,1245,0,-.3,1410]);L['a1920']=dict(T=np.load('T1920.npy').ravel().tolist());L['a1962']=dict(T=np.load('T1962.npy').ravel().tolist());L['a1965']=dict(T=np.load('T1965.npy').ravel().tolist());L['a1936n']=dict(T=(np.load('T1936.npy')*3840/3300).ravel().tolist());L['a1984']=dict(T=np.load('T1984.npy').ravel().tolist());L['a1894']=dict(T=(np.load('T1894.npy')*3840/2600).ravel().tolist());T75=[0.06672659227934831, 0, 450.6666666666667, 0, -0.06678437412606386, 475.99293755243616];L['a1952']=dict(T=np.load('T1952.npy').ravel().tolist())
_E=lambda a,b:R25x.intersection(box(a,-9e3,9e3,b))
HU=lambda *g:unary_union(g).convex_hull
R90=pickle.load(open('r90.pkl','rb')).union(N85.intersection(box(-9e3,4450,9e3,9e3))).union(HU(N85.intersection(box(-9e3,4440,9e3,4460)),LineString([(700,3500),(1300,3500)]))).union(HU(LineString([(2850,-2480),(3250,-2250)]),R25x.intersection(box(4200,-3500,4800,-3000)))).union(R25x.intersection(box(4200,-9e3,9e3,-2900))).buffer(15).buffer(-15)
R94=pickle.load(open('r94.pkl','rb')).union(R90.difference(box(-1040,-2560,2670,1700))).buffer(25).buffer(-25);R73=pickle.load(open('r73.pkl','rb')).union(HU(LineString([(3600,-2700),(3750,-2050)]),R25x.intersection(box(4400,-3700,5000,-3000)))).union(R25x.intersection(box(4400,-9e3,9e3,-2900))).buffer(15).buffer(-15)
R22=R25x
R02=pickle.load(open('r02.pkl','rb'));_A=np.load('T1902.npy');L['a1902']=dict(T=[_A[0,0],_A[0,1],_A[0,2]+469.64,_A[1,0],_A[1,1],_A[1,2]+378.467])
R02=R02.union(R11.difference(box(-9e3,-9e3,3085,2690)).intersection(unary_union([box(3085,-9e3,9e3,-165),box(-9e3,2660,9e3,9e3)]))).buffer(10).buffer(-10)
WP,WN=pickle.load(open('wpoly.pkl','rb'));HKI=[Polygon(r) for p,n in zip(WP,WN) if n=='Hồ Hoàn Kiếm' for r in p.interiors];print('dao Ho Guom',[round(p.area) for p in HKI])
LMX={1911:[('37933050',48),('28912942',38),('184959290',26),('702185155',6)],1885:[('184959290',26),('702185155',6)],1890:[('184959290',26),('702185155',6),('28912942',38)]};LMM=json.load(open('out/muc.json'))['lm']
def compose(y):
    k=YR[y];m=M[k];ok=m['ok'].astype(bool);b=M['a1925']
    w=m['w'].copy();red=m['red'].copy();V=m['V'].copy()
    if y==1942:riv=big(w,lambda x,Y:x>1500)|(ras([R25x.intersection(box(-9e3,2255,9e3,9e3)).difference(box(-9e3,2200,1050,2420)).union(Polygon([(3540,-1950),(4300,-2500),(5000,-3050),(6700,-4000),(4700,-4000),(3540,-2950)]))])&~ok)
    elif y in(1936,1984):
        riv=((m['r']>0)|((fin[1942 if y==1936 else 1968]['riv']>0)&~ok)).astype(np.uint8);riv=smooth(cv2.morphologyEx(cv2.morphologyEx(riv,cv2.MORPH_CLOSE,K(31)),cv2.MORPH_OPEN,K(15)),4);n_,l_,s_,_=cv2.connectedComponentsWithStats(riv,connectivity=4);k_=s_[:,4]*G*G>6e5;k_[0]=False;riv=k_[l_].astype(np.uint8)
    elif y in(1962,1965):riv=((m['r']>0)|((fin[1968 if y==1965 else 1965]['riv']>0)&~ok)).astype(np.uint8)|ras([Polygon([(4200,-1850),(4520,-1950),(5000,-2500),(5700,-3200),(5500,-3400),(4700,-2950),(4350,-2450)])]);riv=smooth(cv2.morphologyEx(cv2.morphologyEx(riv,cv2.MORPH_CLOSE,K(25)),cv2.MORPH_OPEN,K(13)),4);n_,l_,s_,_=cv2.connectedComponentsWithStats(riv,connectivity=4);k_=s_[:,4]*G*G>3e5;k_[0]=False;riv=k_[l_].astype(np.uint8)
    elif y==1920:riv=((m['r']>0)|((fin[1911]['riv']>0)&~ok)).astype(np.uint8);riv=smooth(cv2.morphologyEx(cv2.morphologyEx(riv,cv2.MORPH_CLOSE,K(25)),cv2.MORPH_OPEN,K(13)),4)
    elif y==1891:riv=smooth(cv2.morphologyEx(((m['r']>0)|((ras([R90])>0)&~ok)).astype(np.uint8),cv2.MORPH_CLOSE,K(25)),4)
    elif y in(1967,1974):riv=((m['r']>0)|((fin[1968]['riv']>0)&~ok)).astype(np.uint8)
    elif y==1883:riv=(m['r']>0).astype(np.uint8)|ras([R85])
    elif y==1952:riv=((m['r']>0)|((fin[1942]['riv']>0)&~ok)).astype(np.uint8);riv=smooth(cv2.morphologyEx(cv2.morphologyEx(riv,cv2.MORPH_CLOSE,K(61)),cv2.MORPH_OPEN,K(25)),6)
    elif y==1968:riv=big(w,lambda x,Y:x>1500)|(ras([g for g in polysof(U26.intersection(box(X0,Y0,X1,Y1))) if g.area>1.5e6 and g.centroid.x>0])&~ok)
    elif y==1922:
        riv=((m['r']>0)|((ras([R25x])>0)&~ok)).astype(np.uint8);riv=smooth(cv2.morphologyEx(cv2.morphologyEx(riv,cv2.MORPH_CLOSE,K(41)),cv2.MORPH_OPEN,K(25)),6)
    elif y==1873:riv=((ras([R73])>0)|(m['r']>0)).astype(np.uint8)
    else:riv=ras([{1873:R73,1885:R85,1890:R90,1894:R94,1902:R02,1911:R11,1925:R25x,1929:R36}[y]])
    if y!=1925:# ngoài mép thì lấy năm gần nhất
        f=fin[{1891:1885,1967:1968,1974:1968,1883:1885,1920:1922,1962:1965,1965:1968,1873:1885,1890:1885,1894:1890,1952:1942,1922:1925,1885:1911,1902:1911,1911:1925,1929:1925,1936:1929,1942:1929,1984:1968,1968:1942}[y]];w[~ok]=f['w'][~ok];V[~ok]=f['V'][~ok]
        if y>1895:red[~ok]=f['red'][~ok]
        if y==1984:# mép nam của tấm 1984 dừng ở vĩ tuyến 21: dưới đó lấy đất đã xây theo ảnh vệ tinh 1987
            import vt1;B_=(cv2.blur(((vt1.V[1987]<33)&(vt1.W[1987]<-4)).astype(np.float32),(3,3))>.5).astype(np.float32);yy_,xx_=np.mgrid[0:Hd,0:Wd];B_=cv2.remap(B_,((X0+G*xx_+6720)/30-.5).astype(np.float32),((7710-(Y1-G*yy_))/30-.5).astype(np.float32),cv2.INTER_LINEAR)>.5;s_=ras([box(-9e3,-9e3,9e3,-2900)])>0;red[~ok&s_&B_]=1;V[~ok&s_&B_]=0
    if y in(1883,1885,1911):# Hồ Tây, Trúc Bạch: bản này chỉ viền mép nước
        z=b['w'].copy();z[:, int((230-X0)/G):]=0;z[int((Y1-1330)/G):,:]=0;w|=z
    if y==1885:w|=ras([mk.HK85])
    if y==1890:z=ras([box(-3300,1700,-420,4700)]);w|=cv2.morphologyEx(w&z,cv2.MORPH_CLOSE,K(151))&z&ras([LineString([(-2450,1850),(-760,3250)]).buffer(230).union(Polygon([(-2700,1500),(-2700,2000),(-2200,2000),(-2200,1500)]))])
    if y==1911:w|=ras([Polygon([(-400+2.7837*a,1400-2.7837*c) for a,c in [(556,457),(572,450),(620,452),(636,465),(638,500),(642,530),(640,570),(633,610),(622,640),(607,650),(592,640),(583,610),(577,570),(572,530),(563,500),(558,480)]])])
    if y==1894:w|=M['a1902']['w']&ras([box(-1900,-520,-1000,330)])
    w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,K(7))
    hk=ras([box(1120,-480,1450,210)]);w=np.where(hk>0,fillh(w,6000),w).astype(np.uint8)
    w=np.where((cv2.dilate(red|V,K(5))==0),fillh(w,2500),w).astype(np.uint8)
    riv=cv2.morphologyEx(riv.astype(np.uint8),cv2.MORPH_CLOSE,K(21)) if y in(1942,1968) else riv
    w=np.where(riv>0,0,w).astype(np.uint8);w=drop(w,350)
    if y>=1968:red=cv2.morphologyEx(red,cv2.MORPH_OPEN,K(3))
    tay=ras([box(-4000,1420,210,2900)]) if y>=1929 and y!=1974 else None
    if tay is not None:
        z=(b['w']&tay);n,l,st,_=cv2.connectedComponentsWithStats(z,connectivity=4);z=(l==1+np.argmax(st[1:,4])).astype(np.uint8);z=cv2.erode(fillh(z,9000),K(25));w|=z
        if y>=1968:w=np.where(tay>0,fillh(w,4500),w).astype(np.uint8)
    red[(w|riv)>0]=0;V[(w|riv)>0]=0
    return dict(w=w,riv=riv.astype(np.uint8),red=red,V=V,ok=ok,dark=m['dark'],**{k:m[k] for k in('cat','dg') if k in m})
for y in(1925,1922,1911,1920,1902,1885,1883,1890,1891,1873,1894,1929,1942,1936,1952,1968,1967,1974,1965,1962,1984):fin[y]=compose(y)
# 1975: sông theo ảnh vệ tinh, mọi thứ khác như 1968
_f=fin[1974];_m=M['a1975'];_r=smooth(cv2.morphologyEx(((_m['r']>0)|((_f['riv']>0)&(_m['ok']==0))).astype(np.uint8),cv2.MORPH_CLOSE,K(41)),8)
fin[1975]=dict(w=np.where(_r>0,0,_f['w']).astype(np.uint8),riv=_r,red=np.where(_r>0,0,_f['red']).astype(np.uint8),V=np.where(_r>0,0,_f['V']).astype(np.uint8),ok=_f['ok'],dark=_f['dark'],dg=_f['dg'])
_f=fin[1968];_r=M['a1972']['r'].astype(np.uint8);fin[1972]=dict(w=np.where(_r>0,0,_f['w']).astype(np.uint8),riv=_r,red=np.where(_r>0,0,_f['red']).astype(np.uint8),V=np.where(_r>0,0,_f['V']).astype(np.uint8),ok=_f['ok'],dark=_f['dark'])
# ---------- nhà hôm nay, dùng lại thửa
B1=pickle.load(open('b1.pkl','rb'));lots=[]
for r,h,_,_,_,i in B1:
    x,yy=r[0][0]
    if not(-1600<x<3100 and -2800<yy<1900):continue
    g=Polygon(r[0]);g=g if g.is_valid else g.buffer(0)
    if g.geom_type=='Polygon' and 14<g.area<430:lots.append(g.simplify(.5))
print('thua',len(lots));LC=np.array([(g.centroid.x,g.centroid.y) for g in lots])
# ---------- đường
gs=lambda s:''.join(c if ord(c)<256 else '?' for c in s)
ALW=[gs(s) for s in ('Thụy Khuê','Hoàng Hoa Thám','Đê La Thành','La Thành','Tây Sơn','Nguyễn Lương Bằng','Tôn Đức Thắng','Nguyễn Trãi','Khâm Thiên','Lê Duẩn','Giải Phóng','Bạch Mai','Phố Huế','Hàng Bài','Trương Định','Kim Mã','Nguyễn Thái Học','Cầu Giấy','Yên Phụ','Nghi Tàm','Âu Cơ','Đại Cồ Việt','Trần Khát Chân','Thanh Niên','Đội Cấn','Ngọc Hà','Lò Đúc','Nguyễn Khoái','Trần Quang Khải','Trần Nhật Duật','Trần Khánh Dư','Bồ Đề','Ngọc Thụy','Lâm Du','Hàng Bông','Cửa Nam','Tràng Thi','Tràng Tiền','Hàng Khay','Bà Triệu','Láng','Quán Thánh','Phùng Hưng')]
N11=[gs(s) for s in('Nguyễn Văn Cừ','Ngô Gia Tự','Minh Khai')]
RO=[]
for fc,nm,br,tn,ly,ow,co in json.load(open('roads.json')):
    if tn=='T' or br=='T':continue
    fc=fc.split('_grade')[0];c={'primary':3,'trunk':3,'secondary':3,'tertiary':3,'residential':2,'unclassified':2,'living_street':2,'pedestrian':2}.get(fc)
    if not c:continue
    n=nm.replace('Ph? ','').replace('???ng ','').replace('Phố ','')
    for q in co:
        p=[xy(*a[:2]) for a in q]
        if any(BB[0]<a<BB[2] and BB[1]<b<BB[3] for a,b in p):RO.append((c,n,LineString(p)))
RAIL=[LineString(dec(s)) for k,n,i,s in json.load(open('green.json')) if k=='Rrail' or k=='Rrail|b'];BRG=[b for b in pickle.load(open('bridges.pkl','rb')) if 'Long Bi' in b[2]]
def dens(m,r):n=int(2*r/G)|1;return cv2.boxFilter(m.astype(np.float32),-1,(n,n))
at=lambda A,x,y:A[np.clip(((Y1-np.asarray(y))/G).astype(int),0,Hd-1),np.clip(((np.asarray(x)-X0)/G).astype(int),0,Wd-1)]
OLDQ=box(840,-40,1660,1160)
def roadset(y,f):
    if 'dg' in f:
        lo=roadset(1942,fin[1942]);f=dict(f);hv={id(t[2]) for t in lo};wt=((f['w']|f['riv'])>0).astype(np.uint8);cl={id(l):c for c,n,l in RO};o=[(3 if cl.get(id(l),2)==3 else 2,wd,l) for c,wd,l in lo];d60=dens(f['red'],45)
        for c,n,l in RO:
            if id(l) in hv or l.length<4:continue
            k=max(2,int(l.length/8));P=np.array([l.interpolate(t,normalized=True).coords[0] for t in np.linspace(0,1,k)]);x,yy=P[:,0],P[:,1]
            if at(wt,x,yy).mean()>.25:continue
            if any(n.startswith(a) for a in ALW) or (at(f['dg'],x,yy).mean()>.6 and (at(d60,x,yy).mean()>.06 or c==3)):o.append((3 if c==3 else 2,12 if c==3 else 6,l))
        return o
    red=f['red'];wt=((f['w']|f['riv'])>0).astype(np.uint8);d60=dens(red,45);o=[]
    for c,n,l in RO:
        L=l.length
        if L<4:continue
        k=max(2,int(L/8));P=np.array([l.interpolate(t,normalized=True).coords[0] for t in np.linspace(0,1,k)]);W_=at(wt,P[:,0],P[:,1]).mean();D=at(d60,P[:,0],P[:,1]).mean();r=at(red,P[:,0],P[:,1]).mean()
        named=any(n.startswith(a) for a in ALW) or (y>=1902 and any(n.startswith(a) for a in N11));inq=OLDQ.contains(l.centroid)
        x,yy=l.centroid.x,l.centroid.y
        if W_>.25 and not named:continue
        if y<1895:
            if not(named or inq or (y in(1890,1891) and 850<x<2250 and -950<yy<150 and D>.05 and c>=2)):continue
            if -640<x<700 and -30<yy<1260:continue
        elif y==1984 and M['a1984']['ok'][int(np.clip((Y1-yy)/G,0,Hd-1)),int(np.clip((x-X0)/G,0,Wd-1))]:
            rw=at(M['a1984']['raw'],P[:,0],P[:,1]).mean()  # trong phố: đường là vạch trắng; ngoài phố: đường lớn vẽ nâu
            if not(named or (D>.17 and rw<.62) or (D<=.3 and rw>.42)):continue
        elif not(named or (inq and D>.06) or (D>.17 and r<.36)):continue
        o.append((3 if c==3 and y>=1902 else 2,(12 if y>=1902 else 7) if c==3 else 6 if y>=1902 else 4.5,l))
    if y==1902:
        have={id(t[2]) for t in o}
        for t in roadset(1911,fin[1911]):
            l=t[2]
            if id(l) in have:continue
            n=max(2,int(l.length/8));P=np.array([l.interpolate(u,normalized=True).coords[0] for u in np.linspace(0,1,n)])
            if at(wt,P[:,0],P[:,1]).mean()<.25:o.append(t)
    return o
PX=lambda P:[(round(-460+1.77*(a-225),1),round(1268-1.77*(b-90),1)) for a,b in P]
CIT=PX([(218,52),(268,70),(275,90),(405,113),(420,95),(490,105),(507,130),(606,150),(625,132),(685,143),(703,166),(812,192),(826,175),(888,183),(850,240),(838,240),(815,338),(838,352),(842,395),(826,432),(800,440),(776,555),(797,575),(801,620),(786,650),(772,658),(748,785),(762,805),(752,838),(702,816),(690,800),(603,778),(588,800),(505,797),(490,772),(388,745),(366,765),(300,765),(268,742),(262,722),(160,700),(150,716),(105,712),(135,680),(152,676),(172,558),(150,545),(147,480),(165,450),(188,443),(207,335),(185,322),(183,268),(203,232),(222,225),(243,112),(232,100)])
GATE=PX([(546,140),(829,404),(655,793),(214,712),(198,390)]);ROADC=[PX(p) for p in ([(546,140),(556,462),(510,752)],[(332,102),(214,712)],[(770,180),(655,793)],[(198,390),(442,434)],[(558,394),(829,404)],[(238,585),(690,665)],[(556,462),(800,500)])]
rng=np.random.default_rng(1885);random.seed(1885)
def rect(c,s,a):
    u=(math.cos(a),math.sin(a));v=(-u[1],u[0]);return Polygon([(c[0]+i*s[0]/2*u[0]+j*s[1]/2*v[0],c[1]+i*s[0]/2*u[1]+j*s[1]/2*v[1]) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
def build(y):
    f=fin[y]
    if 'dg' in f:
        f=dict(f);f['red']=f['red']&(1-ras([l.buffer(wd/2+2) for c,wd,l in roadset(y,f)]))
    D=f'{OUT}/{y}';os.makedirs(D,exist_ok=True);red=f['red']
    wl=vec(f['w'],300);rv=unary_union(vec(f['riv'],3000,2.5,6000)).buffer(0)
    UW=unary_union([rv,*wl]).buffer(0);UB=UW.intersection(BX)
    if y<1895:
        cit=Polygon(CIT).buffer(0);moat=cit.buffer(48,join_style=2,mitre_limit=2).difference(cit.buffer(7,join_style=2,mitre_limit=2));cc=cit.centroid
        br=[LineString([(gx,gy),(gx+(gx-cc.x)/math.hypot(gx-cc.x,gy-cc.y)*75,gy+(gy-cc.y)/math.hypot(gx-cc.x,gy-cc.y)*75)]).buffer(7) for gx,gy in GATE]
        UB=UB.union(moat.difference(unary_union(br))).buffer(0)
    rs=roadset(y,f)
    if y<1895:rs+=[(2,6,LineString(p)) for p in ROADC]
    cau=unary_union([l.buffer(wd/2+2.5) for c,wd,l in rs if c==3 or y<1895]);UB=UB.difference(unary_union([cau,*HKI]).difference(rv)).buffer(0);UB=unary_union([p for p in polysof(UB) if p.area>250])
    # ---- đường
    w=W();g=collections.defaultdict(list)
    for c,wd,l in rs:g[(c,wd)].append(l)
    it=[]
    if y>=1902:
        for l in RAIL:
            if BX.intersects(l) and not(l.intersection(UB).length>150):g[(7,4.2)].append(l)
    for (c,wd),ls in g.items():
        m=linemerge(MultiLineString(ls)) if len(ls)>1 else ls[0]
        for l in (m.geoms if hasattr(m,'geoms') else [m]):
            l=l.simplify(.5)
            if l.length>12:it.append((c,wd,l))
    it.sort(key=lambda t:t[0]);w.u(len(it))
    def put(p,h=None):
        w.u(len(p));x=yy=0
        for i,(a,b) in enumerate(p):
            a,b=round(a*4),round(b*4);w.z(a-x);w.z(b-yy);x,yy=a,b
            if h:w.u(round(h[i]*10))
    for c,wd,l in it:w.u(c);w.u(round(wd*10));put(list(l.coords))
    br=[] if y<1902 else [(7 if c==7 else c,wd,p,h) for c,wd,n,p,h in BRG]
    th=LineString([xy(*a) for a in((105.85292,21.03087),(105.85256,21.03068))]);br.append((9,3,[th.interpolate(t,normalized=True).coords[0] for t in np.linspace(0,1,9)],[1.0]*9))
    w.u(len(br))
    for c,wd,p,h in br:w.u(c);w.u(round(wd*10));put(p,h)
    open(D+'/duong.bin','wb').write(gzip.compress(bytes(w.b),9))
    # ---- đất, nước, cây cỏ
    big_=W();parts=[]
    for x in range(BB[0],BB[2],1030):
        for yy in range(BB[1],BB[3],1050):parts+=polysof(box(x,yy,min(BB[2],x+1030),min(BB[3],yy+1050)).difference(UB))
    wmesh(big_,parts);rings=[]
    for p in polysof(UB):
        for r in [p.exterior,*p.interiors]:rings.append((1 if y>=1925 and 3e4<p.area<2.5e5 and -200<p.centroid.x<1600 and -1500<p.centroid.y<200 else 0,list(r.coords)))
    big_.u(len(rings))
    for k,r in rings:
        big_.u(k);big_.u(len(r));x=yy=0
        for a,b in r:a,b=round(a*4),round(b*4);big_.z(a-x);big_.z(b-yy);x,yy=a,b
    town=(dens(red,55)>(.1 if y<1968 else .07)).astype(np.uint8) if y>1895 else (dens(((f['dark']|red)>0),35)>.16).astype(np.uint8)
    if y<1895:town&=ras([Polygon([(560,1700),(150,1750),(300,1350),(700,1150),(640,560),(480,-60),(-700,40),(-700,-330),(300,-330),(900,-520),(1500,-760),(1900,-420),(1900,150),(1500,900)]),*([box(700,-1050,2260,200)] if y in(1890,1891) else [box(-700,-1100,1500,300)] if y==1873 else [box(-300,-1600,2400,2000)] if y==1883 else [])])
    VL=unary_union(vec(f['V'],2500,3,5000)).difference(UB).buffer(0) if f['V'].any() else Polygon()
    TW=unary_union(vec(town,6000,6,8000)).buffer(0)
    field=BX.difference(unary_union([UB.buffer(.5),TW,VL]));field=field.difference(unary_union([l.buffer(wd/2) for c,wd,l in it if c==3])) if 0 else field
    GR={0:field,1:Polygon(),2:Polygon(),3:Polygon(),4:Polygon(),5:VL,6:Polygon(),7:Polygon(),8:Polygon()}
    sand=rv.buffer(45 if 'cat' not in f else 12).union(unary_union(vec(f['cat'],20000,3)) if 'cat' in f else Polygon()).difference(rv).difference(unary_union([VL,TW.buffer(5)])).intersection(BX);GR[8]=sand;GR[0]=GR[0].difference(sand)
    park=[];TWN=box(-650,-1000,2100,1350);GR[1]=VL.intersection(TWN) if y>1895 else Polygon();VL=VL.difference(TWN);GR[5]=VL=VL.intersection(BX)
    if y>=1902:park.append(Polygon([(-560,1010),(-560,1290),(-250,1290),(-180,1110),(-210,960)]))
    if y>=1929:park.append(Polygon([(1395,-130),(1560,-170),(1530,-290),(1380,-250)]))
    GR[3]=unary_union(park).difference(UB) if park else Polygon();
    if y<1895:GR[1]=Polygon(CIT).buffer(-12);GR[0]=GR[0].difference(Polygon(CIT))
    for t in range(9):wmesh(big_,polysof(GR[t]))
    wmesh(big_,[])
    open(D+'/dat.bin','wb').write(gzip.compress(bytes(big_.b),9))
    # ---- nhà
    WT=((f['w']|f['riv'])>0).astype(np.uint8);RB=[l.buffer(wd/2-.4) for c,wd,l in it];RT=STRtree(RB);H=[];tr=lambda a,b:a+(b-a)*random.random()
    def hgt(a,core):
        if y<1895:return tr(3.2,4.6)+(1.6 if random.random()<.12 else 0)
        q=random.random();b={1902:.6,1911:1,1920:1.5,1922:1.7,1925:2,1929:2.6,1936:3,1942:4,1952:4.3,1962:4.7,1965:4.8,1967:5,1968:5,1972:5,1974:5.3,1975:5.3,1984:6.5}.get(y,0)
        return (tr(3.6,5) if q<.62-.09*b else tr(6.4,8.2) if q<.93-.03*b else tr(9.5,11.5))
    d60=dens(red,40)
    free=np.ones((Hd,Wd),np.uint8);free[WT>0]=0;rr=ras([a for a in RB]);free[rr>0]=0
    BLK=unary_union([Point(LMM[i]['c']).buffer(q) for i,q in LMX[1890 if y in(1890,1891) else 1885 if y<1895 else 1911]])
    def add(g,h,k=0):
        if g.is_empty or BLK.intersects(g):return False
        if g.is_empty or g.geom_type!='Polygon' or g.area<12:return False
        x0,y0,x1,y1=g.bounds
        if not(BB[0]<x0 and x1<BB[2] and BB[1]<y0 and y1<BB[3]):return False
        H.append((g,h,0,k));return True
    if y<1895:zone=town
    else:
        t=.5 if y<1968 else .62;zone=((dens(red,28)>t)).astype(np.uint8);zone=cv2.morphologyEx(zone,cv2.MORPH_CLOSE,K(9))
    near=cv2.dilate(red|(f['dark'] if y<1895 else 0),K(5 if y>1895 else 9))
    keep=(at(zone,LC[:,0],LC[:,1])>0)&(at(near,LC[:,0],LC[:,1])>0)&(at(free,LC[:,0],LC[:,1])>0);us=[lots[i] for i in np.flatnonzero(keep)]
    cov=ras([g.buffer(1.5) for g in us]) if us else np.zeros((Hd,Wd),np.uint8)
    for g in us:
        for j in RT.query(g,predicate='intersects'):
            g=g.difference(RB[j])
            if g.is_empty:break
        for p in polysof(g):add(p,hgt(p.area,1))
    n1=len(H)
    # nhà đỏ rời, lấy đúng hình trên bản đồ
    src=red if y>1895 else ((f['dark']|red)&(1-ras([Polygon(CIT).buffer(20).difference(Polygon(CIT).buffer(-16))])))
    iso=(src&(1-cov)&free).astype(np.uint8);iso=cv2.morphologyEx(iso,cv2.MORPH_CLOSE,K(3)) if y<1968 else iso;iso=cv2.morphologyEx(iso,cv2.MORPH_OPEN,K(3) if y>1895 else np.ones((2,2),np.uint8));iso&=free
    if y<1895:iso&=1-ras([box(-9e3,2100,9e3,9e3),box(1900 if y not in(1890,1891) else 2300,-9e3,9e3,9e3)])
    n,l,st,_=cv2.connectedComponentsWithStats(iso,connectivity=4)
    for i in range(1,n):
        x,yy,ww,hh,a=st[i];A=a*G*G
        if A<(32 if y<1968 else 60) or A>9000:continue
        sub=(l[yy:yy+hh,x:x+ww]==i).astype(np.uint8);c,_=cv2.findContours(sub,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=len)
        if len(c)<4:continue
        (cx,cy),(rw,rh),an=cv2.minAreaRect(c);RA=(rw+1)*(rh+1)
        if min(rw,rh)<1.2 and y>1895:continue
        if max(rw,rh)/max(1,min(rw,rh))>9:continue
        cX=X0+(x+cx+.5)*G;cY=Y1-(yy+cy+.5)*G
        if A<900 or a/RA>.72:
            if a/RA<.42:continue
            g=rect((cX,cY),((rw+1)*G*.94,(rh+1)*G*.94),-math.radians(an))
        else:
            q=Polygon([(X0+(x+p[0][0]+.5)*G,Y1-(yy+p[0][1]+.5)*G) for p in c]).buffer(1.2,join_style=2).simplify(2.6);q=polysof(q.buffer(0));g=max(q,key=lambda t:t.area) if q else Polygon()
        h=(tr(4,5.5) if A<160 else tr(6.5,9.5) if A<1500 else tr(7,10)) if y<1968 else (tr(3.6,6) if A<200 else tr(6.5,13) if A<1500 else tr(6,9));h=tr(3.4,5) if y<1895 else h
        add(g,h,0)
    n2=len(H)
    # nhà trong làng: vị trí minh hoạ
    vil=[VL]
    if y==1885:vil=[Polygon([(-300,-420),(1900,-800),(2150,-2000),(1900,-2350),(300,-2400),(-100,-800)]).difference(unary_union([TW.buffer(10),UB.buffer(4)]))]
    den=520 if y>1895 else 1500
    for p in polysof(unary_union(vil).intersection(BX)):
        x0,y0,x1,y1=p.bounds;k=int((x1-x0)*(y1-y0)/den)
        if not k:continue
        X=rng.uniform((x0,y0),(x1,y1),(k,2));X=X[contains_xy(p.buffer(-4),X[:,0],X[:,1])];oc=set()
        for a,b in X:
            q=(int(a//13),int(b//13))
            if q in oc or at(free,a,b)==0:continue
            oc.add(q);add(rect((a,b),(tr(7,12),tr(4.5,6)),random.choice((0,0,math.pi/2))+tr(-.25,.25)),tr(2.8,3.8),0)
    T=collections.defaultdict(list)
    for h in H:c=h[0].centroid;T[(int((c.x-BB[0])//1000),int((c.y-BB[1])//1000))].append(h)
    idx=[];tot=0
    for (ix,iy),L_ in sorted(T.items()):
        b,nv,ni=wtile(L_,BB[0]+ix*1000,BB[1]+iy*1000);d=gzip.compress(b,9);open(f'{D}/n_{ix}_{iy}.bin','wb').write(d);tot+=len(d);idx.append([ix,iy,len(L_),nv,ni])
    # ---- cây
    HT=STRtree([h[0] for h in H]);cand=[]
    def scat(g,d):
        for p in polysof(g):
            x0,y0,x1,y1=p.bounds;k=int((x1-x0)*(y1-y0)/d)
            if k:X=rng.uniform((x0,y0),(x1,y1),(k,2));cand.extend(X[contains_xy(p,X[:,0],X[:,1])].tolist())
    scat(VL,80);scat(GR[3],110);scat(field,3800)
    if y>=1902:scat(GR[1],420 if y<1940 else 200)
    if y==1885:scat(vil[0],260)
    if y<1895:scat(Polygon(CIT).buffer(-20),1500)
    if y>=1902:
        for c,wd,l in it:
            if c!=3:continue
            o=wd/2+1.8
            for k in range(int(l.length//10)):
                q=l.interpolate(k*10+5);q2=l.interpolate(k*10+5.6);dx,dy=q2.x-q.x,q2.y-q.y;m=math.hypot(dx,dy) or 1
                for s in(1,-1):cand.append((q.x-dy/m*o*s,q.y+dx/m*o*s))
    C=np.array(cand);pt=shapely.points(C);okk=np.ones(len(C),bool);okk[np.unique(HT.query(pt,predicate='dwithin',distance=1.2)[0])]=False;okk&=(at(WT,C[:,0],C[:,1])==0)&(at(rr,C[:,0],C[:,1])==0)&(C[:,0]>BB[0])&(C[:,0]<BB[2])&(C[:,1]>BB[1])&(C[:,1]<BB[3]);C=C[okk]
    tw=W();g2=collections.defaultdict(list)
    for a,b in C:g2[(int((a-BB[0])//1000),int((b-BB[1])//1000))].append((a,b))
    tw.u(len(g2))
    for (ix,iy),L_ in sorted(g2.items()):
        tw.u(ix);tw.u(iy);tw.u(len(L_));x=yy=0
        for a,b in sorted(L_,key=lambda t:(t[1]//40,t[0])):a,b=round((a-BB[0]-ix*1000)*2),round((b-BB[1]-iy*1000)*2);tw.z(a-x);tw.z(b-yy);x,yy=a,b
    open(D+'/cay.bin','wb').write(gzip.compress(bytes(tw.b),9))
    gx,gy=(BB[2]-BB[0])//50,(BB[3]-BB[1])//50;xs,ys=np.meshgrid(BB[0]+25+50*np.arange(gx),BB[1]+25+50*np.arange(gy))
    tn=np.clip(at(dens(ras([TW]),60),xs,ys)*1.3,0,1);rvm=at(cv2.dilate(f['riv'],K(31)),xs,ys);dn=np.dstack([(tn*255).astype(np.uint8),(rvm*255).astype(np.uint8),np.zeros_like(rvm),np.full_like(rvm,255)]).astype(np.uint8)
    open(D+'/matdo.bin','wb').write(gzip.compress(dn.tobytes(),9))
    area={}
    for n_,pt_ in (('Hồ Hoàn Kiếm',(1290,-250)),('Hồ Tây',(-1400,2600)),('Hồ Trúc Bạch',(-250,1750)),('Hồ Bảy Mẫu',(340,-2150)),('Hồ Thiền Quang',(600,-1290))):
        for p in polysof(UB):
            if p.contains(Point(pt_)):area[n_]=round(p.area/1e4,1)
    json.dump(dict(bb=BB,g=[int(gx),int(gy)],y=y,o=idx,ho=[],s=area,**({'cit':CIT,'gate':GATE} if y<1895 else {}),T=T75 if y==1975 else [.1,0,580,0,-.1,470] if y==1972 else [float(v) for v in L[YR[y]]['T']] if L[YR[y]]['T'] else None,**({'warp':json.load(open(f'warp{y%100}.json'))} if y in(1873,1883,1891) else {}),**({'img':f'd/{y}/goc.jpg'} if y in(1952,1967,1972,1974,1975,1984) else {})),open(D+'/muc.json','w'),ensure_ascii=False,separators=(',',':'))
    print(y,'duong',len(it),round(sum(l.length for _,_,l in it)/1000),'km | nha thua',n1,'nha ban do',n2-n1,'nha lang',len(H)-n2,'| cay',len(C),'|',round(tot/1e6,2),'MB',area,'nuoc ha',round(UB.area/1e4),flush=True)
if __name__=='__main__':
    shutil.rmtree(OUT,ignore_errors=True)
    for y in ([int(a) for a in sys.argv[1:]] or YR):build(y)
