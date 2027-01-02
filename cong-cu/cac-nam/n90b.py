from nan3 import *
im=cv2.imread('m1890.png');A0=np.load('T1890a.npy')
Pq=[((700,930),(385,-200)),((1065,1005),(1300,-430)),((1117,1018),(1385,-455)),((1020,760),(1180,200)),((1115,755),(1360,190)),((370,57),(-372,1965)),((572,352),(107,1167)),((533,735),(-18,286)),((372,278),(-353,1437)),((255,608),(-665,652)),((393,912),(-430,-190))]
ap=np.array([(-1200+a/.44,1900-b/.44) for (a,b),_ in Pq]);tw=np.array([t for _,t in Pq],float);px_=np.c_[ap,np.ones(len(ap))]@A0.T
B=np.linalg.lstsq(np.c_[tw,np.ones(len(tw))],px_,rcond=None)[0].T;s=1/np.sqrt(abs(np.linalg.det(B[:,:2])));print('m/px',s,'lech',np.round(np.hypot(*((np.c_[tw,np.ones(len(tw))]@B.T-px_).T))*s).astype(int))
L_=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32);loc=cv2.GaussianBlur(L_,(0,0),25);src=np.clip((cv2.GaussianBlur(L_,(0,0),1.6)-loc)/40+.5,0,1);rd=cv2.dilate(roadimg(),K(4)).astype(np.float32)
A=B
print('so voi moc',np.round(np.hypot(*((np.c_[tw,np.ones(len(tw))]@A.T-px_).T))*s).astype(int))
np.save('T1890.npy',A);g=np.dstack([warp(im[...,i],A,255) for i in range(3)]);pickle.dump(g,open('w1890.pkl','wb'));cit=np.array(json.load(open('chung.json'))['cit'])
v=g.copy();cv2.polylines(v,[np.round(np.c_[(cit[:,0]-X0)/G,(Y1-cit[:,1])/G]).astype(np.int32)],True,(255,0,0),2)
view(v,(-1200,-1100,2400,1900),1.1,'ov90.png',250,roadimg())
