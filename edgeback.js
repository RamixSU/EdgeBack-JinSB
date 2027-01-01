// EdgeBack 0.1.0: app-local UIKit navigation, never reads touch events.
(function () {
  'use strict';
  const Nav = cls('UINavigationController');
  const Edge = cls('UIScreenEdgePanGestureRecognizer');
  const Responder = cls('UIResponder');
  if (!Nav || !Edge || !Responder) { log('EdgeBack: UIKit unavailable'); return; }
  let enabled = true;
  const installed = [];
  const same = (a,b) => !!a && !!b && !!a.isEqual_(b);
  const isNav = x => !!x && !!x.isKindOfClass_('UINavigationController');
  const findNav = x => {
    for (let n=0; x && n<24; n++, x=x.nextResponder()) {
      if (isNav(x)) return x;
      if (x.isKindOfClass_('UIViewController')) {
        const nav=x.navigationController(); if(nav) return nav;
      }
    }
    return null;
  };
  function eligible(nav) {
    if (!enabled || !nav || !nav.isViewLoaded() || !nav.view().window()) return false;
    if (nav.presentedViewController() || nav.transitionCoordinator()) return false;
    const stack=nav.viewControllers();
    if (!Array.isArray(stack) || stack.length<2) return false;
    const top=nav.topViewController();
    if(!top || !same(top,nav.visibleViewController()) || top.presentedViewController()) return false;
    // Respect screens that explicitly disable the native back gesture.
    const native=nav.interactivePopGestureRecognizer();
    if(!native || !native.isEnabled()) return false;
    // Preserve native RTL edge gesture rather than installing a duplicate.
    if(native.isKindOfClass_('UIScreenEdgePanGestureRecognizer') && (Number(native.edges()) & 8)) return false;
    return true;
  }
  function refresh(rec) { rec.gesture.setEnabled_(eligible(rec.nav)); }
  function add(nav) {
    if(!nav || !nav.isViewLoaded() || !nav.view().window()) return;
    let rec=installed.find(r=>same(r.nav,nav));
    if(rec) { refresh(rec); return; }
    // A dedicated responder provides a valid, zero-argument target-action.
    // The hook below handles only this object, never ordinary responders.
    const target=Responder.alloc().init();
    const gesture=Edge.alloc().initWithTarget_action_(target,'reloadInputViews');
    if(!gesture || !target) return;
    gesture.setEdges_(8); // UIRectEdgeRight
    gesture.setCancelsTouchesInView_(false);
    gesture.setEnabled_(false);
    gesture.setName_('ramix.edgeback');
    rec={nav,gesture,target}; installed.push(rec);
    nav.view().addGestureRecognizer_(gesture); refresh(rec);
  }
  function scan() {
    for(let i=installed.length-1;i>=0;i--) {
      const r=installed[i];
      if(!r.nav.isViewLoaded() || !r.nav.view().window()) {
        r.gesture.setEnabled_(false); const view=r.gesture.view(); if(view)view.removeGestureRecognizer_(r.gesture);
        installed.splice(i,1);
      } else refresh(r);
    }
    if(enabled) for(const bar of views('UINavigationBar')) add(findNav(bar));
  }
  hook('UIResponder','reloadInputViews',(self,orig)=>{
    const rec=installed.find(r=>same(r.target,self));
    if(!rec) return orig();
    // UIPanGestureRecognizer invokes the target continuously; only commit on ended.
    if(Number(rec.gesture.state())!==3 || !eligible(rec.nav)) return;
    const p=rec.gesture.translationInView_(rec.nav.view());
    const v=rec.gesture.velocityInView_(rec.nav.view());
    const min=Math.max(40,Math.min(160,Number(pref('threshold'))||74));
    if(!Array.isArray(p)||!Array.isArray(v)||p[0]>-min||Math.abs(p[0])<Math.abs(p[1])*1.5||v[0]>80) return;
    const old=rec.nav.topViewController();
    after(0,()=>{ if(eligible(rec.nav)&&same(old,rec.nav.topViewController())) rec.nav.popViewControllerAnimated_(true); });
  });
  hook('UIViewController','viewDidAppear:',(self,orig,animated)=>{
    orig(animated); if(enabled) { add(isNav(self)?self:self.navigationController()); after(0,scan); }
  });
  onPrefs(scan);
  onSwitch(on=>{ enabled=!!on; if(!enabled) { for(const r of installed) {r.gesture.setEnabled_(false); const view=r.gesture.view(); if(view)view.removeGestureRecognizer_(r.gesture);} installed.length=0; } else scan(); });
  after(0,scan);
  log('EdgeBack: app-local right-edge navigation ready');
})();
