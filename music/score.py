"""Render Hartvale's two original looping cues with the system GM instruments."""
import ctypes as C
import numpy as np
import subprocess
import random
from pathlib import Path

lib=C.CDLL('libfluidsynth.so.3')
ptr=C.c_void_p
lib.new_fluid_settings.restype=ptr
lib.new_fluid_synth.restype=ptr
settings=ptr(lib.new_fluid_settings())
lib.fluid_settings_setnum(settings,b'synth.gain',C.c_double(0.65))
sf=b'/usr/share/sounds/sf2/TimGM6mb.sf2'
sr=44100
def render(war):
    rng=random.Random(43)
    syn=ptr(lib.new_fluid_synth(settings))
    assert lib.fluid_synth_sfload(syn,sf,1)>=0
    for i,program in enumerate([24,46,49,73,42,60,47,48]):
        lib.fluid_synth_program_change(syn,i,program)
    events=[]
    unit=0.181 if war else 0.287
    def note(t,ch,n,v,length):
        if n:
            events.append((round(t*unit*sr),ch,n,v))
            events.append((round((t+length)*unit*sr),ch,n,0))
    chords=[
        (38,45,53,57,62),(34,41,53,58,62),(41,48,53,57,60),(36,43,52,55,60),
        (31,38,50,55,58),(34,41,53,58,62),(36,43,52,55,60),(33,40,52,57,61)]
    phrases=[
        [(0,74,4),(5,76,1),(6,77,2),(8,81,3)],
        [(0,79,3),(3,77,2),(5,76,1),(6,74,5)],
        [(2,72,1),(3,74,2),(6,77,3),(9,76,1),(10,74,1)],
        [(0,72,8)],
        [(0,67,3),(3,70,2),(6,74,3),(9,72,1),(10,70,1)],
        [(0,69,2),(3,70,2),(6,74,4)],
        [(0,72,3),(3,76,3),(6,79,3),(9,77,2)],
        [(0,76,6),(6,73,3)]]
    if war: chords=[chords[i] for i in [0,0,1,4,0,3,1,7]]
    bars=16 if war else 24
    for bar in range(bars):
        t=bar*12
        chord=chords[bar%8]
        root=chord[0]
        for n in chord[:3]:
            note(t,2,n,56 if war else 40,11.8)
        if war:
            for step in [0,3,5,6,9,10]:
                note(t+step,4,root+12 if step%6==3 else root,rng.randrange(61,89),.84)
            for step in [0,3,6,9]:
                for n in chord[2:]:
                    note(t+step,7,n,59 if step%6 else 70,1.3)
            for step in [0,5,6,10] if bar%2 else [0,6,9]:
                note(t+step,6,38 if step%3==0 else 45,83 if step%6==0 else 57,1.5)
            if bar%4 in (0,1,2):
                note(t,5,chord[3],71,5.25)
                note(t+6,5,chord[4],76,4.8)
            if bar%4==0: note(t,9,49,46,2)
        else:
            pattern=[0,1,2,3,4,3,1,2,3,4,3,2] if bar%2==0 else [0,1,3,4,2,1,0,1,2,3,1,2]
            for i,k in enumerate(pattern):
                if i==11 or (bar>15 and i%2): continue
                note(t+i,0,chord[k]+(12 if k<2 else 0),rng.randrange(48,66),1.93)
            for i in [0,3,6,9]:
                note(t+i,1,chord[(i//3+1)%5]+12,rng.randrange(40,55),2.8)
            if 4<=bar<=17 or bar>=22:
                for offset,n,length in phrases[bar%8]:
                    note(t+offset,3 if bar<16 else 4,n if bar<16 else n-12,53,length*.95)
    length=round(12*bars*sr*unit)
    track=np.zeros((length+3*sr,2),dtype=np.float32)
    cursor=0
    for pos,ch,n,v in sorted(events)+[(len(track),0,0,0)]:
        if pos>cursor:
            addr=ptr(track[cursor:].ctypes.data)
            lib.fluid_synth_write_float(syn,pos-cursor,addr,0,2,addr,1,2)
        if v:lib.fluid_synth_noteon(syn,ch,n,v)
        else:lib.fluid_synth_noteoff(syn,ch,n)
        cursor=pos
    track[:3*sr]+=track[length:]
    track=track[:length]
    track*=.81/np.abs(track).max()
    out=Path('game/assets')/('siege.ogg' if war else 'marches.ogg')
    subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','libvorbis','-q:a','3','-y',str(out)],input=track.tobytes(),check=True)
    lib.delete_fluid_synth(syn)
render(False)
render(True)
