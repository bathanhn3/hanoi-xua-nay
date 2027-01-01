import json,glob,base64,zlib,numpy as np
D='/tmp/claude-tool-results/c7699d1b-a0e6-5305-9534-5b7be90a1021/'
def load_all():
    o={}
    for f in sorted(glob.glob(D+'mcp-remote-devices-Claude_Browser__javascript_tool-*.txt')):
        try:s=json.load(open(f,encoding='utf8'))[0]['text']
        except Exception:continue
        if '"k":' not in s:continue
        try:d,_=json.JSONDecoder().raw_decode(s[s.index('{'):])
        except Exception:continue
        if 'k' not in d:continue
        u=lambda b,w,h:np.frombuffer(zlib.decompress(base64.b64decode(b),31),np.uint8).reshape(h,w)
        e=o.setdefault(d['k'],{})
        if d.get('T'):e['T']=d['T']
        if 'part' in d:e[d['part']]=u(d['d'],d['w'],d['h'])
        elif 'outer' in d:e['outer']=u(d['outer'],d['w'],d['h']);e['core']=u(d['core'],d['cw'],d['ch'])
    return o
if __name__=='__main__':
    o=load_all()
    for k,v in sorted(o.items()):print(k,v['outer'].shape,v['core'].shape,[round(float((v['outer']==c).mean()),3) for c in range(6)])
