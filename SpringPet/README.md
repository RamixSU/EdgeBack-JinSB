# SpringPet for JinSB 2.0 (experimental)

Single SpringBoard script, no per-app injection. Orange tabby walks at 8 FPS and occasionally naps using nine original PNG frames. Settings: size, walking speed, naps. Image view is noninteractive and excluded from accessibility. It is attached only to a visible SBRootFolderView, not a system-wide window. Disabling removes the view and stops the timer; if that class is absent the tweak stops. No network or data collection, no gesture hooks, no modifications to icons.

Build: `python3 build.py` (uses ImageMagick). `node test.js` runs a mock lifecycle test, not physical-device validation. JinSB source format: https://github.com/34306/jinsb/blob/main/source_template/README.md. The exact SpringBoard class on iOS 27.2.1 and display behavior still need real-device testing. Disable automatic injection during testing, and if SpringBoard is unstable stop using the tweak.
