from nan3 import *
im=cv2.imread('m1952.jpg');lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(int);L=lab[...,0];a=lab[...,1]-128
# phố: nền trắng giữa hai nét; lấy nét đen + đỏ, so với mép phố hôm nay
blk=np.clip((185-cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32))/80,0,1);red=np.clip((a-10)/12,0,1).astype(np.float32)
src=np.maximum(blk,red);rd=roadimg()
edge=cv2.dilate(rd,K(6)).astype(np.float32);edge=edge-cv2.erode(edge,K(3))
A=simi((1268,-144),(605,670),(540,-1238),(437,892));print('m/px',1/np.sqrt(abs(np.linalg.det(A[:,:2]))))
A=refine(src,cv2.dilate(rd,K(5)).astype(np.float32),A,[(140,200,700,60),(70,200,500,30),(40,200,450,18),(30,200,450,14)],(-900,-2100,2200,1900),.15)
np.save('T1952.npy',A);g=np.dstack([warp(im[...,i],A,255) for i in range(3)]);pickle.dump(g,open('w1952.pkl','wb'));print(A)
view(g,(-1300,-2400,3100,2500),.7,'ov.png',500,rd)
