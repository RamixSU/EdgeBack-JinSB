#!/usr/bin/env python3
import pathlib, json, hashlib, base64, io
from pixel import Image,ImageDraw
root=pathlib.Path(__file__).parent
# Original small orange tabby: 32x24 pixel cells, no external assets.
O='#442d29'; F='#ed9b55'; L='#ffd8a1'; S='#bb653e'; E='#412c30'; P='#d57978'
def cat(step=0, left=False, sleep=False):
 im=Image.new('RGBA',(32,24),(0,0,0,0)); d=ImageDraw.Draw(im)
 if sleep:
  d.ellipse((4,12,25,21),fill=O); d.ellipse((5,11,24,20),fill=F);d.ellipse((6,12,20,19),fill=L);d.polygon([(18,13),(19,7),(23,11),(26,8),(27,14),(27,19),(21,20),(17,17)],fill=O);d.polygon([(19,13),(20,9),(23,12),(25,10),(26,14),(26,18),(21,19),(18,16)],fill=F);d.line((21,15,23,15),fill=E);d.point((25,16),fill=P);d.line((5,16,3,14,2,16,3,19,7,20),fill=O,width=2)
 else:
  # tail, torso, feet, head
  d.line([(7,15),(3,13),(2,9),(4,7)],fill=O,width=3);d.line([(7,15),(4,13),(3,9),(4,8)],fill=F,width=1)
  d.ellipse((5,11,23,20),fill=O);d.ellipse((6,12,22,19),fill=F);d.ellipse((10,15,20,19),fill=L)
  for i,x in enumerate((8,13,18,22)):
   delta=(step+i)%4; xx=x+(1 if delta==1 else -1 if delta==3 else 0);yy=20 if delta==2 else 22
   d.line((x,18,xx,yy),fill=O,width=3);d.line((x,18,xx,yy-1),fill=F,width=1)
  d.polygon([(17,13),(17,3),(22,7),(26,3),(29,10),(29,16),(25,19),(19,17)],fill=O)
  d.polygon([(18,12),(18,5),(22,9),(26,5),(28,10),(28,15),(25,18),(20,16)],fill=F)
  d.polygon([(19,7),(21,10),(19,10)],fill=P);d.polygon([(26,7),(24,10),(26,10)],fill=P)
  d.ellipse((21,12,27,17),fill=L);d.point((21,12),fill=E);d.point((27,12),fill=E);d.point((25,14),fill=P);d.line((24,16,26,16),fill=O)
  for x in (9,12,15):d.line((x,12,x+1,14),fill=S)
  d.line((23,9,23,10),fill=S);d.line((24,8,24,10),fill=S)
 if left: im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
 return im.resize((96,72),Image.Resampling.NEAREST)
frames=[cat(i,left) for left in (False,True) for i in range(4)]+[cat(sleep=True)]
assets=root/'sprites';assets.mkdir(exist_ok=True)
encoded=[]
for i,img in enumerate(frames):
 b=io.BytesIO();img.save(b,format='PNG'); data=b.getvalue();(assets/f'cat-{i}.png').write_bytes(data);encoded.append(base64.b64encode(data).decode())
script='const PET_FRAMES = '+json.dumps(encoded)+';\n'+(root/'pet.js').read_text();p={'id':'net.ramix.springpet','name':'SpringPet','version':'0.1.0','author':'Ramix','description':'Tiny animated tabby on your Home Screen. No touch interception. Experimental.','section':'Home Screen','prefs':[{'key':'size','title':'Size','kind':'slider','default':48,'min':32,'max':80,'step':4},{'key':'speed','title':'Walking speed','kind':'slider','default':21,'min':8,'max':40,'step':1},{'key':'sleep','title':'Allow naps','kind':'switch','default':True}],'script':script}
out=root/'public';(out/'packages').mkdir(parents=True,exist_ok=True);data=json.dumps(p,indent=2).encode();path='packages/net.ramix.springpet-0.1.0.json';(out/path).write_bytes(data);idx={k:p[k] for k in ('id','name','version','author','description','section')};idx.update(file=path,sha256=hashlib.sha256(data).hexdigest());(out/'repo.json').write_text(json.dumps({'name':'SpringPet','description':'Ramix Home Screen pets','packages':[idx]},indent=2));print('Built',path,'bytes',len(data))
