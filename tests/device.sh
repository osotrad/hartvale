#!/usr/bin/env bash
set -eu
adb install dist/Hartvale.apk
adb shell am start -W -n games.hartvale.siege/.GameActivity
sleep 18
adb exec-out screencap -p > dist/launch.png
adb shell uiautomator dump /sdcard/ui.xml
adb exec-out cat /sdcard/ui.xml > work/ui.xml
python3 - <<'PY'
import xml.etree.ElementTree as ET, re, subprocess
root=ET.parse('work/ui.xml')
print('Title:',[node.get('text') for node in root.iter('node') if node.get('text')][:18])
for node in root.iter('node'):
 if "play now" in (node.get("text","")+" "+node.get("content-desc","")).lower():
  a,b,c,d=map(int,re.findall(r'\d+',node.attrib['bounds']))
  subprocess.check_call(['adb','shell','input','tap',str((a+c)//2),str((b+d)//2)])
  break
else:
 # Some Android WebViews only expose the root until accessibility is enabled.
 # Derive the first navigation button from the title layout on this Pixel profile.
 import struct
 with open('dist/launch.png','rb') as f: w,h=struct.unpack('>II',f.read(24)[16:24])
 assert w>h
 unit=min(1.34,w/1210,h/510)
 subprocess.check_call(['adb','shell','input','tap',str(round(w*.05+240*unit)),str(round(h*.5-10*unit))])
PY
sleep 4
adb exec-out screencap -p > dist/match.png
adb shell uiautomator dump /sdcard/ui.xml
adb exec-out cat /sdcard/ui.xml > work/match.xml
python3 -c 'import xml.etree.ElementTree as ET;print("In game:", [n.get("text") for n in ET.parse("work/match.xml").iter("node") if n.get("text")][:32])'
adb shell input keyevent KEYCODE_HOME
sleep 2
adb shell am force-stop games.hartvale.siege
adb shell am start -W -n games.hartvale.siege/.GameActivity
sleep 9
adb exec-out screencap -p > dist/resume.png
adb shell uiautomator dump /sdcard/ui.xml
adb exec-out cat /sdcard/ui.xml > work/resume.xml
python3 -c 'import xml.etree.ElementTree as ET;print("After restart:", [n.get("text") for n in ET.parse("work/resume.xml").iter("node") if n.get("text")][-20:])'
grep -qi resume work/resume.xml
