import numpy as np,cv2,pickle,json
from mask import *
from load import xy
M=pickle.load(open('masks.pkl','rb'))
def warp(src,A,bv=0):
    Q=np.array([[A[0,0]*G,-A[0,1]*G,A[0,0]*(X0+G/2)+A[0,1]*(Y1-G/2)+A[0,2]],[A[1,0]*G,-A[1,1]*G,A[1,0]*(X0+G/2)+A[1,1]*(Y1-G/2)+A[1,2]]])
    return cv2.warpAffine(src,Q,(Wd,Hd),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderValue=bv)
def simi(w1,p1,w2,p2):
    z=(complex(p2[0]-p1[0],-(p2[1]-p1[1])))/complex(w2[0]-w1[0],w2[1]-w1[1]);a,b=z.real,z.imag # px_up = z*w
    A=np.array([[a,-b,0],[-b,-a,0]],float);A[:,2]=np.array(p1)-A[:,:2]@np.array(w1);return A
def refine(src,R,A,steps,area,vm=.3):
    for S,step,win,th in steps:
        w=cv2.GaussianBlur(warp(src,A),(0,0),1.2);r=cv2.GaussianBlur(R,(0,0),1.2);o=[]
        for cy in np.arange(area[1],area[3],step):
            for cx in np.arange(area[0],area[2],step):
                c=int((cx-X0)/G);q=int((Y1-cy)/G);h=int(win/G/2);k=int(S/G);T=w[q-h:q+h,c-h:c+h];Z=r[q-h-k:q+h+k,c-h-k:c+h+k]
                if T.std()<.12 or Z.std()<.12:continue
                m=cv2.matchTemplate(Z,T,cv2.TM_CCOEFF_NORMED);_,v,_,l=cv2.minMaxLoc(m)
                if v>vm:o.append((cx,cy,(l[0]-k)*G,-(l[1]-k)*G,v))
        o=np.array(o);p=np.c_[o[:,0],o[:,1],np.ones(len(o))]@A.T;wd=o[:,:2]+o[:,2:4];s=1/np.sqrt(abs(np.linalg.det(A[:,:2])))
        B,inl=cv2.estimateAffine2D(wd.astype(np.float32),p.astype(np.float32),method=cv2.RANSAC,ransacReprojThreshold=th/s,maxIters=20000);inl=inl.ravel()>0;e=(np.c_[wd,np.ones(len(wd))]@B.T-p)[inl]*s;print(S,len(o),inl.sum(),'rms %.1f m'%np.sqrt((e**2).sum(1).mean()),'v %.2f'%o[:,4].mean());A=B
    return A
RD=None
def roadimg():
    o=np.zeros((Hd,Wd),np.uint8)
    for r in json.load(open('roads.json')):
        if r[0].split('_')[0] in('primary','secondary','tertiary','residential','trunk') and r[3]!='T':
            for q in r[6]:
                p=np.array([xy(*t[:2]) for t in q]);cv2.polylines(o,[np.round(np.c_[(p[:,0]-X0)/G,(Y1-p[:,1])/G]).astype(np.int32)],False,1,1)
    return o
def view(g,box_,fx,out,step=250,ov=None):
    x0,y0,x1,y1=box_;r0,r1,c0,c1=[int(v) for v in((Y1-y1)/G,(Y1-y0)/G,(x0-X0)/G,(x1-X0)/G)];h=g[r0:r1,c0:c1].copy()
    if ov is not None:h[ov[r0:r1,c0:c1]>0]=(0,140,0)
    h=cv2.resize(h,None,fx=fx,fy=fx,interpolation=cv2.INTER_AREA if fx<1 else cv2.INTER_LINEAR);S=fx/G
    for x in range(int(np.ceil(x0/step)*step),x1,step):
        p=int((x-x0)*S);cv2.line(h,(p,0),(p,h.shape[0]),(210,0,210),1);cv2.putText(h,str(x),(p+2,11),0,.42,(200,0,0),1)
    for y in range(int(np.ceil(y0/step)*step),y1,step):
        p=int((y1-y)*S);cv2.line(h,(0,p),(h.shape[1],p),(210,0,210),1);cv2.putText(h,str(y),(2,p-2),0,.42,(200,0,0),1)
    cv2.imwrite(out,h)
