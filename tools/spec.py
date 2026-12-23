import sys,wave,numpy as np
from PIL import Image,ImageDraw
rows=[]
for n in sys.argv[2:]:
    w=wave.open(f'tools/shots/a_{n}.wav'); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2)/32768; m=a.mean(1); sr=w.getframerate()
    N=2048; H=max(1,(len(m)-N)//760); fr=np.array([m[i:i+N]*np.hanning(N) for i in range(0,len(m)-N,H)][:760]); S=np.abs(np.fft.rfft(fr))/N
    fb=np.geomspace(40,15500,150); idx=(fb/sr*N).astype(int); db=20*np.log10(S[:,idx]+1e-7); im=np.clip((db+110)/75,0,1).T[::-1]
    im=Image.fromarray((im*255).astype(np.uint8)).resize((760,150)); c=Image.new('RGB',(780,172),'#222'); c.paste(im,(10,18)); ImageDraw.Draw(c).text((10,3),n,fill='white')
    tot=(S**2).sum(0); f=np.fft.rfftfreq(N,1/sr); b=[(20,120),(120,400),(400,2000),(2000,6000),(6000,16000)]; e=[10*np.log10(tot[(f>=x)&(f<y)].sum()/tot.sum()+1e-9) for x,y in b]
    corr=np.corrcoef(a[:,0],a[:,1])[0,1]; print(n.ljust(9),'bands low..high dB',[round(x,1) for x in e],'L/R corr',round(corr,2)); rows.append(c)
o=Image.new('RGB',(780,172*len(rows)))
for i,c in enumerate(rows): o.paste(c,(0,172*i))
o.save(sys.argv[1])
