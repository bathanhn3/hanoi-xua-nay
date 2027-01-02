exec(open('n65.py').read().split("m=M[rf[0]]")[0].replace("int(sys.argv[1])","1920"))
red=np.clip((a-8)/10,0,1)*(b>5);R0=(M['a1922']['red']>0).astype(np.float32);R=cv2.GaussianBlur(R0,(0,0),4);W_=cv2.GaussianBlur(red,(0,0),3)
bx=(300,-1100,2000,1300);sl=(slice(int((Y1-bx[3])/G),int((Y1-bx[1])/G)),slice(int((bx[0]-X0)/G),int((bx[2]-X0)/G)))
A0=simi((1288,-133),(965,612),(-364,697),(395,322))
def sc(p,f=5):
    dx,dy,th,k=p;c,n=np.cos(th)*k,np.sin(th)*k;B=np.array([[c,-n],[n,c]]);A=A0.copy();A[:,:2]=A0[:,:2]@B;A[:,2]=np.array((965,612))-A[:,:2]@(np.array((1288,-133))+[dx,dy]);w=warp(W_,A)[sl];return float(np.corrcoef(w[::f,::f].ravel(),R[sl][::f,::f].ravel())[0,1]),A
best=(-1,None)
for dx in(-120,-60,0,60,120):
  for dy in(-120,-60,0,60,120):
    for t in(-.05,0,.05):
      for k in(.94,1,1.06):
        u=sc([dx,dy,t,k],9)[0]
        if u>best[0]:best=(u,[dx,dy,t,k])
P=best[1];st=[30,30,.02,.02];v=sc(P)[0]
for it in range(80):
    ok=False
    for d in range(4):
        for q in(1,-1):
            Q=list(P);Q[d]+=q*st[d];u=sc(Q)[0]
            if u>v:P,v,ok=Q,u,True
    if not ok:st=[x/2 for x in st]
    if st[0]<.5:break
print('khop o pho %.3f'%v,P);A=sc(P)[1]
A=refine(red.astype(np.float32),R0,A,[(100,250,600,60),(60,150,450,30),(40,120,350,18)],(-900,-1400,2100,1400),.25)
np.save('T1920.npy',A);g=np.dstack([warp(im[...,i],A,255) for i in range(3)]);pickle.dump(g,open('w1920.pkl','wb'));s=A[:,:2];print('kx %.3f ky %.3f'%(1/np.hypot(*s[:,0]),1/np.hypot(*s[:,1])))
view(g,(-1400,-1900,2600,1700),.55,'o1920.png',500,rd)
