import json,pickle,math,heapq,collections,numpy as np
from shapely.geometry import LineString,Point,Polygon
from load import xy
brs,rl=pickle.load(open('brs_all.pkl','rb'));key=lambda p:(round(p[0]*2),round(p[1]*2))
TOL=9
def graph(segs):
    g=collections.defaultdict(dict);pos={}
    for p,h in segs:
        for i in range(len(p)):pos.setdefault(key(p[i]),(p[i][0],p[i][1],h[i] if h else 0))
        for i in range(len(p)-1):
            a,b=key(p[i]),key(p[i+1]);d=math.dist(p[i],p[i+1])
            if a!=b:g[a][b]=g[b][a]=d
    # nối các đầu mút gần nhau
    K=list(pos);A=np.array([[*pos[k][:2]] for k in K])
    for i,k in enumerate(K):
        if len(g[k])==1:
            d=np.hypot(*(A-A[i]).T)
            for j in np.flatnonzero((d<TOL)&(d>0)):
                if K[j] not in g[k]:g[k][K[j]]=g[K[j]][k]=float(d[j])*1.5
    return g,pos
def path(g,pos,A,B,ok=None):
    n=lambda q:min(ok or pos,key=lambda k:math.dist(pos[k][:2],q));a,b=n(A),n(B);D={a:0};P={};Q=[(0,a)]
    while Q:
        d,k=heapq.heappop(Q)
        if k==b:break
        if d>D[k]:continue
        for j,l in g[k].items():
            if d+l<D.get(j,1e18):D[j]=d+l;P[j]=k;heapq.heappush(Q,(d+l,j))
    if b not in D:return None
    o=[b]
    while o[-1]!=a:o.append(P[o[-1]])
    return [[round(v,1) for v in pos[k]] for k in o[::-1]]
def thin(p,t=.6):
    l=LineString([q[:2] for q in p]);s=list(l.simplify(t).coords);S={(round(a,1),round(b,1)) for a,b in s};return [q for i,q in enumerate(p) if (q[0],q[1]) in S or i%4==0 and q[2]>.3]
TOL=30
R=[(p,None) for c,w,p in rl if c==7]+[(p,h) for c,w,n,p,h in brs if c==7];g,pos=graph(R);tau=path(g,pos,(110,-2300),(4300,2300));C=set();st=[min(pos,key=lambda k:math.dist(pos[k][:2],(110,-2300)))]
while st:
    k=st.pop()
    if k not in C:C.add(k);st+=list(g[k])
X=np.array([pos[k][:2] for k in C]);print('thanh phan',len(C),len(pos),X.min(0),X.max(0));print('tau',tau and (len(tau),round(LineString([q[:2] for q in tau]).length)),tau[:1],tau[-1:])
TOL=25
M=[(p,None) for c,w,p in rl if c==8]+[(p,h) for c,w,n,p,h in brs if c==8];g,pos=graph(M);met=[]
seen=set()
for s in list(pos):
    if s in seen:continue
    st=[s];C=[]
    while st:
        k=st.pop()
        if k in seen:continue
        seen.add(k);C.append(k);st+=list(g[k])
    L=sum(sum(g[k].values()) for k in C)/2
    if L>2500:
        X=np.array([pos[k][:2] for k in C]);d=X@np.array([.7,.7]);a=C[int(d.argmin())];b=C[int(d.argmax())];p=path(g,pos,pos[a][:2],pos[b][:2]);l=LineString([q[:2] for q in p]).length;print('metro',round(L),round(l),p[0],p[-1]);met.append(p)
# tàu điện
TOL=6
gs=lambda s:''.join(c if ord(c)<256 else '?' for c in s);RO=[]
for fc,nm,br,tn,ly,ow,co in json.load(open('roads.json')):
    if tn=='T' or fc.split('_')[0] not in('primary','trunk','secondary','tertiary','residential','pedestrian','unclassified'):continue
    for q in co:RO.append(([xy(*a[:2]) for a in q],None))
g,pos=graph(RO);tram=[]
big=set();seen=set()
for s0 in pos:
    if s0 in seen:continue
    st=[s0];C=set()
    while st:
        k=st.pop()
        if k in C:continue
        C.add(k);st+=list(g[k])
    seen|=C
    if len(C)>len(big):big=C
print('mang duong',len(big),len(pos))
HG=(1330,215)
for n,via in (('Bạch Mai',[HG,(1420,-440),(1130,-1700),(1010,-3050)]),('Hà Đông',[HG,(600,-50),(280,-330),(-560,-900),(-1800,-2300),(-3200,-3900)]),('Yên Phụ',[HG,(1130,600),(880,1130),(620,1560),(150,1990)]),('Cầu Giấy',[HG,(560,-120),(150,-20),(-600,90),(-2600,170),(-3900,260)]),('Thụy Khuê',[HG,(930,900),(560,1230),(-560,1330),(-1500,1400)])):
    p=[]
    for a,b in zip(via,via[1:]):
        q=path(g,pos,a,b,big)
        if q is None:print('dut',n,a,b);continue
        p+=q if not p else q[1:]
    l=LineString([q[:2] for q in p]);print(n,round(l.length),round(sum(math.dist(a,b) for a,b in zip(via,via[1:]))));tram.append([[round(a,1),round(b,1)] for a,b in l.simplify(.7).coords])
import mask as mk
bank=mk.a85([(540,110),(560,170),(580,230),(590,300),(602,380),(613,432)]);bank=[]
# mép nước phía phố năm 1885: vạch theo bản đồ, từ nhánh sát phố phía bắc xuống
bank=mk.a85([(452,276),(470,300),(530,352),(575,402),(600,452),(626,500),(660,580),(690,640),(720,700),(745,762),(770,822),(800,880),(850,950),(900,1002),(962,1052),(995,1090)])
lb=[dict(c=c,w=w,P=[[round(a,1),round(b,1)] for a,b in p],h=[round(v,1) for v in h]) for c,w,n,p,h in pickle.load(open('bridges.pkl','rb')) if 'Long Bi' in n]
b0=pickle.load(open('b0.pkl','rb'));F=[]
for r,h,_,t,n,i in b0:
    if n and any(s.lower() in n.lower() for s in('Bắc Môn','Cửa Bắc','Phủ Chủ tịch','Hòa Phong','Hoà Phong','Đồng Xuân','Bạch Mã','Lotte Center','Kim Liên','Bưu điện Hà Nội')):F.append((n,t,round(h),[round(v) for v in Polygon(r[0]).centroid.coords[0]],round(Polygon(r[0]).area)))
print(F[:40])
json.dump(dict(lb=lb,bo=[[round(a),round(b)] for a,b in bank],tau=thin(tau),metro=[thin(m) for m in met],tram=tram),open('chung.json','w'),separators=(',',':'));import os;print(os.path.getsize('chung.json'))
