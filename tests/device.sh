#!/usr/bin/env bash
set -eu
adb install dist/Hartvale.apk
adb shell am start -W -n games.hartvale.siege/.GameActivity
sleep 12
adb exec-out screencap -p > dist/launch.png
adb shell uiautomator dump /sdcard/ui.xml
adb exec-out cat /sdcard/ui.xml > work/ui.xml
python3 - <<'PY'
import xml.etree.ElementTree as ET, re, subprocess
root=ET.parse('work/ui.xml')
for node in root.iter('node'):
 if "play now" in (node.get("text","")+" "+node.get("content-desc","")).lower():
  a,b,c,d=map(int,re.findall(r'\d+',node.attrib['bounds']))
  subprocess.check_call(['adb','shell','input','tap',str((a+c)//2),str((b+d)//2)])
  break
else: raise Exception('Missing play button in Android accessibility tree')
PY
sleep 4
adb exec-out screencap -p > dist/match.png
adb shell input keyevent KEYCODE_HOME
sleep 2
adb shell am force-stop games.hartvale.siege
adb shell am start -W -n games.hartvale.siege/.GameActivity
sleep 9
adb exec-out screencap -p > dist/resume.png
adb shell uiautomator dump /sdcard/ui.xml
adb exec-out cat /sdcard/ui.xml | grep -qi resume
