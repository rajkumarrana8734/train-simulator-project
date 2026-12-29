import subprocess,base64,glob,json,numpy as np
SR=16000
src=[glob.glob('/mnt/user-data/uploads/Indian*.mp4')[0],'/mnt/user-data/uploads/videoplayback.webm']
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
def feats(x):
    n=SR//2; w=np.hanning(n); fr=np.fft.rfftfreq(n,1/SR); out=[]
    for i in range(0,len(x)-n,n):
        s=np.abs(np.fft.rfft(x[i:i+n]*w))+1e-9
        def tonal(a,b): p=s[(fr>a)&(fr<b)]; return 1-np.exp(np.log(p).mean())/p.mean()
        out.append((20*np.log10(np.sqrt((x[i:i+n]**2).mean())+1e-6), tonal(2000,6000), tonal(250,1500), s[(fr>2000)].sum()/s.sum()))
    return np.array(out)
def best(F,sec,score,used):
    n=int(sec*2); sc=[(-1e18 if any(abs(i-u)<40 for u in used) else score(F[i:i+n])) for i in range(len(F)-n)]
    i=int(np.argmax(sc)); used.append(i); return i/2
A,B=feats(load(src[0])),feats(load(src[1])); ua,ub=[],[]
steady=lambda w:-w[:,0].std()
picks={'fast':(0,12,best(A,12,lambda w:w[:,0].mean()-w[:,0].std(),ua)),
 'slow':(0,12,best(A,12,lambda w:-abs(w[:,0].mean()-np.percentile(A[:,0],45))-w[:,0].std(),ua)),
 'brake':(0,5,best(A,5,lambda w:w[:,1].mean()*3+w[:,3].mean()*2+w[:,0].mean()/40,ua)),
 'horn':(0,3,best(A,3,lambda w:w[:,2].mean()*3+w[:,0].mean()/20,ua)),
 'vbhorn':(1,3.5,best(B,3.5,lambda w:w[:,2].mean()*3+w[:,0].mean()/20,ub)),
 'vbrun':(1,10,best(B,10,lambda w:w[:,0].mean()-1.5*w[:,0].std()-8*w[:,2].mean(),ub))}
S={}
for k,(f,d,t) in picks.items():
    subprocess.run(['ffmpeg','-y','-v','error','-ss',str(t),'-t',str(d),'-i',src[f],'-vn','-ac','1','-af',f'loudnorm=I=-16,afade=t=in:d=0.15,afade=t=out:st={d-0.15}:d=0.15','-ar','44100','-b:a','48k','/tmp/s.mp3'],check=True)
    S[k]=base64.b64encode(open('/tmp/s.mp3','rb').read()).decode(); print(k,f,t)
open('sounds2.js','w').write('Object.assign(SFX,'+json.dumps(S)+');')
