# EdgeBack for JinSB 2.0 — experimental 0.1.0

Uses a native `UIScreenEdgePanGestureRecognizer` and a normal `UINavigationController.popViewController(animated:)` transition; the existing left-edge gesture is untouched. No raw touch logging, system-wide input hook, keyboard hook, network access, kernel code, or SpringBoard modification. Does not provide interactive right-edge animation or a generic back action outside UIKit. It will do nothing when there is no normal navigation stack or when native back is disabled; right-to-left native gestures are left alone.

The published JinSB third-party API does not expose a documented custom target-class constructor; this prototype uses a dedicated `UIResponder` object as the gesture target, and only handles callbacks on those objects. This implementation is untested on physical iOS. Use a disposable test screen first; don't enable automatic re-injection. Disable the tweak's switch and close the affected test app if it behaves incorrectly.

`python3 build.py` builds Settings, Files and SideCut packages. `python3 build.py com.example.app another.bundle.id` selects different apps. The source format follows https://github.com/34306/jinsb/blob/main/source_template/README.md. Serve ONLY the generated `public` directory from a trusted local server and add the source URL in JinSB. Each package is app-specific as required by the official format. The user must choose the app in JinSB 2.0; this is not a global tweak. Files and SideCut are candidates, not claimed compatible. No real device validation.

## SpringPet
An experimental animated Home Screen cat; see [SpringPet](SpringPet/README.md).
