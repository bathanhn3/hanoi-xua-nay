from nan3 import *
im=cv2.imread('m1894.png');lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(int);L=lab[...,0];a=lab[...,1]-128
loc=cv2.GaussianBlur(L.astype(np.float32),(0,0),20);ink=np.clip((loc-L-18)/50,0,1).astype(np.float32);rd=roadimg()
A=simi((1268,-144),(1534,1438),(-31,276),(883,1236));print('m/px',1/np.sqrt(abs(np.linalg.det(A[:,:2]))))
reds=np.clip((a-16)/12,0,1).astype(np.float32)
A=refine(np.maximum(ink,reds),cv2.dilate(rd,K(5)).astype(np.float32),A,[(140,150,700,60),(70,150,450,30),(40,150,400,18),(30,150,400,14)],(300,-1100,2000,1300),.15)
np.save('T1894.npy',A);g=np.dstack([warp(im[...,i],A,255) for i in range(3)]);pickle.dump(g,open('w1894.pkl','wb'));print(A)
cit=np.array(json.load(open('chung.json'))['cit']);v=g.copy();cv2.polylines(v,[np.round(np.c_[(cit[:,0]-X0)/G,(Y1-cit[:,1])/G]).astype(np.int32)],True,(255,0,0),2)
view(v,(-1400,-3100,3100,2100),.75,'ov.png',500,rd)
