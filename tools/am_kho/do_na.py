import json,numpy as np,soundfile as sf,sys
R='/home/claude/full/'
def do(x,s,a,nx):
    n=int(.02*s); h=int(.005*s); i0=int(max(0,a-.04)*s); i1=int(min(len(x)/s,max(nx-.05,a+.12))*s)
    k=(i1-i0-n)//h
    if k<8: return None
    F=np.abs(np.fft.rfft(np.stack([x[i0+i*h:i0+i*h+n] for i in range(k)])*np.hanning(n),2048,axis=1))**2; f=np.fft.rfftfreq(2048,1/s)
    b=lambda l,u:F[:,(f>=l)&(f<u)].sum(1)+1e-12
    v=b(700,4000); w=v>v.max()*.12
    if w.sum()<4: return None
    # chạy liền đầu tiên đủ dài
    r=[];c=[]
    for i,q in enumerate(w):
        if q:c.append(i)
        elif c:
            r.append(c);c=[]
    if c:r.append(c)
    r=[c for c in r if len(c)>=6] or [max(r,key=len)]
    c=r[0][:int(.13/.005)]
    A=10*np.log10(b(850,1500)/b(250,700))[c]; B=10*np.log10(b(850,1700)/b(2100,3600))[c]
    return float(np.median(A)),float(np.median(B)),(i0+c[0]*h)/s,(i0+c[-1]*h)/s
if __name__=='__main__':
    TS=json.load(open(sys.argv[1])); O=[]
    for p,t,h,L in TS:
        x,s=sf.read(R+p,dtype='float32'); x=x if x.ndim==1 else x.mean(1)
        for l in L:
            r=do(x,s,l[0],l[1])
            O.append((p,t,l[0],r))
    json.dump(O,open(sys.argv[2],'w'),ensure_ascii=False)
