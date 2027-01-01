const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const src=fs.readFileSync('edgeback.js','utf8');
function fixture({depth=2,modal=false,rtl=false,allow=true}={}) {
 const hooks={}, queue=[], records=[], events={}; let pops=0;
 function obj(p={}){return Object.assign({isEqual_:function(o){return this===o},isKindOfClass_:()=>false,nextResponder:()=>null},p)}
 const top=obj({presentedViewController:()=>null}), view=obj({window:()=>({}),addGestureRecognizer_:g=>{records.push(g);g.owner=view},removeGestureRecognizer_:g=>{g.owner=null}});
 const nav=obj({isKindOfClass_:c=>c==='UINavigationController'||c==='UIViewController',isViewLoaded:()=>true,view:()=>view,presentedViewController:()=>modal?{}:null,transitionCoordinator:()=>null,viewControllers:()=>Array(depth).fill(top),topViewController:()=>top,visibleViewController:()=>top,interactivePopGestureRecognizer:()=>obj({isEnabled:()=>allow,isKindOfClass_:()=>true,edges:()=>rtl?8:2}),popViewControllerAnimated_:a=>{assert.equal(a,true);pops++}});
 const bar=obj({nextResponder:()=>nav}); const cls=n=>n==='UIResponder'?{alloc:()=>({init:()=>obj()})}:n==='UIScreenEdgePanGestureRecognizer'?{alloc:()=>({initWithTarget_action_:(target,action)=>obj({target,action,phase:3,dx:-100,dy:5,vx:-200,owner:null,setEdges_:function(v){this.edge=v},setCancelsTouchesInView_:()=>{},setEnabled_:function(v){this.enabled=v},setName_:()=>{},state:function(){return this.phase},translationInView_:function(){return [this.dx,this.dy]},velocityInView_:function(){return [this.vx,0]},view:function(){return this.owner}})})}:{};
 vm.runInNewContext(src,{cls,hook:(c,s,f)=>hooks[c+' '+s]=f,after:(_,f)=>queue.push(f),onPrefs:f=>events.prefs=f,onSwitch:f=>events.switch=f,log:()=>{},views:()=>[bar],pref:()=>74});
 const flush=()=>{while(queue.length)queue.shift()()};flush();assert.equal(records.length,1);
 function action(){hooks['UIResponder reloadInputViews'](records[0].target,()=>{throw Error('wrong target')});flush();return pops}
 return {records,action,events,hooks,flush,get pops(){return pops}};
}
let f=fixture();assert.equal(f.records[0].edge,8);assert.equal(f.action(),1);
f=fixture();f.records[0].phase=2;assert.equal(f.action(),0);
f=fixture();f.records[0].dx=-32;assert.equal(f.action(),0);
f=fixture();f.records[0].dy=200;assert.equal(f.action(),0);
f=fixture();f.records[0].dx=100;assert.equal(f.action(),0);
f=fixture({depth:1});assert.equal(f.records[0].enabled,false);assert.equal(f.action(),0);
f=fixture({modal:true});assert.equal(f.action(),0);
f=fixture({rtl:true});assert.equal(f.action(),0);
f=fixture({allow:false});assert.equal(f.action(),0);
f=fixture();f.events.switch(false);assert.equal(f.records[0].enabled,false);assert.equal(f.records[0].owner,null);let original=0;f.hooks['UIResponder reloadInputViews'](f.records[0].target,()=>original++);assert.equal(original,1);
console.log('PASS 10 mocked gesture/lifecycle cases (not real iOS)');
