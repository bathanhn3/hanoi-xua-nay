import sys;sys.path.insert(0,'.')
from l5f import *
def flat(g,s=3,d=14):
    L_,a,b=lab(g);loc=cv2.GaussianBlur(L_,(0,0),12);ink=((loc-L_)>d).astype(np.uint8);ink=cv2.dilate(ink,K(3));wt=(1-ink).astype(np.float32);n=S(wt,s)+1e-3
    return [S(z*wt,s)/n for z in(L_,a,b)]+[ink]
if __name__=='__main__':
    for y,bx in((1883,(-900,-1500,2300,2000)),(1962,(-2600,-3200,3000,2200))):
        g=pickle.load(open(f'w{y}.pkl','rb'));g=g[0] if y==1883 else g;L_,a,b,_=flat(g)
        r0,r1,c0,c1=[int(v) for v in((Y1-bx[3])/G,(Y1-bx[1])/G,(bx[0]-X0)/G,(bx[2]-X0)/G)]
        n=lambda z,lo,hi:(np.clip((z-lo)/(hi-lo),0,1)*255).astype(np.uint8)[r0:r1,c0:c1]
        o=np.hstack([n(a,-6,6),n(b,0,15)]) ;cv2.imwrite(f'f{y}.png',cv2.resize(o,None,fx=.5 if y==1883 else .35,fy=.5 if y==1883 else .35,interpolation=cv2.INTER_AREA))
