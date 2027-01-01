from load import *; import pickle,gzip,struct,os,collections,heapq,random,shutil,sys
import numpy as np, mapbox_earcut as ec
from shapely.geometry import Polygon,LineString,Point,MultiPolygon,box,MultiLineString
from shapely.ops import unary_union,polygonize,linemerge
from shapely import STRtree,make_valid,contains_xy,prepare
import shapely
BB=(-6700,-6600,6700,7700);BX=box(*BB);OUT='out';shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT)
U=pickle.load(open('water_u.pkl','rb'));WP,WN=pickle.load(open('wpoly.pkl','rb'));UB=U.intersection(BX.buffer(50))
random.seed(26)
class W:
    def __init__(s):s.b=bytearray()
    def u(s,v):
        v=int(v)
        while v>127:s.b.append(v&127|128);v>>=7
        s.b.append(v)
    def z(s,v):v=int(v);s.u(v<<1 if v>=0 else (-v<<1)-1)
def polysof(g):
    if g.is_empty:return []
    return [p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon' and p.area>0]
def tri(p):
    rs=[np.array(r.coords)[:-1] for r in [p.exterior,*p.interiors]];v=np.vstack(rs);e=np.cumsum([len(r) for r in rs]).astype(np.uint32);return v,ec.triangulate_float64(v,e)
def wmesh(w,meshes):   # gộp nhiều đa giác thành một lưới
    V=[];I=[];n=0
    for p in meshes:
        v,i=tri(p);V.append(v);I.append(i+n);n+=len(v)
    V=np.vstack(V) if V else np.zeros((0,2));I=np.concatenate(I) if I else []
    w.u(len(V));x=y=0
    for a,b in np.round(V*4).astype(int):w.z(a-x);w.z(b-y);x,y=a,b
    w.u(len(I));q=0
    for i in I:w.z(int(i)-q);q=int(i)
    return n,len(I)
base=W()
# ---------- đường
roads=json.load(open('roads.json'))
WID={'motorway':13,'motorway_link':6.5,'trunk':12,'trunk_link':6.5,'primary':11,'primary_link':6,'secondary':9.5,'secondary_link':6,'tertiary':8,'tertiary_link':5.5,'residential':5.5,'unclassified':5.5,'living_street':5,'pedestrian':6,'service':3.2,'busway':4,'track':2.6,'footway':1.8,'path':1.3,'steps':1.8,'cycleway':2,'bridleway':1.5}
CL={'motorway':5,'motorway_link':5,'trunk':5,'trunk_link':5,'primary':5,'primary_link':5,'secondary':4,'secondary_link':4,'tertiary':3,'tertiary_link':3,'residential':2,'unclassified':2,'living_street':2,'pedestrian':6,'service':1,'busway':4}
S=[];key=lambda p:(round(p[0]*5),round(p[1]*5))
for fc,nm,br,tn,ly,ow,co in roads:
    fc=fc.split('_grade')[0]
    if tn=='T':continue
    w=WID.get(fc,2); 
    if fc in('motorway','trunk','primary','secondary') and ow=='B':w*=1.45
    for c in co:
        p=[xy(*q[:2]) for q in c]
        if not any(BB[0]<a<BB[2] and BB[1]<b<BB[3] for a,b in p):continue
        S.append([CL.get(fc,0),w,br=='T',ly,nm,p,fc])
# đường sắt, metro
for k,n,i,s in json.load(open('green.json')):
    if k[0]=='R' and not k.endswith('|t'):S.append([7 if 'rail' in k.split('|')[0][1:5] else 8,4.2 if 'Rrail' in k else 5,k.endswith('|b'),1,n,[tuple(map(float,q)) for q in dec(s)],k])
# độ cao cầu
ground=set()
for s in S:
    if not s[2]:
        for p in s[5]:ground.add(key(p))
adj=collections.defaultdict(list);tgt={}
def dens(p,st=18):
    o=[p[0]]
    for a,b in zip(p,p[1:]):
        L=math.dist(a,b);n=max(1,math.ceil(L/st))
        for i in range(1,n+1):o.append((a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))
    return o
for s in S:
    if s[2]:
        L=LineString(s[5]).length;over=LineString(s[5]).intersection(UB).length;ped=s[0]==0 or s[6] in('steps',)
        t=5.5 if ped else 9 if (s[3] or 1)<2 else 14
        if over>250:t=17 if 'Nhật' in s[4] or 'Nh?t' in s[4] else 14
        elif L<35 and not ped:t=1.2
        if over>3 and L<60:t=1.5
        if s[0]==8:t=11
        s[5]=dens(s[5]);s.append(t)
        for a,b in zip(s[5],s[5][1:]):adj[key(a)].append((key(b),math.dist(a,b)));adj[key(b)].append((key(a),math.dist(a,b)))
        for p in s[5]:tgt[key(p)]=min(tgt.get(key(p),99),t) if t<3 else max(tgt.get(key(p),0),t)
ends=[k for k in adj if k in ground];D={k:0. for k in ends};Q=[(0.,k) for k in ends];heapq.heapify(Q)
while Q:
    d,k=heapq.heappop(Q)
    if d>D[k]:continue
    for j,l in adj[k]:
        if d+l<D.get(j,1e9):D[j]=d+l;heapq.heappush(Q,(d+l,j))
def hof(k,t,ped):
    d=D.get(k,1e9);r=d*(.3 if ped else .055 if t>3 else .2);x=min(1,r/t);return t*(x*x*(3-2*x))
# làm trơn chênh lệch mục tiêu giữa các đoạn cầu nối nhau
for _ in range(25):
    for k in adj:
        m=min(tgt[j]+l*.06 for j,l in adj[k]);tgt[k]=min(tgt[k],m)
flat=collections.defaultdict(list);brs=[]
for s in S:
    if s[2]:brs.append((9 if 'Thê Húc' in s[4] else s[0],s[1],s[4],s[5],[hof(key(p),max(.6,tgt[key(p)]),s[0]==0) for p in s[5]]))
    else:flat[(s[0],s[1])].append(LineString(s[5]))
base_r=W();items=[]
for (c,w),ls in flat.items():
    m=linemerge(MultiLineString(ls)) if len(ls)>1 else ls[0]
    for l in (m.geoms if hasattr(m,'geoms') else [m]):
        l=l.simplify(.35);items.append((c,w,list(l.coords)))
items.sort(key=lambda t:(t[0],t[2][0][0]//2000,t[2][0][1]))
base_r.u(len(items))
for c,w,p in items:
    base_r.u(c);base_r.u(round(w*10));base_r.u(len(p));x=y=0
    for a,b in p:a,b=round(a*4),round(b*4);base_r.z(a-x);base_r.z(b-y);x,y=a,b
base_r.u(len(brs))
for c,w,n,p,h in brs:
    base_r.u(c);base_r.u(round(w*10));base_r.u(len(p));x=y=0
    for (a,b),z in zip(p,h):a,b=round(a*4),round(b*4);base_r.z(a-x);base_r.z(b-y);base_r.u(round(z*10));x,y=a,b
print('duong',len(items),sum(len(i[2]) for i in items),'cau',len(brs),sum(len(b[3]) for b in brs),len(base_r.b))
# ---------- nước và đất
big=W()
parts=[]
for x in range(BB[0],BB[2],1340):
    for y in range(BB[1],BB[3],1430):parts+=polysof(box(x,y,x+1340,y+1430).difference(UB))
print('dat',wmesh(big,parts))
rings=[]
for p in polysof(UB):
    for r in [p.exterior,*p.interiors]:rings.append((1 if p.area<7e6 and p.area>1500 else 0,list(r.coords)))
big.u(len(rings))
for k,r in rings:
    big.u(k);big.u(len(r));x=y=0
    for a,b in r:a,b=round(a*4),round(b*4);big.z(a-x);big.z(b-y);x,y=a,b
# ---------- cây xanh
T={'u:farmland':0,'u:allotments':0,'u:orchard':0,'u:plant_nursery':0,'n:grassland':1,'u:grass':1,'u:meadow':1,'u:recreation_ground':1,'u:village_green':1,'l:golf_course':1,'n:wetland':1,'n:scrub':2,'l:park':3,'l:garden':3,'u:cemetery':4,'n:wood':5,'u:forest':5,'u:flowerbed':6,'l:pitch':7,'l:stadium':7,'n:beach':8,'n:shoal':8,'n:sand':8}
gp=collections.defaultdict(list);rel=collections.defaultdict(lambda:[[],[]])
for k,n,i,s in json.load(open('green.json')):
    if k[0] in 'RB':continue
    p=dec(s)
    if k.startswith(('outer','inner')):
        if len(p)>1:rel[(k[6:],i)][k[0]=='i'].append(LineString(p))
    elif k in T and len(p)>3:gp[T[k]].append(Polygon(p).buffer(0))
for (k,i),(o,n) in rel.items():
    if k in T:
        f=lambda L:unary_union([Polygon(q.exterior) for q in polygonize(unary_union(L))]) if L else Polygon();gp[T[k]].append(f(o).difference(f(n)))
GU={}
for t in range(9):
    g=unary_union([q for q in gp[t] if not q.is_empty]).intersection(BX).difference(UB) if gp[t] else Polygon();GU[t]=g;print('xanh',t,wmesh(big,polysof(g)),round(g.area/1e6,2))
FR=U.difference(BX).intersection(box(-22000,-22000,22000,22000));FR=unary_union([p for p in polysof(FR) if p.area>2e5]).simplify(4);print('song xa',wmesh(big,polysof(FR)))
# ---------- nhà
B0=pickle.load(open('b0.pkl','rb'));B=pickle.load(open('b1.pkl','rb'))
TG=[(Polygon(b[0][0]).buffer(0),b[3],b[4],str(b[5])) for b in B0 if not str(b[5]).startswith('gba') and (b[4] or b[3] not in('yes',None))];TT=STRtree([t[0] for t in TG])
rb=[LineString(p).buffer(w/2) for c,w,p in items if c in(3,4,5)];RT=STRtree(rb);prepare(UB)
SKIP={'178995269','28912942','37933050','37625751','184959290','702185155','695966191'};lm={}
OV={'460299361':70,'695966191':39}
tiles=collections.defaultdict(list);geos=[];drop=collections.Counter()
for r,h,mh,t,n,i in B:
    i=str(i)
    try:g=Polygon(r[0],[q for q in r[1:] if len(q)>3 and Polygon(q).area>40])
    except Exception:drop['loi']+=1;continue
    if not g.is_valid:g=g.buffer(0);g=max(polysof(g),key=lambda q:q.area,default=None)
    if g is None or g.area<9:drop['nho']+=1;continue
    c=g.centroid
    for j in TT.query(c,predicate='within'):
        q=TG[j]
        if q[3] in SKIP:i=q[3];break
        if .4<g.area/q[0].area<2.5:t=q[1];n=q[2] or n;h=max(h,OV.get(q[3],0));break
    if i in SKIP:continue
    if contains_xy(UB,c.x,c.y) and (i.startswith('ml') or g.area<300):drop['nuoc']+=1;continue
    if i.startswith('ml'):
        bad=False
        for j in RT.query(g,predicate='intersects'):
            if g.intersection(rb[j]).area>.5*g.area:bad=True;break
        if bad:drop['duong']+=1;continue
    if h<25 and g.area>12000 and t is None:pass
    h=max(3,min(345,h))
    if t=='construction':h=min(h,40)
    g=g.simplify(.45)
    kind={'apartments':1,'dormitory':1,'office':2,'commercial':2,'hotel':2,'retail':2,'government':2,'school':3,'kindergarten':3,'university':3,'college':3,'hospital':3,'warehouse':4,'industrial':4,'roof':5,'carport':5,'greenhouse':5,'temple':6,'pagoda':6,'religious':6}.get(t,0)
    if n and any(s in n.lower() for s in('chùa','đình ','đền ','miếu','đoan môn','hậu lâu','bắc môn','điện kính','đại thành','bái đường')) and h<16:kind=6
    geos.append(g);tiles[(int((c.x-BB[0])//1000),int((c.y-BB[1])//1000))].append((g,h,mh if mh<h-2 else 0,kind))
lm={q[3]:q[0] for q in TG if q[3] in SKIP};assert len(lm)==7;print('nha',len(geos),drop)
idx=[];tot=0
for (ix,iy),L in sorted(tiles.items()):
    L.sort(key=lambda b:-(b[0].area**.5)*b[1]);w=W();w.u(len(L));ox=(BB[0]+ix*1000)*4;oy=(BB[1]+iy*1000)*4;nv=ni=0
    for g,h,mh,k in L:
        rs=[list(r.coords)[:-1] for r in [Polygon(g.exterior).normalize().exterior if False else g.exterior,*g.interiors]]
        # chiều thuận: vòng ngoài ngược kim đồng hồ, vòng trong thuận
        fix=[]
        for q,r in enumerate(rs):
            A=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]));fix.append(r if (A>0)==(q==0) else r[::-1])
        v=np.vstack([np.array(r) for r in fix]);e=np.cumsum([len(r) for r in fix]).astype(np.uint32);I=ec.triangulate_float64(v,e)
        w.u(k|(8 if mh else 0)|(len(fix)-1)<<4);w.u(round(h*5));
        if mh:w.u(round(mh*5))
        x,y=ox,oy
        for r in fix:
            w.u(len(r))
            for a,b in r:a,b=round(a*4),round(b*4);w.z(a-x);w.z(b-y);x,y=a,b
        w.u(len(I)//3)
        for q in I:w.b.append(q) if q<255 else (w.b.append(255),w.u(q))
        nv+=len(v);ni+=len(I)
    d=gzip.compress(bytes(w.b),9);open(f'{OUT}/n_{ix}_{iy}.bin','wb').write(d);tot+=len(d);idx.append([ix,iy,len(L),nv,ni])
print('o',len(idx),'MB',tot/1e6,'dinh',sum(i[3] for i in idx),'tam giac mai',sum(i[4] for i in idx)//3)
# ---------- mật độ nhà, lưới 50 m
GX,GY=268,286;dn=np.zeros((GY,GX))
for g in geos:
    c=g.centroid;a=int((c.x-BB[0])/50);b=int((c.y-BB[1])/50)
    if 0<=a<GX and 0<=b<GY:dn[b,a]+=g.area/2500
for _ in range(2):
    p=np.pad(dn,1,mode='edge');dn=sum(p[1+i:GY+1+i,1+j:GX+1+j] for i in(-1,0,1) for j in(-1,0,1))/9
dn=(np.clip(dn*3.2,0,1)*255).astype(np.uint8)
RV=unary_union([p for p,n in zip(WP,WN) if p.area>7e6 and p.intersects(BX) or n in('Sông Hồng','Sông Đuống')]).buffer(40)
gx,gy=np.meshgrid(BB[0]+25+50*np.arange(GX),BB[1]+25+50*np.arange(GY));rv=(contains_xy(RV,gx,gy)*255).astype(np.uint8)
ur=(contains_xy(GU[0].union(GU[1]).buffer(60),gx,gy)*255).astype(np.uint8)
dn=np.dstack([dn,rv,ur,np.full_like(dn,255)])
# ---------- cây
HT=STRtree(geos);R2=[LineString(p).buffer(w/2+.3) for c,w,p in items if c in(1,2,3,4,5,7)];R2T=STRtree(R2);cand=[]
for c,w,p in items:
    if c in(2,3,4,5):
        l=LineString(p);st={2:15,3:10,4:9,5:9}[c];n=int(l.length//st)
        for k in range(n):
            q=l.interpolate((k+.5)*st);q2=l.interpolate((k+.5)*st+.5);dx,dy=q2.x-q.x,q2.y-q.y;m=math.hypot(dx,dy) or 1
            for s in(1,-1):
                if c==2 and random.random()<.45:continue
                o=s*(w/2+1.5+random.random()*.6);cand.append((q.x-dy/m*o,q.y+dx/m*o,1))
for t,d in ((3,110),(5,55),(2,160),(1,900),(4,420),(0,2200)):
    for p in polysof(GU[t]):
        x0,y0,x1,y1=p.bounds;n=int((x1-x0)*(y1-y0)/d);X=np.random.default_rng(26).uniform((x0,y0),(x1,y1),(n,2)) if n else []
        if n:
            M=contains_xy(p,X[:,0],X[:,1]);cand+=[(a,b,0) for a,b in X[M]]
C=np.array(cand);print('cay du kien',len(C));pts=shapely.points(C[:,:2])
ok=np.ones(len(C),bool);ok[np.unique(HT.query(pts,predicate='dwithin',distance=1.1)[0])]=False;ok[np.unique(R2T.query(pts,predicate='intersects')[0])]=False;ok&=~contains_xy(UB,C[:,0],C[:,1]);ok&=(C[:,0]>BB[0])&(C[:,0]<BB[2])&(C[:,1]>BB[1])&(C[:,1]<BB[3])
C=C[ok];print('cay',len(C));o=np.lexsort((C[:,0],C[:,1]//60,C[:,1]//1000,C[:,0]//1000));C=C[o]
tw=W();g2=collections.OrderedDict()
for a,b,k in C:g2.setdefault((int((a-BB[0])//1000),int((b-BB[1])//1000)),[]).append((a,b,k))
tw.u(len(g2))
for (ix,iy),L in g2.items():
    tw.u(ix);tw.u(iy);tw.u(len(L));x,y=0,0;random.shuffle(L);
    L=sorted(L,key=lambda t:(t[1]//40,t[0]))
    for a,b,k in L:a,b=round((a-BB[0]-ix*1000)*2),round((b-BB[1]-iy*1000)*2);tw.z(a-x);tw.z(b-y);x,y=a,b
for n,d in(('dat',bytes(big.b)),('duong',bytes(base_r.b)),('cay',bytes(tw.b)),('matdo',dn.tobytes())):
    d=gzip.compress(d,9);open(f'{OUT}/{n}.bin','wb').write(d);print(n,len(d)//1024,'KB')
L={}
for i,g in lm.items():
    r=g.minimum_rotated_rectangle;c=list(r.exterior.coords);a,b=max(zip(c,c[1:]),key=lambda s:math.dist(*s));L[i]=dict(c=[round(v,1) for v in g.centroid.coords[0]],a=round(math.atan2(b[1]-a[1],b[0]-a[0]),4),s=[round(math.dist(c[0],c[1]),1),round(math.dist(c[1],c[2]),1)])
lk=[]
for p,n in zip(WP,WN):
    if n and p.area>9000 and not n.startswith(('Sông','Kênh','Mương')):
        q=p.representative_point() if not p.contains(p.centroid) else p.centroid
        if BX.contains(q):lk.append([n,round(q.x),round(q.y),round(p.area/1e4,1)])
json.dump(dict(bb=BB,o=idx,lm=L,ho=sorted(lk,key=lambda t:-t[3])),open(OUT+'/muc.json','w'),ensure_ascii=False,separators=(',',':'));print(json.dumps(L));print(len(lk),sorted(lk,key=lambda t:-t[3])[:70])
pickle.dump([(c,w,n,p,h) for c,w,n,p,h in brs if LineString(p).length>200],open('bridges.pkl','wb'))
print([(n,c,round(LineString(p).length),round(max(h),1),[round(v) for v in p[0]],[round(v) for v in p[-1]]) for c,w,n,p,h in brs if LineString(p).intersection(UB).length>150])
