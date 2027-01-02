# gom các mảnh dữ liệu trình duyệt trả về
import glob,json,re,base64
D='/tmp/claude-tool-results/c7699d1b-a0e6-5305-9534-5b7be90a1021/'
def manh(tag):
    o={}
    for f in glob.glob(D+'mcp-remote-devices-Claude_Browser__javascript_tool-*.txt')+glob.glob(D+'toolu_*.json'):
        s=open(f,encoding='utf8').read()
        for m in re.finditer(tag+r'\|(\w+)\|([A-Za-z0-9+/=]+)\|E',s):o[m[1]]=base64.b64decode(m[2])
    return o
if __name__=='__main__':
    m=manh('B1902');print({k:len(v) for k,v in m.items()});open('m1902.webp','wb').write(b''.join(m[str(i)] for i in range(len(m))))
    from PIL import Image;im=Image.open('m1902.webp');print(im.size);im.convert('RGB').save('m1902.png')
