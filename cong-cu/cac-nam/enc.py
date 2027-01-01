import math,gzip,numpy as np,mapbox_earcut as ec
from shapely.geometry import Polygon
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

def wtile(L,ox,oy):
    """L: [(polygon,cao,day,loai)] -> bytes, dinh, chi so"""
    L=sorted(L,key=lambda b:-(b[0].area**.5)*b[1]);w=W();w.u(len(L));nv=ni=0
    for g,h,mh,k in L:
        rs=[list(r.coords)[:-1] for r in [g.exterior,*g.interiors]];fix=[]
        for q,r in enumerate(rs):
            A=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]));fix.append(r if (A>0)==(q==0) else r[::-1])
        v=np.vstack([np.array(r) for r in fix]);e=np.cumsum([len(r) for r in fix]).astype(np.uint32);I=ec.triangulate_float64(v,e)
        w.u(k|(8 if mh else 0)|(len(fix)-1)<<4);w.u(round(h*5))
        if mh:w.u(round(mh*5))
        x,y=ox*4,oy*4
        for r in fix:
            w.u(len(r))
            for a,b in r:a,b=round(a*4),round(b*4);w.z(a-x);w.z(b-y);x,y=a,b
        w.u(len(I)//3)
        for q in I:w.b.append(q) if q<255 else (w.b.append(255),w.u(q))
        nv+=len(v);ni+=len(I)
    return bytes(w.b),nv,ni
