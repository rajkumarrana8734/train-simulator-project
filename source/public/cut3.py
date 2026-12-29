import subprocess,base64,glob,json,numpy as np
exec(open('cut.py').read().split("src=[")[0]); SR=16000
exec("def load"+open('cut.py').read().split("def load")[1].split("def best")[0])
U='/mnt/user-data/uploads/'
files={'vb':'bande_bharat*','raj':'*RAJDHANI*','shat':'saptabdhi*','pass':'pesenger*','metro':'Metro*'}
def best(F,n,score): 
    n=min(int(n*2),len(F)); return int(np.argmax([score(F[i:i+n]) for i in range(len(F)-n+1)]))/2
S={}
for k,pat in files.items():
    f=glob.glob(U+pat)[0]; x=load(f); F=feats(x)
    run=best(F,12,lambda w:w[:,0].mean()-1.5*w[:,0].std()-6*w[:,2].mean())
    horn=best(F,3,lambda w:w[:,2].mean()*3+w[:,0].mean()/20)
    for name,t,d in [('run',run,12),('horn',horn,3)]:
        subprocess.run(['ffmpeg','-y','-v','error','-ss',str(t),'-t',str(d),'-i',f,'-vn','-ac','1','-af','loudnorm=I=-16','-ar','44100','-b:a','48k','/tmp/c.mp3'],check=True)
        S[k+'_'+name]=base64.b64encode(open('/tmp/c.mp3','rb').read()).decode()
    print(k,len(x)//SR,'s run',run,'horn',horn)
open('sounds3.js','w').write('const SND='+json.dumps(S)+';')
