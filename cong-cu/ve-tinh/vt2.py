# từ ảnh Landsat gom 3 năm một: mặt nước lệch so với hôm nay, năm đất thành phố, năm nhà xuất hiện
from vt1 import *;import json,gzip,pickle,sys
import mask as mk
sys.argv=['x','0']
M=pickle.load(open('masks.pkl','rb'));X0_,Y0_=-6720,-6600;N=GW*GH;E=len(EP)
yy,xx=np.mgrid[0:GH,0:GW];PX=X0_+30*(xx+.5);PY=Y0_+30*(GH-yy-.5)
def on30(m,pad=0):
    o=np.full((GH,GW),pad,float);c=((PX-mk.X0)/mk.G).astype(int);r=((mk.Y1-PY)/mk.G).astype(int);ok=(c>=0)&(c<mk.Wd)&(r>=0)&(r<mk.Hd);f=cv2.boxFilter(m.astype(np.float32),-1,(13,13));o[ok]=f[r[ok],c[ok]];return o
md=np.frombuffer(gzip.decompress(open('/home/claude/hanoi-xua-nay/d/2026/matdo.bin','rb').read()),np.uint8).reshape(286,268,4)
i5=np.clip(((PX+6700)/50).astype(int),0,267);j5=np.clip(((PY+6600)/50).astype(int),0,285);den=md[j5,i5,0]/255;RIV=cv2.dilate((md[j5,i5,1]>120).astype(np.uint8),np.ones((15,15),np.uint8))
w=np.stack([(W[y]>2) for y in EP]).astype(np.uint8);w2=w.copy()
for i in range(E):
    p=w[i-1] if i else w[1];n=w[i+1] if i<E-1 else w[E-2];w2[i]=(w[i]&(p|n))|(p&n)
# ruộng ngập theo mùa: không phải hồ
veg=np.stack([V[y] for y in EP]);w2[(veg>38)&(RIV[None]==0)]=0
b1=lambda m:cv2.GaussianBlur(m.astype(np.float32),(0,0),.75);ref=b1(w2[-1]);D=[]
for i in range(E):
    d=b1(w2[i])-ref;hard=(np.abs(d)>.45).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(hard,connectivity=8);keep=st[:,4]>=7;keep[0]=True;d[~keep[l]]*=.3;D.append(d)
D=np.stack(D)
# năm lẻ: mỗi điểm đổi từ đất sang nước (hoặc ngược lại) vào đúng năm ảnh từng năm cho thấy
import vt3;YL=[1987]+list(range(1989,2024))+[2026];sw=vt3.split(EP,list(w2),'nuoc (dung nuoc/dung dat)');DY=[]
for y in YL:
    if y in EP:DY.append(D[EP.index(y)]);continue
    i=max(k for k in range(E) if EP[k]<y);f=(y-EP[i])/(EP[i+1]-EP[i]);k=np.full((GH,GW),f,np.float32)
    if i in sw:
        t=sw[i][1];hit=t>0;v=(t<=y).astype(np.float32);ww=cv2.GaussianBlur(hit.astype(np.float32),(0,0),.9);vv=cv2.GaussianBlur((v*hit).astype(np.float32),(0,0),.9);k=np.where(ww>.05,vv/np.maximum(ww,1e-3),f)
    DY.append(D[i]+(D[i+1]-D[i])*k)
DY=np.stack(DY)
# đất xây
B=np.stack([cv2.blur(((V[y]<33)&(W[y]<-4)).astype(np.float32),(3,3))>.45 for y in EP]);fin=(B[-3:].mean(0)>.6)&(RIV==0)|((B[-3:].mean(0)>.6)&(den>.3))
g=np.zeros((GH,GW),int)
for i in range(E-1,-1,-1):
    ok=(B[i:].mean(0)>=.7)&B[i]&fin;g[ok]=EP[i]-1900
g[fin&(g==0)]=120;g[g==87]=0
town=on30(M['ams']['red'])>.18;vil=on30(M['ams']['V'])>.45;g[town]=0
g=cv2.medianBlur(g.astype(np.uint8),3).astype(int)
bs=[((fin&(g<=y-1900))).astype(np.uint8) for y in EP];sb=vt3.split(EP,bs,'xay (dung xay/dung chua)')
for i,(yr,t) in sb.items():
    q=(g==EP[i+1]-1900)&(t>0);g[q]=t[q]-1900
