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
