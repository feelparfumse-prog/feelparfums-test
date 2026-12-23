import json,os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
SRC='../../src/fonts/cormorant-garamond-latin-wght-normal.woff2'
def inst(w):
    g=TTFont(SRC);g.flavor=None;return instantiateVariableFont(g,{"wght":w})
def word(font,txt,x,y,s,tr=None,width=None):
    gs=font.getGlyphSet();cm=font.getBestCmap();B=[]
    for c in txt:
        b=BoundsPen(gs);gs[cm[ord(c)]].draw(b);B.append(b.bounds)
    ink=[(b[2]-b[0])*s for b in B]
    if width: tr=(width-sum(ink))/(len(txt)-1)
    out=[];pos=[]
    for c,b,w in zip(txt,B,ink):
        p=SVGPathPen(gs,ntos=lambda v:f"{v:.2f}".rstrip('0').rstrip('.'))
        gs[cm[ord(c)]].draw(TransformPen(p,(s,0,0,-s,x-b[0]*s,y)));out.append(p.getCommands());pos.append((x,x+w));x+=w+tr
    return ' '.join(out),x-tr,pos
L=inst(400);M=inst(600)
S=.16 # cap height ~100
f,w,pos=word(L,'FEEL',0,100,S,tr=30)
# the "sillage line": a hairline that joins the two Es
def line(pos,y,h): return f"M{pos[1][1]-14:.2f} {y}H{pos[2][0]+18:.2f}V{y+h}H{pos[1][1]-14:.2f}Z"
hl=line(pos,48.6,2.6)
pf,_,_=word(M,'PARFUMS',0,138,.0345,width=w)
stack=dict(vb=f"0 0 {w:.1f} 139",d=' '.join([f,hl,pf]))
g=46;pl,w2,_=word(L,'PARFUMS',w+g,100,S,tr=22)
one=dict(vb=f"0 0 {w2:.1f} 102",d=' '.join([f,hl,pl]))
m,mw,mp=word(L,'F',0,100,S,tr=0)
mono=dict(vb="0 0 100 100",F=m,w=mw)
O='../../public/brand';os.makedirs(O,exist_ok=True)
for n,l in (('feel-parfums-main',stack),('feel-parfums-horizontal',one)):
    for sfx,c in (('','#171717'),('-ivory','#F7F4EE')):
        open(f'{O}/{n}{sfx}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{l["vb"]}" fill="{c}" role="img" aria-label="FEEL PARFUMS"><path d="{l["d"]}"/></svg>')
s=.60;tx=50-(mw*s)/2;ty=20.5
icon=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#171717"/><g transform="translate({tx-4:.2f} {ty}) scale({s})" fill="#F7F4EE"><path d="{m}"/></g><rect x="{tx+mw*s-9:.1f}" y="{ty+48.6*s:.1f}" width="{100-tx-mw*s+9:.1f}" height="1.8" fill="#C6AA82"/></svg>'
open(f'{O}/monogram.svg','w').write(icon)
app='../../src/app';os.makedirs(app,exist_ok=True);open(app+'/icon.svg','w').write(icon)
c='../../src/components/brand';os.makedirs(c,exist_ok=True)
open(c+'/logo-paths.ts','w').write('/** Generated vector outlines of the FEEL PARFUMS wordmark. Source SVGs live in /public/brand. */\n'+f'export const LOGO_STACKED = {json.dumps(stack)} as const;\nexport const LOGO_LINE = {json.dumps(one)} as const;\n')