g=np.where(fin&~town,cv2.medianBlur(g.astype(np.uint8),3),g).astype(int);print('dat xay moi, km2 tung nam',{y:round(float((fin&(g==y-1900)).sum()*9e-4),1) for y in range(1988,2024)})
g5=np.where(fin|town,g,0)
# đất thành phố hôm nay mà ảnh thấy xanh (vườn, cây phố): lấy theo các ô đã xây quanh đó
k_=(fin|town).astype(np.float32);av=cv2.blur((g*k_).astype(np.float32),(7,7))/np.maximum(cv2.blur(k_,(7,7)),1e-3);ground=np.where(fin|town,g,np.where((den>.18)&~vil&(RIV==0)&(cv2.blur(k_,(7,7))>.08),av,0)).astype(int);ground[(ground>0)&(ground<80)]=0;ground=cv2.medianBlur(ground.astype(np.uint8),5).astype(int)
# nhà
h=g.copy();known=fin|town;hb=np.where(known,g,0).astype(np.float32);wt=known.astype(np.float32)
near=cv2.blur(hb,(5,5))/np.maximum(cv2.blur(wt,(5,5)),1e-3);nk=cv2.blur(wt,(5,5))>.1;far=cv2.blur(hb,(21,21))/np.maximum(cv2.blur(wt,(21,21)),1e-3)
nr=np.where(nk,near,np.where(cv2.blur(wt,(21,21))>.03,far,100));h=np.where(known,g,np.clip(nr,0,120)).astype(int);h[(h>0)&(h<76)]=88
lastw=np.zeros((GH,GW),int)
for i,y in enumerate(YL):lastw[(DY[i]>.4)]=y-1900+1
h=np.maximum(h,np.where(lastw>0,0,0));lw=cv2.dilate(lastw.astype(np.uint8),np.ones((3,3),np.uint8)).astype(int);h=np.where((lw>0)&~town,np.maximum(h,np.minimum(lw+3,122)),h);fl=(vil&(h>87)&(lw==0));H=np.where(fl,h|128,h)
# đường: phố đã có năm 1968 thì luôn có
import old
RD=np.zeros((GH*6,GW*6),np.uint8)
for c,wd_,l in old.roadset(1968,old.fin[1968]):
    p=np.array(l.coords);cv2.polylines(RD,[np.round(np.c_[(p[:,0]-X0_)/5,(Y0_+30*GH-p[:,1])/5]).astype(np.int32)],False,1,9)
rd=cv2.resize(RD.astype(np.float32),(GW,GH),interpolation=cv2.INTER_AREA)>.12;road=ground.copy();road[rd]=0;road=np.maximum(road,np.where(lastw>0,lastw,0));road[rd&(lastw>0)&(RIV==0)]=0
core=(md[j5,i5,1]>200);core=core&(w2[-1]>0);rl=np.zeros((GH,GW),np.uint8)
for i in range(E):
    n_,l_,_,_=cv2.connectedComponentsWithStats((cv2.dilate(w2[i],np.ones((3,3),np.uint8))>0).astype(np.uint8),connectivity=8);ids=np.unique(l_[core]);ids=ids[ids>0];rl|=(np.isin(l_,ids)&(RIV>0)|np.isin(l_,ids)&(PX>1200)).astype(np.uint8)
rl=cv2.dilate(rl,np.ones((9,9),np.uint8));rl=cv2.GaussianBlur(rl*255,(0,0),1.2)
out=np.concatenate([H.astype(np.uint8).ravel(),ground.astype(np.uint8).ravel(),road.astype(np.uint8).ravel(),rl.ravel()]+[np.clip(np.round(128+127*d),0,255).astype(np.uint8).ravel() for d in DY])
z=gzip.compress(out.tobytes(),9);open('/home/claude/hanoi-xua-nay/d/2026/vt.bin','wb').write(z)
p='/home/claude/hanoi-xua-nay/d/2026/muc.json';m=json.load(open(p));m['vt']=dict(y=YL,w=GW,h=GH,bb=[X0_,Y0_]);json.dump(m,open(p,'w'),ensure_ascii=False,separators=(',',':'))
km=lambda a:round(a.sum()*900/1e6,1);print('KB',len(z)//1024,'| dat xay km2',{y:km(fin&(ground<=y-1900)) for y in EP},'| nuoc km2',{y:km(w2[i]>0) for i,y in enumerate(EP)})
L=[]
for i in(0,3,6,9):
    y=EP[i]-1900;im=np.full((GH,GW,3),(120,170,150),np.uint8);im[fin&(ground<=y)]=(70,70,190);im[w2[-1]>0]=(200,140,60);im[D[i]>.5]=(255,220,90);im[D[i]<-.5]=(40,220,250);L.append(cv2.resize(im,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_NEAREST))
cv2.imwrite('g.png',np.hstack(L))
