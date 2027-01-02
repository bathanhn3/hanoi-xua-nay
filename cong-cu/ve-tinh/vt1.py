from lay import manh;import zlib,numpy as np,cv2
GH,GW=477,448;m=manh('LPK');EP=[1987,1990,1993,1996,1999,2002,2005,2008,2011,2014,2017,2020,2023,2026]
dec=lambda y:np.frombuffer(zlib.decompress(m[str(y)],31),np.uint8).reshape(GH,GW).astype(int)
W={};V={}
for y in EP:a=dec(y);W[y]=(a>>4)*5-40;V[y]=(a&15)*3.5+5

if __name__=='__main__':
    for y in EP:print(y,'nuoc %.3f'%(W[y]>(0 if y>1975 else 9)).mean(),'xay %.3f'%((V[y]<(33 if y>1975 else 6))&(W[y]<(-5 if y>1975 else 8))).mean())
    L=[]
    for y in(1987,1990,1996,2005,2014,2026):
        im=np.dstack([np.clip((W[y]+40)*3.2,0,255),np.clip((V[y]-5)*4.8,0,255),np.clip(255-(V[y]-5)*4.8,0,255)]) if y>1975 else np.dstack([W[y]*17,V[y]*17,255-V[y]*17]);im=cv2.resize(im.astype(np.uint8),None,fx=1.4,fy=1.4);cv2.putText(im,str(y),(8,30),0,1,(255,255,255),2);L.append(im)
    cv2.imwrite('g.png',np.vstack([np.hstack(L[:3]),np.hstack(L[3:])]))
