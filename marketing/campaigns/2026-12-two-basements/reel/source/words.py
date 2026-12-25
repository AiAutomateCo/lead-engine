import sys,subprocess,numpy as np,json
from faster_whisper import WhisperModel
m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=3)
for f in sys.argv[1:]:
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout; y=np.frombuffer(raw,np.float32)
    w=[(round(float(x.start),2),round(float(x.end),2),x.word.strip()) for s in m.transcribe(y,word_timestamps=True)[0] for x in s.words]
    json.dump(w,open(f.rsplit('.',1)[0]+'.json','w')); print(f.split('/')[-1],' '.join(f"{a}:{t}" for a,b,t in w))
