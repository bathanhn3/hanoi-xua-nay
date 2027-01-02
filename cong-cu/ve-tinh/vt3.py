# tách năm lẻ giữa hai mốc Landsat bằng ảnh từng năm của Google Earth Timelapse
import numpy as np,cv2
from sklearn.ensemble import HistGradientBoostingClassifier as HG
TL=np.load('gtl.npy').astype(np.float32);Y0=1984
def feat(y):
    a=TL[y-Y0];lab=cv2.cvtColor((a/255).astype(np.float32),cv2.COLOR_BGR2LAB);F=[lab];F+=[cv2.GaussianBlur(lab,(0,0),s) for s in(1,2.5)];m=cv2.blur(lab[...,0],(5,5));F.append(np.sqrt(np.maximum(cv2.blur(lab[...,0]**2,(5,5))-m*m,0))[...,None]);return np.concatenate(F,2).reshape(-1,10)
def split(EP,S,tag):
    """S[i] mặt nạ 0/1 ở mốc EP[i]. Trả về, với mỗi khoảng, năm chuyển của từng điểm đổi trạng thái"""
    H,W=S[0].shape;blk=((np.arange(H)[:,None]//24+np.arange(W)[None]//24)%2).ravel();out={};acc=[]
    for i in range(len(EP)-1):
        a,b=EP[i],EP[i+1];Y=[y for y in range(a+1,b) if 1989<=y<=2022]
        if not Y:continue
        ag=(S[i]==S[i+1]).ravel();lab=S[i].ravel().astype(int);P=[]
        for y in Y:
            X=feat(y);p=np.zeros(H*W);r=np.random.default_rng(1)
            for k in(0,1):  # học nửa ô bàn cờ này, đoán nửa kia
                t=np.flatnonzero(ag&(blk==k));t=r.choice(t,min(40000,len(t)),False);c=HG(max_iter=120,learning_rate=.12,class_weight='balanced').fit(X[t],lab[t]);q=blk!=k;p[q]=c.predict_proba(X[q])[:,1]
            v=ag;acc.append((y,((p[v]>.5)==lab[v])[lab[v]==1].mean(),((p[v]>.5)==lab[v])[lab[v]==0].mean()));P.append(cv2.GaussianBlur(p.reshape(H,W).astype(np.float32),(0,0),1))
        P=np.clip(np.stack(P),.02,.98);up=(S[i]==0)&(S[i+1]==1);dn=(S[i]==1)&(S[i+1]==0);C=[]
        on=np.log(P/(1-P));yrs=Y+[b]
        for j,y in enumerate(Y):   # điểm đang đổi nằm sát ngưỡng, dễ bị đoán đổi sớm: kéo ngưỡng nửa chừng về mức đổi đều
            f=(y-a)/(b-a);sh=np.zeros((H,W),np.float32)
            if up.sum()>50:sh[up]=np.quantile(on[j][up],1-f)*.6
            if dn.sum()>50:sh[dn]=np.quantile(on[j][dn],f)*.6
            on[j]-=sh
        for j in range(len(Y)+1):C.append(on[j:].sum(0)-on[:j].sum(0))   # đổi từ năm yrs[j]
        C=np.stack(C);t=np.zeros((H,W),int);ya=np.array(yrs);t[up]=ya[C.argmax(0)][up];t[dn]=ya[(-C).argmax(0)][dn];out[i]=(yrs,t)
    print(tag,' '.join(f'{y}:{p:.2f}/{n:.2f}' for y,p,n in acc));return out
