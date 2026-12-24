# Tekent de lagen naar assets/beeld/straat/. Nodig: python3 -m http.server 8099 in de hoofdmap.
import asyncio,base64,io,json,sys
from playwright.async_api import async_playwright
from PIL import Image
U=sys.argv[1] if len(sys.argv)>1 else 'assets/beeld/straat/'; K=json.loads(sys.argv[2]) if len(sys.argv)>2 else {}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])
        pg=await b.new_page(); pg.on('pageerror',lambda e:print('E',e)); pg.on('console',lambda m:print(m.text[:300]) if m.type=='error' else None)
        await pg.goto('http://127.0.0.1:8099/test/lagen.html'); await pg.wait_for_function('window.klaar',timeout=60000)
        r=await pg.evaluate('k=>maak(k)',K); await b.close()
    m={}
    for k,v in r.items():
        if k=='ramen': m[k]=v; continue
        im=Image.open(io.BytesIO(base64.b64decode(v['png'].split(',')[1]))).convert('RGBA'); f=f'{U}{k}.webp'; im.save(f,quality=84,method=6,alpha_quality=90); import os
        m[k]={'b':im.width,'h':im.height,'l':round(v['l'],3),'r':round(v['r'],3),'o':round(v['o'],3),'t':round(v['b'],3)}; print(k,im.size,os.path.getsize(f)//1024,'kB')
    json.dump(m,open('bron/tekenen/maten.json','w'),indent=1)
asyncio.run(main())
