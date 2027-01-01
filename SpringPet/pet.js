(function(){
 'use strict';
 const IV=cls('UIImageView'), Image=cls('UIImage'), Data=cls('NSData');
 if(!IV||!Image||!Data||!cls('SBRootFolderView')){log('SpringPet: supported home view unavailable');return;}
 const frames=PET_FRAMES.map(s=>Image.imageWithData_(Data.alloc().initWithBase64EncodedString_options_(s,0)));
 if(frames.some(x=>!x)){log('SpringPet: sprite decode failed');return;}
 let pet=null,parent=null,stop=null,enabled=true,x=16,dir=1,phase=0,ticks=0;
 function visible(v){for(let i=0;v&&i<24;i++,v=v.superview()){if(v.isHidden()||Number(v.alpha())<0.05)return false;}return true;}
 function detach(){if(pet){pet.setHidden_(true);pet.removeFromSuperview();}pet=null;parent=null;}
 function findHome(){return views('SBRootFolderView').find(v=>v.window()&&visible(v))||null;}
 function attach(v){detach();if(!v)return;parent=v;pet=IV.alloc().initWithImage_(frames[0]);pet.setUserInteractionEnabled_(false);pet.setAccessibilityElementsHidden_(true);pet.setContentMode_(1);v.addSubview_(pet);whenGone(pet,'setHidden:',1);}
 function tick(){
  if(!enabled)return;
  if(!parent||!parent.window()||!visible(parent)){if(pet)detach();if(ticks++%8===0)attach(findHome());return;}
  if(!pet||!pet.superview()){detach();return;}
  const b=parent.bounds();if(!Array.isArray(b)||b[2]<100||b[3]<100){pet.setHidden_(true);return;}
  const w=Math.min(80,Math.max(32,Number(pref('size'))||48)),h=w*0.75;
  const sleep=!!pref('sleep')&&(ticks%240>174), speed=Math.min(40,Math.max(8,Number(pref('speed'))||21));
  const lo=b[0]+8,hi=b[0]+Math.max(8,b[2]-w-8); if(!sleep){x+=dir*speed/8;if(x>=hi||x<=lo){x=Math.min(hi,Math.max(lo,x));dir=-dir;}phase=(phase+1)%4;}
  const y=b[1]+Math.max(4,b[3]-h-96);pet.setFrame_([Math.max(lo,Math.min(hi,x)),y,w,h]);pet.setImage_(frames[sleep?8:(dir>0?0:4)+phase]);pet.setHidden_(false);ticks++;
 }
 function start(){if(stop)return;attach(findHome());stop=every(0.125,tick);}
 onSwitch(on=>{enabled=!!on;if(!enabled){if(stop)stop();stop=null;detach();}else start();});
 start();log('SpringPet: native image view ready');
})();
