# Google Earth Timelapse 1984-2022, lưới 30 m trùng vt1.py
from lay import manh;import numpy as np,cv2,pickle
m=manh('GTL');Y=list(range(1984,2023));A=np.stack([cv2.imdecode(np.frombuffer(m[str(y)],np.uint8),1) for y in Y]).astype(np.float32);np.save('gtl.npy',A.astype(np.uint8));print(A.shape)
# năm nội suy: nằm đúng trên đường thẳng giữa hai năm kề
S=np.stack([cv2.GaussianBlur(a,(0,0),1) for a in A])
for i,y in enumerate(Y):
    d=np.abs(S[i]-S[i-1]).mean() if i else 0
    r=np.abs(S[i]-(S[i-1]+S[i+1])/2).mean() if 0<i<38 else 0
    print(y,'khac nam truoc %.2f'%d,'lech noi suy %.2f'%r)
t=[cv2.putText(A[Y.index(y)].astype(np.uint8).copy(),str(y),(8,28),0,1,(255,255,255),2) for y in(1984,1985,1986,1987,1988,1990,1993,2000)]
cv2.imwrite('g.png',np.vstack([np.hstack(t[:4]),np.hstack(t[4:])]))
