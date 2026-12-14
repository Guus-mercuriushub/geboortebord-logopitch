# Bouwt stijlgids.html uit merkhandboek.src.html + de gedeelde code (kleuren, logo-kleuring, borden) uit index.html
import re,sys
site='/home/claude/site/'
idx=open(site+'index.html').read().split('\n')
start=next(i for i,l in enumerate(idx) if l.startswith('const PAL='))
fig=next(i for i,l in enumerate(idx) if l.startswith('const FIG=(()=>{'))
end=next(i for i in range(fig,len(idx)) if idx[i].startswith('})();'))
shared='\n'.join(idx[start:end+1])
src=open('/home/claude/tools/merkhandboek.src.html').read()
open(site+'merkhandboek.html','w').write(src.replace('/*SHARED*/',shared))
print('ok',start,end,len(shared))
