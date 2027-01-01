import json,glob,math
D='/tmp/claude-tool-results/c7699d1b-a0e6-5305-9534-5b7be90a1021/'
def read(pat):
    t=json.load(open(glob.glob(D+pat)[0],encoding='utf8')); s=t[0]['text']; o,_=json.JSONDecoder().raw_decode(s[s.index('{'):]); assert not o.get('b') or o['a']==o['b']; assert len(o['a'])==o['len'],(len(o['a']),o['len']); return json.loads(o['a'])
def dec(s):
    o=[];x=y=0;i=0
    while i<len(s):
        r=[]
        for _ in range(2):
            sh=v=0
            while True:
                c=ord(s[i])-63;i+=1;v|=(c&31)<<sh;sh+=5
                if c<32:break
            r.append(~(v>>1) if v&1 else v>>1)
        x+=r[0];y+=r[1];o.append((x,y))
    return o
LA0,LO0=21.03,105.84;KY=110574.;KX=111320*math.cos(math.radians(LA0))
xy=lambda lo,la:((lo-LO0)*KX,(la-LA0)*KY)
