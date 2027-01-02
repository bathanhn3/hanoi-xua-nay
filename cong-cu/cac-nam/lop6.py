from f6 import *
import mask as mk
def okm(y,inc,exc,shape):
    A=np.load(f'T{y}.npy');m=np.zeros(shape,np.uint8);x0,y0,x1,y1=inc;m[y0:y1,x0:x1]=1
    for x0,y0,x1,y1 in exc:m[y0:y1,x0:x1]=0
    return (warp(m,A)>0).astype(np.uint8)
CL=lambda m,k:cv2.morphologyEx(m,cv2.MORPH_CLOSE,K(k));OP=lambda m,k:cv2.morphologyEx(m,cv2.MORPH_OPEN,K(k))
def tach(y,g,ok,fw,fr,fv,s=2.2,hole=6000,xmin=1300,cr=3):
    L_,a,b,ink=flat(g,s);w=(fw(L_,a,b)&(ok>0)).astype(np.uint8);w=smooth(fillh(cc(CL(OP(w,7),13),700),hole),1.6)
    r=song(CL(w,25),xmin);r=OP(fillh(r,30000),13)
    w[r>0]=0;red=(fr(L_,a,b)&(ok>0)).astype(np.uint8);red=cc(OP(CL(red,cr),3),120);V=(fv(L_,a,b)&(ok>0)).astype(np.uint8);V=smooth(cc(OP(CL(V,13),9),5000),2)
    red[(w|r)>0]=0;V[(w|r)>0]=0;V[S(red,6)>.55]=0;red[V>0]=0
    return dict(ok=ok,w=w,red=red,V=V,dark=np.zeros_like(w),r=r,C=None)
if __name__=='__main__':
    g=pickle.load(open('w1965.pkl','rb'));ok=okm(1965,(112,165,2878,3865),[(2205,0,3000,920),(0,3575,685,3961)],(3961,3000))
    M['a1965']=tach(1965,g,ok,lambda L,a,b:(b<5.6)&(a<1.6)&(L>128),lambda L,a,b:(a>2.1)&(b>7.5),lambda L,a,b:(a<-2.6)&(b>7.5));show('a1965',g,'s1.png',bx=(-3600,-3900,3800,4700))
    g=pickle.load(open('w1962.pkl','rb'));ok=okm(1962,(78,85,2915,2905),[(2270,0,3000,1085),(0,2660,940,3000),(2470,2425,3000,3000)],(2985,3000))
    M['a1962']=tach(1962,g,ok,lambda L,a,b:(b<3.2)&(L>138),lambda L,a,b:(b>9.3)&(a>-1.6),lambda L,a,b:(a<-2.0)&(b>5.5));show('a1962',g,'s2.png',bx=(-3600,-3900,3800,4700))
    g=pickle.load(open('w1920.pkl','rb'));ok=okm(1920,(34,80,1470,1150),[(1160,0,1503,218),(0,772,562,1194)],(1194,1503))
    M['a1920']=tach(1920,g,ok,lambda L,a,b:(b<15)&(a<1.5)&(L>120),lambda L,a,b:(a>7.5),lambda L,a,b:np.zeros_like(a,bool),s=1.6,xmin=1500,cr=1);show('a1920',g,'s3.png')
    # 1883
    g,mx=pickle.load(open('w1883.pkl','rb'));L_,a,b,ink=flat(g,2.2)
    bank=[((x-308)/.22,(462-y)/.22) for x,y in((262,0),(300,22),(350,40),(400,42),(450,62),(490,88),(530,130),(560,180),(590,230),(615,290),(650,345),(700,395),(730,450),(760,510),(775,570),(800,640),(825,695))]
    OKP=Polygon(bank+[(2150,-1300),(1950,-1550),(1300,-1650),(700,-1300),(60,-1050),(0,-450),(-820,-120),(-820,900),(-640,1330),(-950,1480),(-930,2050),(-250,2000)]).buffer(0);ok=ras([OKP])
    R83=Polygon([(-1150,4750),(-850,4000),(-520,3317),(-350,2900),(-180,2500)]+bank+[(2420,-1300),(2450,-1700),(2900,-1700),(2450,-600),(2400,0),(2280,500),(2110,1000),(2050,1500),(1850,2700),(1900,3400),(1500,4400),(1400,4750)]).buffer(0);pickle.dump(R83,open('r83.pkl','wb'));r=ras([R83])
    w=((a<-2.1)&(b>3)&(L_<186)&(ok>0)).astype(np.uint8);w=smooth(fillh(cc(CL(OP(w,5),9),900),1500),1.6);cit=ras([Polygon(json.load(open('chung.json'))['cit']).buffer(75)]);w[cit>0]=0;w[r>0]=0
    l_,aa,bb=lab(g);loc=cv2.GaussianBlur(l_,(0,0),12);dk=((loc-l_)>20)&(aa<9);dk=cc((dk&(ok>0)).astype(np.uint8),45);red=cc(((a>4.2)&(ok>0)).astype(np.uint8),60);dk[(w|r)>0]=0;red[(w|r)>0]=0
    M['a1883']=dict(ok=ok,w=w,red=red,V=np.zeros_like(w),dark=dk,r=r,C=None);show('a1883',g,'s4.png',bx=(-1700,-2400,3000,2400),f=.45)
    pickle.dump(M,open('masks.pkl','wb'));H=lambda a,b:np.hstack([cv2.copyMakeBorder(cv2.imread(x),0,max(0,max(cv2.imread(a).shape[0],cv2.imread(b).shape[0])-cv2.imread(x).shape[0]),0,8,cv2.BORDER_CONSTANT) for x in(a,b)]);cv2.imwrite('g1.png',H('s1.png','s2.png'));cv2.imwrite('g2.png',H('s3.png','s4.png'))
