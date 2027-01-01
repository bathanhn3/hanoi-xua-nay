# lớp nước, nhà, làng của từng năm trên lưới 2,5 m
import numpy as np,cv2,pickle
from cls import load_all
from shapely.geometry import Polygon,MultiPolygon,box
from shapely.ops import unary_union
from shapely import affinity
X0,X1,Y0,Y1=-5800,6600,-3900,4700;G=2.5;Wd,Hd=int((X1-X0)/G),int((Y1-Y0)/G)
L=load_all()
def px(P,x0,y1,m):return [(x0+m*a,y1-m*b) for a,b in P]
def ras(polys,v=1):
    m=np.zeros((Hd,Wd),np.uint8)
    for p in polys:
        for q in (p.geoms if hasattr(p,'geoms') else [p]):
            if q.geom_type!='Polygon' or q.is_empty:continue
            f=lambda r:np.round([((x-X0)/G,(Y1-y)/G) for x,y in r.coords]).astype(np.int32);cv2.fillPoly(m,[f(q.exterior)],v)
            for r in q.interiors:cv2.fillPoly(m,[f(r)],0)
    return m
def vec(m,amin,eps=1.3,hole=900):
    c,h=cv2.findContours(m.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);o=[]
    if h is None:return []
    h=h[0];f=lambda q:[(X0+(a+.5)*G,Y1-(b+.5)*G) for a,b in q[:,0,:]]
    for i,q in enumerate(c):
        if h[i][3]>=0 or len(q)<4 or cv2.contourArea(q)*G*G<amin:continue
        H=[];j=h[i][2]
        while j>=0:
            if len(c[j])>3 and cv2.contourArea(c[j])*G*G>hole:H.append(f(c[j]))
            j=h[j][0]
        p=Polygon(f(q),H).simplify(eps).buffer(0);o+=[a for a in (p.geoms if hasattr(p,'geoms') else [p]) if a.area>amin*.6]
    return o
def smooth(m,s):return (cv2.GaussianBlur(m.astype(np.float32),(0,0),s)>.5).astype(np.uint8)
K=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def drop(m,amin):
    n,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=4);k=st[:,4]*G*G>=amin;k[0]=False;return k[l].astype(np.uint8)
def fillh(m,amax):
    n,l,st,_=cv2.connectedComponentsWithStats(1-m,connectivity=4);k=st[:,4]*G*G<amax;k[0]=False;return (m|k[l].astype(np.uint8))
def full(k):
    o=np.repeat(np.repeat(L[k]['outer'],2,0),2,1)[:Hd,:Wd].copy();c=L[k]['core'];r0=int((Y1-1700)/G);c0=int((-1500-X0)/G);o[r0:r0+c.shape[0],c0:c0+c.shape[1]]=c;return o
