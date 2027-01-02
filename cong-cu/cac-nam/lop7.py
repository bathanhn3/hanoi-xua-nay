from lop6 import *
from shapely.geometry import Point
def chu(y,m,th):  # bỏ "hồ" do chữ in tạo ra
    g=pickle.load(open(f'w{y}.pkl','rb'));g=g[0] if y==1883 else g;L_,a,b=lab(g);ink=((cv2.GaussianBlur(L_,(0,0),14)-L_)>16).astype(np.float32)
    n,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=4);f=np.bincount(l.ravel(),weights=ink.ravel(),minlength=n)/np.maximum(st[:,4],1);A=st[:,4]*G*G;k=(f<th)|(A>6e4);k[0]=False;return k[l].astype(np.uint8)
def hop(w,ref,area=None):  # hồ cũng có ở năm kề: gộp hình cho liền
    n,l,st,_=cv2.connectedComponentsWithStats(ref,connectivity=4);f=np.bincount(l.ravel(),weights=w.ravel().astype(float),minlength=n)/np.maximum(st[:,4],1);k=(f>.4)&(st[:,4]*G*G>2500)&(st[:,4]*G*G<9e5);k[0]=False;return w|k[l].astype(np.uint8)
m=M['a1965'];q0=m['w']&ras([box(-420,-980,-60,-640)]);m['w']=chu(1965,m['w'],.16)|q0;cut=ras([box(2600,1650,3900,2660)]);m['w']|=m['r']&cut;m['r']=m['r']&(1-cut);m['w']=smooth(CL(m['w'],9),1.5)&(1-m['r']);m['red']&=1-m['w'];m['V']&=1-m['w']
m=M['a1962'];n65=M['a1965'];ct=ras([Polygon([(-1500,400),(1750,400),(1950,0),(2050,-700),(2250,-1500),(2300,-2600),(-1500,-2600)])]);hk=ras([box(1120,-480,1450,210)])
m['w']=(chu(1962,m['w'],.16)|(n65['w']&hk));m['w'][ras([box(950,350,1560,1020),box(-10,-900,350,-500)])>0]=0;m['w'][(hk>0)&(n65['w']==0)]=0;m['r']&=1-ct;m['r']=OP(m['r'],11);m['w']=smooth(hop(m['w'],n65['w']),1.5)&(1-m['r'])
core=(S(M['a1952']['red'],14)>.18).astype(np.uint8);near=cv2.dilate(n65['red'],K(9))
m['red']=(((m['red']&near)|(n65['red']&core)|(n65['red']&cv2.dilate(m['red'],K(9))))&m['ok']&(1-m['w'])&(1-m['r'])).astype(np.uint8);m['red'][m['V']>0]=0
m=M['a1920'];m['w']=hop(chu(1920,m['w'],.2),M['a1922']['w']);R20=Polygon([(900+a/.288,1700-b/.288) for a,b in [(100,20),(97,100),(90,150),(110,180),(145,215),(170,260),(200,310),(235,355),(265,350),(285,370),(320,410),(350,470),(400,510),(440,545),(480,590),(520,610),(567,660),(575,380),(550,340),(520,290),(490,210),(465,155),(402,155),(415,230),(440,310),(480,370),(497,420),(490,430),(460,400),(410,355),(350,320),(280,280),(220,230),(190,170),(170,110),(165,60),(160,20)]]).buffer(0);m['r']=ras([R20])&m['ok'];m['w'][m['r']>0]=0;m['red'][(m['r']|m['w'])>0]=0
m=M['a1883'];C_=Polygon(json.load(open('chung.json'))['cit']).convex_hull.buffer(190).intersection(box(-9e3,-400,9e3,1420));bad=ras([C_,box(880,-640,1230,-420),box(1900,-1000,2260,-560),box(1500,-860,1720,-600),box(-9e3,-9e3,9e3,-1480)]);w=m['w'].copy();w[bad>0]=0;w=chu(1883,w,.3);w=smooth(fillh(CL(w,13),12000),2);isl=ras([Point(1268,60).buffer(20)]);m['w']=w&(1-m['r'])
m['dark']=cc(m['dark'],100);m['dark'][m['w']>0]=0
show('a1965',pickle.load(open('w1965.pkl','rb')),'s1.png',bx=(-3600,-3900,3800,4700));show('a1962',pickle.load(open('w1962.pkl','rb')),'s2.png',bx=(-3600,-3900,3800,4700));show('a1920',pickle.load(open('w1920.pkl','rb')),'s3.png');show('a1883',pickle.load(open('w1883.pkl','rb'))[0],'s4.png',bx=(-1700,-2400,3000,2400),f=.45)
pickle.dump(M,open('masks.pkl','wb'))
H=lambda a,b:np.hstack([cv2.copyMakeBorder(cv2.imread(x),0,max(0,max(cv2.imread(a).shape[0],cv2.imread(b).shape[0])-cv2.imread(x).shape[0]),0,8,cv2.BORDER_CONSTANT) for x in(a,b)]);cv2.imwrite('g1.png',H('s1.png','s2.png'));cv2.imwrite('g2.png',H('s3.png','s4.png'))
