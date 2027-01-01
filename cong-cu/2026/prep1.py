# nhà: lọc, bỏ trùng, kiểm tra
from load import *; import pickle,collections,numpy as np
from shapely.geometry import Polygon,LineString,Point,MultiPolygon,box
from shapely.ops import unary_union,polygonize,linemerge
from shapely import STRtree,make_valid
BB=(-6700,-6600,6700,7700)
w=json.load(open('water.json'))
# ---- nước
polys=[];names=[];rel=collections.defaultdict(lambda:{'o':[],'i':[],'n':''})
for k,n,i,s in w:
    p=dec(s)
    if k=='A':
        if len(p)>3: g=Polygon(p).buffer(0); polys.append(g); names.append(n)
    elif k in 'oi': rel[i][k].append(LineString(p) if len(p)>1 else None); rel[i]['n']=n
for i,r in rel.items():
    def mk(ls):
        ls=[l for l in ls if l is not None]
        return [Polygon(q.exterior) for q in polygonize(unary_union(ls))] if ls else []
    o=unary_union(mk(r['o']));inn=unary_union(mk(r['i']));g=o.difference(inn) if not o.is_empty else o
    print('rel',i,r['n'],len(r['o']),len(r['i']),round(o.area/1e4,1),'ha, dao',round(inn.area/1e4,1))
    if not g.is_empty: polys.append(g);names.append(r['n'])
pickle.dump((polys,names),open('wpoly.pkl','wb'))
for n in ('Hồ Hoàn Kiếm','Hồ Gươm','Hồ Tây','Hồ Trúc Bạch','Hồ Bảy Mẫu','Hồ Thiền Quang','Hồ Linh Đàm','Hồ Đống Đa','Hồ Yên Sở','Hồ Văn Chương'):
    print(n,[round(g.area/1e4,2) for g,m in zip(polys,names) if m==n])
U=unary_union(polys).buffer(0); print('tong nuoc km2',U.intersection(box(*BB)).area/1e6)
pickle.dump(U,open('water_u.pkl','wb'))
big=[(round(g.area/1e4,1),n,tuple(round(c) for c in g.representative_point().coords[0])) for g,n in zip(polys,names) if g.area>6e4];print(sorted(big,reverse=True)[:60])
# ---- nhà
B=[];cnt=collections.Counter()
for a in range(1,5):
  for b in range(1,4):
    for f in json.load(open(f'/home/claude/hungv76/hanoi-lod1-buildings/data/geojson/chunk_{a}_{b}.geojson'))['features']:
        p=f['properties'];G=f['geometry'];cs=[G['coordinates']] if G['type']=='Polygon' else G['coordinates']
        for c in cs:
            r=[[xy(*q[:2]) for q in ring] for ring in c]; x,y=r[0][0]
            if not(BB[0]<x<BB[2] and BB[1]<y<BB[3]): continue
            B.append((r,p['height'] or 6,p['min_height'] or 0,p['building'],p['name'],p['osmid'])); cnt[p['building']]+=1
print(len(B),cnt.most_common(45)); print('co osmid',sum(1 for b in B if b[5] and str(b[5])!='None'), [b[5] for b in B[::90000]])
pickle.dump(B,open('b0.pkl','wb'))
