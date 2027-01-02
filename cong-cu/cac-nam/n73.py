from nan3 import *
from scipy.interpolate import RBFInterpolator
im=cv2.imread('m1873.png');q=lambda a,b:(180+a/.72,300+b/.72)
PT=[(q(735,725),(-18,286)),(q(702,480),(107,1167)),(q(570,500),(-490,1345)),(q(838,462),(722,1115)),(q(880,785),(480,-70)),(q(600,822),(-690,160)),(q(585,468),(-353,1437)),(q(565,353),(-372,1965)),(q(1068,672),(1230,200)),(q(1165,790),(1380,-450)),(q(880,795),(385,-200)),(q(703,862),(-430,-190)),(q(1230,1345),(1216,-2532)),(q(968,1375),(114,-2466)),(q(580,1140),(-987,-1073)),(q(1480,1255),(2130,-2046)),(q(595,270),(-197,2267)),(q(1160,630),(1510,400)),(q(1395,860),(2000,-950)),(q(90,1465),(-2150,-3060)),(q(1255,1590),(1091,-3284))]
P=np.array([p for p,_ in PT]);T=np.array([t for _,t in PT],float)
A=np.linalg.lstsq(np.c_[T,np.ones(len(T))],P,rcond=None)[0].T;s=1/np.sqrt(abs(np.linalg.det(A[:,:2])));e=np.hypot(*((np.c_[T,np.ones(len(T))]@A.T-P).T))*s;print('m/px',s,'lech neu nan cung',np.round(e).astype(int),'rms',round(float(np.sqrt((e**2).mean()))))
f=RBFInterpolator(T/1000,P,kernel='thin_plate_spline',smoothing=.002)
# sai so that: bo tung moc ra roi doan
lo=[]
for i in range(len(T)):
    k=np.arange(len(T))!=i;g_=RBFInterpolator(T[k]/1000,P[k],kernel='thin_plate_spline',smoothing=.002);lo.append(float(np.hypot(*(g_(T[i:i+1]/1000)[0]-P[i]))*s))
print('bo tung moc',np.round(lo).astype(int),'trung vi',np.median(lo))
st=20;gx=np.arange(0,Wd+st,st);gy=np.arange(0,Hd+st,st);X,Y=np.meshgrid(X0+G*(gx+.5),Y1-G*(gy+.5));m=f(np.c_[X.ravel(),Y.ravel()]/1000).reshape(*X.shape,2).astype(np.float32)
mx=cv2.resize(m,(len(gx)*st,len(gy)*st),interpolation=cv2.INTER_LINEAR)
# resize canh tam o: dich nua o
M_=np.float32([[1,0,-(st/2-.5)],[0,1,-(st/2-.5)]]);mx=cv2.warpAffine(mx,M_,(Wd,Hd),borderMode=cv2.BORDER_REPLICATE)
g=cv2.remap(im,mx[...,0],mx[...,1],cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderValue=(255,255,255))
ok=((mx[...,0]>250)&(mx[...,0]<2370)&(mx[...,1]>330)&(mx[...,1]<2500)).astype(np.uint8);pickle.dump((g,ok),open('w1873.pkl','wb'))
view(g,(-3600,-3600,3400,3600),.56,'ov73.png',500,roadimg() if 0 else None)

gx=np.arange(-3300,3501,200);gy=np.arange(-3600,3601,200);U=[]
for y in gy:
    p=f(np.c_[gx,np.full(len(gx),y)]/1000);U+=[[round(float(a)/2600,4),round(float(b)/2751,4)] for a,b in p]
json.dump(dict(x=int(gx[0]),y=int(gy[0]),s=200,nx=len(gx),ny=len(gy),uv=U),open('warp73.json','w'))