# ---- sông vạch theo lưới mét trên ảnh đã nắn
m25=7.533;a25=lambda P:px(P,-600,4700,m25)
R25=Polygon(a25([(0,-40),(0,160),(60,195),(115,240),(150,290),(195,325),(228,378),(243,412),(258,418),(262,445),(262,500),(285,522),(318,568),(345,595),(366,630),(386,680),(400,720),(425,790),(462,850),(520,920),(560,958),(620,1000),(690,1040),(740,1080),(772,1107),(790,1150),(1000,1150),(1000,1090),(930,1040),(872,1008),(855,1012),(780,948),(705,888),(655,850),(600,812),(560,775),(540,745),(512,690),(490,655),(478,610),(455,560),(432,500),(416,430),(410,370),(392,310),(376,262),(362,190),(341,112),(300,60),(282,-40)])).buffer(0)
I25=[Polygon(a25(p)) for p in ([(128,70),(140,62),(147,130),(172,190),(222,240),(292,312),(342,372),(374,418),(382,450),(384,520),(390,597),(375,590),(330,540),(296,495),(300,400),(288,350),(252,302),(205,255),(165,222),(142,180),(133,120)],[(485,665),(500,660),(518,690),(520,740),(535,755),(520,775),(500,745),(484,712)],[(560,845),(580,850),(640,900),(690,935),(707,965),(700,975),(640,945),(580,890),(555,862)],[(540,790),(556,788),(560,822),(566,832),(548,836),(538,812)],[(10,-40),(60,-40),(100,60),(105,120),(85,150),(108,190),(60,175),(20,120),(10,60)],[(322,272),(345,290),(345,325),(326,300)])]
R25=R25.difference(unary_union([p.buffer(0) for p in I25]))
m36=5.649;a36=lambda P:px(P,600,2900,m36)
R36=Polygon(a36([(55,95),(100,165),(163,200),(167,250),(160,300),(160,372),(172,420),(200,442),(268,490),(300,520),(318,545),(326,590),(333,640),(345,720),(375,810),(415,880),(470,960),(530,1012),(580,1034),(580,968),(555,952),(522,930),(495,880),(488,820),(470,780),(470,690),(455,640),(440,580),(424,520),(405,470),(375,410),(346,350),(335,270),(330,180),(322,95)])).buffer(0)
I36=[Polygon(a36(p)) for p in ([(155,172),(185,160),(205,155),(240,180),(268,228),(294,280),(300,400),(300,500),(323,532),(290,505),(252,472),(212,440),(205,405),(190,365),(187,290),(178,200)],[(172,368),(188,370),(190,392),(180,405),(170,390)],[(85,95),(190,95),(190,130),(165,160),(140,160),(112,135)],[(458,632),(466,630),(466,690),(470,760),(458,760),(448,720),(450,685),(460,675)],[(455,782),(468,780),(470,820),(488,862),(475,868),(460,845)])]
R36=R36.difference(unary_union([p.buffer(0) for p in I36]))
m11=4.912;a11=lambda P:px(P,300,2900,m11)
R11=Polygon(a11([(125,35),(163,80),(247,132),(240,172),(206,225),(190,290),(195,345),(166,333),(172,348),(200,380),(250,450),(300,500),(350,548),(382,590),(440,640),(470,665),(520,712),(556,762),(552,800),(560,860),(600,960),(700,1100),(900,1260),(1000,1180),(860,980),(790,840),(740,740),(690,668),(640,625),(582,590),(540,540),(500,442),(470,370),(452,290),(440,200),(425,130),(398,35)])).buffer(0)
I11=Polygon(a11([(300,35),(300,110),(262,200),(240,280),(245,340),(280,390),(340,440),(400,470),(442,500),(472,555),(440,460),(414,400),(410,330),(400,260),(390,140),(363,35)])).buffer(0)
S11=Polygon(a11([(296,535),(318,552),(333,605),(338,660),(358,712),(398,780),(412,815),(408,838),(396,830),(385,790),(345,725),(322,670),(318,612),(300,570)])).buffer(0)
R11=R11.difference(I11).union(S11)
m85=5.076;a85=lambda P:px(P,-1500,2900,m85)
R85=Polygon(a85([(520,40),(540,110),(560,170),(580,230),(590,300),(602,380),(613,432),(598,420),(560,352),(505,300),(452,276),(470,300),(530,352),(575,402),(600,452),(626,500),(660,580),(690,640),(720,700),(745,762),(770,822),(800,880),(850,950),(900,1002),(962,1052),(1000,1095),(1300,1200),(1300,900),(1000,893),(920,868),(870,820),(830,750),(810,680),(790,590),(775,510),(745,450),(715,370),(700,300),(694,200),(680,40)])).buffer(0)
HK85=Polygon(a85([(527,545),(540,531),(562,531),(570,560),(571,600),(579,640),(575,656),(560,662),(541,655),(531,622),(526,580)]))
ext=lambda y:box(X0,y,X1,Y1+9)
RIV={'a1925':R25,'a1936':R36.union(R25.intersection(box(-9e3,2270,9e3,9e3))).union(R25.intersection(box(3850,-9e3,9e3,9e3))),'a1911':R11.union(R25.intersection(ext(2700))),'a1885':R85.union(R25.intersection(ext(2650))).union(R25.intersection(box(4000,-9e3,9e3,9e3))),'a1942':None,'ams':None}
LEG={'a1925':[box(-9e3,-9e3,-3950,-1500)],'a1936':[box(-9e3,-9e3,-2540,-890)],'a1911':[box(3080,-9e3,9e3,-150)],'a1885':[box(-9e3,-9e3,-180,-540),box(-9e3,-9e3,-980,480),box(2880,-40,9e3,9e3),box(-9e3,-9e3,9e3,-2600),box(3300,-9e3,9e3,9e3)],'a1942':[],'ams':[]}
edge={'a1925':(-5750,-3750,6250,4560),'a1936':(-4150,-3230,3800,2270),'a1911':(-2760,-2520,4200,2650),'a1942':(-1960,-3100,3580,2270),'ams':(-2210,-4850,5000,2780),'a1885':(-1350,-2450,3200,2500)}
def layers(k):
    C=full(k);ok=ras([box(*edge[k]).difference(unary_union(LEG[k]) if LEG[k] else Polygon())])&(C!=5)
    w=((C==1)&(ok>0)).astype(np.uint8)
    if k=='ams':w=cv2.morphologyEx(w,cv2.MORPH_OPEN,K(5));w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,K(7))
    else:
        d=cv2.boxFilter(w.astype(np.float32),-1,(7,7));w=((d>.62)).astype(np.uint8);w=cv2.morphologyEx(w,cv2.MORPH_OPEN,K(5));w=cv2.morphologyEx(w,cv2.MORPH_CLOSE,K(5))
    w=drop(w,350);w=fillh(w,500);w=smooth(w,1.4)
    red=((C==2)&(ok>0)).astype(np.uint8);vil=((C==3)&(ok>0)).astype(np.uint8);dark=((C==4)&(ok>0)).astype(np.uint8)
    d=cv2.boxFilter(vil.astype(np.float32),-1,(17,17));V=(d>.38).astype(np.uint8);V=drop(fillh(cv2.morphologyEx(V,cv2.MORPH_CLOSE,K(9)),4000),2500);V=smooth(V,2)
    return dict(ok=ok,w=w,red=red,V=V,dark=dark,C=C)
if __name__=='__main__':
    O={k:layers(k) for k in('a1885','a1911','a1925','a1936','a1942','ams')}
    pickle.dump(O,open('masks.pkl','wb'))
    from PIL import Image
    P=[]
    for k in O:
        o=O[k];im=np.full((Hd,Wd,3),(236,232,214),np.uint8);im[o['ok']==0]=(255,255,255);im[o['V']>0]=(140,178,96);im[o['w']>0]=(80,140,205)
        if RIV[k] is not None:im[ras([RIV[k]])>0]=(196,150,110)
        im[o['red']>0]=(205,70,50);im[o['dark']>0]=(60,60,60);P.append(Image.fromarray(im[::4,::4]))
    w,h=P[0].size;S=Image.new('RGB',(w*2,h*3));[S.paste(p,(i%2*w,i//2*h)) for i,p in enumerate(P)];S.save('g.png');print(S.size)
