import subprocess
class Canvas:
 def __init__(self,size):self.size=size;self.ops=[];self.flip=False;self.out=size
 def transpose(self,_):self.flip=True;return self
 def resize(self,size,_):self.out=size;return self
 def save(self,f,format='PNG'):
  cmd=['magick','-size',f'{self.size[0]}x{self.size[1]}','xc:none','+antialias']
  for op in self.ops:cmd+=['-draw',op]
  if self.flip:cmd+=['-flop']
  cmd+=['-scale',f'{self.out[0]}x{self.out[1]}!','-strip','PNG32:-'];f.write(subprocess.check_output(cmd))
class Image:
 class Transpose:FLIP_LEFT_RIGHT=0
 class Resampling:NEAREST=0
 @staticmethod
 def new(mode,size,color):return Canvas(size)
class Draw:
 def __init__(self,im):self.im=im
 def p(self,coords):return ' '.join(f'{x},{y}' for x,y in coords)
 def ellipse(self,b,fill):
  x,y,X,Y=b;self.im.ops.append(f"fill '{fill}' stroke none ellipse {(x+X)/2},{(y+Y)/2} {(X-x)/2},{(Y-y)/2} 0,360")
 def polygon(self,p,fill):self.im.ops.append(f"fill '{fill}' stroke none polygon {self.p(p)}")
 def line(self,p,fill,width=1):
  if isinstance(p[0],int):p=[(p[i],p[i+1]) for i in range(0,len(p),2)]
  self.im.ops.append(f"fill none stroke '{fill}' stroke-width {width} polyline {self.p(p)}")
 def point(self,p,fill):self.im.ops.append(f"fill '{fill}' stroke none point {p[0]},{p[1]}")
class ImageDraw:Draw=Draw
