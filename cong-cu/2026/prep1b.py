from load import *; import glob,pickle,collections,numpy as np,pyarrow.parquet as pq,shapely
from shapely.geometry import Polygon,box
BB=(-6700,-6600,6700,7700)
old=pickle.load(open('b0.pkl','rb'));info={str(b[5]):(b[3],b[4]) for b in old if not str(b[5]).startswith('gba')}
out=[];c=collections.Counter();hs=collections.Counter()
for f in sorted(glob.glob('/home/claude/probe/hanoi-traffic-model/buildings/by_area/ha_noi_*.parquet')):
    t=pq.read_table(f);lo=t['lon_e6'].to_numpy();la=t['lat_e6'].to_numpy();x=(lo/1e6-LO0)*KX;y=(la/1e6-LA0)*KY;m=(x>BB[0])&(x<BB[2])&(y>BB[1])&(y<BB[3]);t=t.filter(m)
    for r in t.to_pylist():
        X,Y=xy(r['lon_e6']/1e6,r['lat_e6']/1e6);holes=[]
        if r['ring'] is None:
            L,W,a=r['length_dm']/20,r['width_dm']/20,math.radians(r['angle_cdeg']/100);ux,uy=math.sin(a),math.cos(a);vx,vy=-uy,ux;ring=[(X+p*L*ux+q*W*vx,Y+p*L*uy+q*W*vy) for p,q in((-1,-1),(1,-1),(1,1),(-1,1),(-1,-1))]
        else:
            d=np.frombuffer(r['ring'],'<i2').reshape(-1,2).astype(np.int64);k=np.vstack([[0,0],np.cumsum(d,axis=0)])+[r['lon_e6'],r['lat_e6']];v=[xy(a/1e6,b/1e6) for a,b in k]
            p=Polygon(v)
            if len(np.unique(k,axis=0))<len(k)-0 and not p.is_valid:
                g=[q for q in shapely.get_parts(shapely.make_valid(p)) if q.geom_type=='Polygon'];p=max(g,key=lambda q:q.area) if g else p
            ring=list(p.exterior.coords);holes=[list(q.coords) for q in p.interiors]
        i=('' if r['src']=='osm' else 'ml')+str(r['id']);ty,n=info.get(i,(None,None));out.append(([ring,*holes],r['height_dm']/10,0,ty,n,i));c[r['src']]+=1;hs[r['height_src']]+=1
print(len(out),c,hs);pickle.dump(out,open('b1.pkl','wb'))
def A(B,b):
    S=[q for q in B if b[0]<q[0][0][0][0]<b[2] and b[1]<q[0][0][0][1]<b[3]];return len(S),round(sum(Polygon(q[0][0]).area for q in S)/((b[2]-b[0])*(b[3]-b[1])),3),np.percentile([q[1] for q in S],[10,50,90]).round(1)
for n,b in(('Pho co',(900,250,1500,900)),('Kim Nguu',(1700,-3000,2400,-2200)),('Dong Da',(-1500,-2500,-500,-1500)),('Gia Lam',(3500,1000,5500,2500)),('Tay Ho',(-1500,3500,0,5000))):print(n,'cu',A(old,b),'moi',A(out,b))
for b in out:
    if b[1]>150:print(round(b[1]),b[4],b[5],[round(v) for v in b[0][0][0]],end=' | ')
