#!/usr/bin/env python3
import argparse, hashlib, json, pathlib, re
p=argparse.ArgumentParser(description='Build local JinSB repository for selected apps');p.add_argument('apps',nargs='*',help='bundle IDs; if empty, use the test list');a=p.parse_args()
root=pathlib.Path(__file__).resolve().parent; script=(root/'edgeback.js').read_text(); out=root/'public'; (out/'packages').mkdir(parents=True,exist_ok=True)
defaults={'com.apple.Preferences':'Settings','com.apple.DocumentsApp':'Files','net.ramix.sidecut':'SideCut'}
apps=a.apps or list(defaults); packages=[]
for app in dict.fromkeys(apps):
 if not re.fullmatch(r'[A-Za-z0-9.-]{1,70}',app):p.error('invalid bundle ID')
 id='net.ramix.edgeback.'+app.lower(); version='0.1.0'; meta={'id':id,'name':'EdgeBack · '+defaults.get(app,app),'version':version,'author':'Ramix','description':'Native right-edge back gesture for UIKit navigation. Experimental.','section':'Navigation','app':app}; body=meta|{'prefs':[{'key':'threshold','title':'Swipe distance (pt)','kind':'slider','default':74,'min':40,'max':160,'step':2}],'script':script}; data=json.dumps(body,ensure_ascii=False,indent=2).encode(); file=f'packages/{id}-{version}.json'; (out/file).write_bytes(data); packages.append(meta|{'file':file,'sha256':hashlib.sha256(data).hexdigest()})
(out/'repo.json').write_text(json.dumps({'name':'Ramix Tweaks','description':'Local experimental UIKit tweaks','packages':packages},ensure_ascii=False,indent=2)); print(f'Built {len(packages)} package(s) into {out}')
