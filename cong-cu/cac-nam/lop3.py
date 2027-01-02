from nan3 import *
S=lambda z,s:cv2.GaussianBlur(z.astype(np.float32),(0,0),s)
def lab(g):
    l=cv2.cvtColor(g,cv2.COLOR_BGR2LAB).astype(np.float32);return l[...,0],l[...,1]-128,l[...,2]-128
def at_(Z,x,y):return [round(float(z[int((Y1-y)/G),int((x-X0)/G)]),1) for z in Z]
g22=pickle.load(open('w1922.pkl','rb'));g90=pickle.load(open('w1890.pkl','rb'));g73,ok73=pickle.load(open('w1873.pkl','rb'))
def stat():
    for n,g,pts in (('1922',g22,dict(tay=(-1500,1900),song=(1600,900),dam=(-2000,-100),BM=(320,-2100),pho=(1150,650),lang=(-900,-1000),giay=(100,700),ruong=(2200,-1500),damS=(1700,-2900),vuon=(-700,1200))),('1890',g90,dict(tay=(-1500,2000),song=(2400,0),BM=(400,-1700),pho=(1200,500),pho2=(950,350),lang=(900,-1900),giay=(300,700),ruong=(-1900,-300),bai=(1500,2200),HG=(1280,-50))),('1873',g73,dict(tay=(-1500,2200),song=(2200,1500),BM=(300,-1800),giay=(300,300),ruong=(-1800,-1800),pho=(1000,800),lang=(700,-2000),bai=(1500,1100)))):
        Z=[S(z,3) for z in lab(g)];print(n,{k:at_(Z,*p) for k,p in pts.items()})
def show(k,g,out,bx=(-3200,-3300,3400,3400),f=.3):
    m=M[k];im=np.full((Hd,Wd,3),(214,232,236),np.uint8);im[m['V']>0]=(96,178,140);im[m['w']>0]=(205,140,80);im[m['r']>0]=(110,150,196);im[m['red']>0]=(50,70,205);im[m['dark']>0]=(50,50,60);im=cv2.addWeighted(im,.75,g,.25,0);im[m['ok']==0]=255
    r0,r1,c0,c1=[int(v) for v in((Y1-bx[3])/G,(Y1-bx[1])/G,(bx[0]-X0)/G,(bx[2]-X0)/G)];cv2.imwrite(out,cv2.resize(im[r0:r1,c0:c1],None,fx=f,fy=f,interpolation=cv2.INTER_AREA))
if __name__=='__main__':stat()
