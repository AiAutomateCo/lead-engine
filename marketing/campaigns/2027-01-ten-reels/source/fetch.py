import json,subprocess,sys,pathlib,concurrent.futures as c
R='1k'; O=pathlib.Path(sys.argv[1])
def get(u,p): p.parent.mkdir(parents=True,exist_ok=True); subprocess.run(['curl','-sf','-m','90','-A','studio',u,'-o',str(p)],check=True)
def one(n):
    try:
        d=json.loads(subprocess.run(['curl','-s','-A','studio','https://api.polyhaven.com/files/'+n],capture_output=True).stdout)
        if 'hdri' in d: get(d['hdri']['1k']['hdr']['url'],O/'hdri'/(n+'.hdr')); return n+' hdri'
        g=d['gltf'][R]['gltf']; get(g['url'],O/n/(n+'.gltf'))
        for k,v in g['include'].items(): get(v['url'],O/n/k)
        return n+' ok'
    except Exception as e: return f'{n} FAILED {e!r}'
with c.ThreadPoolExecutor(8) as p: print('\n'.join(p.map(one,sys.argv[2:])))
