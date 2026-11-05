"""Redo only the 14 rejected V12.5 sound effects.

The 19 approved effects and the two approved background compositions were
copied byte-for-byte from V12.5 into audio-preview-v126 and are never rewritten.
This is original sound synthesis, *not* purported field or foley recordings.
"""
from pathlib import Path
import math

import numpy as np
from generate_audio_v125 import Cue, SR, tvec, env, pitch_sweep, filt, save_ogg

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'audio-preview-v126'

REWORK = {
    'MERGE': 1.94,
    'START': 2.50,
    'VICTORY': 3.22,
    'DEFEAT': 2.75,
    'FIRE_CAST': 1.20,
    'SHADOW': 1.30,
    'POISON': 1.19,
    'HEAL': 1.63,
    'SHIELD': 1.35,
    'TIME': 1.57,
    'WOLF_BITE': .92,
    'WOLF_HOWL': 2.15,
    'DEATH': 1.31,
    'PET_FADE': 1.31,
}


def soft_tom(c, at, f=100, length=.45, amp=.65, pan=0):
    t=tvec(length)
    freq=f*(1 + .75*np.exp(-t*27))
    core=np.sin(2*np.pi*np.cumsum(freq)/SR)*np.exp(-t*9)
    skin=filt(c.rng.normal(size=len(t)),hi=440)*np.exp(-t*20)
    c.put(at,(core+.22*skin)*env(t,.004,.1),amp,pan)


def brass(c, at, note, length=1.2, amp=.22, pan=0):
    t=tvec(length);x=np.zeros(len(t))
    vibrato=.0018*np.sin(2*np.pi*4.3*t)
    phase=2*np.pi*np.cumsum(note*(1+vibrato))/SR
    for i in range(1,8):x+=np.sin(phase*i+.15*i)/(i**1.55)
    e=np.minimum(1,t/.12)*np.minimum(1,(length-t)/.32)*np.exp(-t*.42)
    c.put(at,x*e,amp,pan)


def orchestral_chord(c,at,notes,d=1.5,amp=.14):
    for i,n in enumerate(notes):brass(c,at+.025*i,n,d,amp,(i-(len(notes)-1)/2)*.24)


def breath(c,at,d,amp=.45,lo=75,hi=1450,reverse=False,pan=0):
    t=tvec(d);z=filt(c.rng.normal(size=len(t)),lo=lo,hi=hi)
    shape=np.sin(np.pi*np.clip(t/d,0,1))**1.4
    shape*=.25+.75*((t/d) if reverse else (1-t/d))
    c.put(at,z*shape*env(t,.05,.08),amp,pan)


def glass(c,at,f=960,d=.55,amp=.3,pan=0):
    t=tvec(d);s=np.zeros(len(t))
    for n,m in enumerate((1,2.7,3.95,5.14)):
        s+=np.sin(2*np.pi*f*m*t)*np.exp(-t*(5+n*3))/(1+n*2.5)
    c.put(at,s*env(t,.003,.08),amp,pan)


def bubbling(c,at,d=.72,amp=.35):
    for _ in range(14):
        t0=at+c.rng.uniform(0,d-.09);length=c.rng.uniform(.055,.14)
        f0=c.rng.uniform(120,430);t=tvec(length)
        freq=f0*(1+.34*t/length)
        x=np.sin(2*np.pi*np.cumsum(freq)/SR)*np.exp(-t*27)
        c.put(t0,x,amp*c.rng.uniform(.13,.39),c.rng.uniform(-.75,.75))


def airy_swell(c,at,d=.95,amp=.25,hi=3400):
    t=tvec(d);z=filt(c.rng.normal(size=len(t)),lo=260,hi=hi)
    e=np.sin(np.pi*np.clip(t/d,0,1))**2*env(t,.07,.08)
    c.put(at,z*e,amp)


def chime_chord(c,at,notes,spacing=.12,amp=.20):
    for i,f in enumerate(notes):glass(c,at+i*spacing,f,.8,amp,pan=(i-(len(notes)-1)/2)*.3)


def make(code,d,seed):
    c=Cue(d,seed)
    if code=='MERGE':
        # Two distant, opposite-panned soft currents meet in a single warm low impact.
        breath(c,.06,1.30,.70,hi=1350,reverse=True,pan=-.82)
        breath(c,.14,1.26,.70,hi=1480,reverse=True,pan=.82)
        c.sweep(.23,.96,130,310,.23,2,attack=.14,decay=.45,pan=-.7)
        c.sweep(.25,.98,160,360,.21,2,attack=.15,decay=.5,pan=.7)
        soft_tom(c,1.11,88,.57,.73);chime_chord(c,1.14,[440,554,659],.095,.17)
        airy_swell(c,1.18,.45,.11,1600)
    elif code=='START':
        for at,f in ((.06,78),(.45,82),(.83,90)):
            soft_tom(c,at,f,.57,.70);breath(c,at+.015,.33,.11,hi=940)
        orchestral_chord(c,.45,[146.83,220,293.66],1.70,.24)
        brass(c,1.21,392,1.14,.21)
        glass(c,2.00,780,.45,.10)
    elif code=='VICTORY':
        for at in (.12,.71,1.49):soft_tom(c,at,92,.4,.36)
        orchestral_chord(c,.10,[261.63,329.63,392],1.25,.17)
        orchestral_chord(c,1.26,[349.23,440,523.25],1.55,.23)
        brass(c,1.38,698.46,.89,.13)
        airy_swell(c,1.7,.77,.09,2000)
        glass(c,2.43,880,.46,.10)
    elif code=='DEFEAT':
        soft_tom(c,.06,79,.65,.68);soft_tom(c,.72,66,.72,.55)
        orchestral_chord(c,.24,[196,233.08,293.66],1.43,.13)
        orchestral_chord(c,1.26,[146.83,174.61,220],1.29,.12)
        breath(c,1.40,1.10,.17,lo=70,hi=850)
    elif code=='FIRE_CAST':
        breath(c,.02,.70,.67,lo=130,hi=1200,reverse=True)
        c.sweep(.26,.47,120,410,.24,2,attack=.10,decay=.7)
        soft_tom(c,.65,130,.31,.26)
        airy_swell(c,.62,.42,.34,2900)
    elif code=='SHADOW':
        breath(c,.03,1.02,.59,lo=66,hi=740,reverse=True,pan=-.5)
        breath(c,.14,.88,.35,lo=130,hi=1280,reverse=False,pan=.6)
        c.sweep(.38,.72,135,56,.33,2,attack=.06,decay=1.0)
        soft_tom(c,.86,65,.29,.25)
    elif code=='POISON':
        # Small glass cork, then liquid gurgle and a soft hiss, rather than piercing bleeps.
        glass(c,.06,680,.25,.35)
        bubbling(c,.19,.69,.48)
        breath(c,.29,.74,.55,lo=280,hi=1730)
        c.noise(.79,.19,.14,lo=700,hi=2800)
    elif code=='HEAL':
        airy_swell(c,.03,1.10,.19,hi=1300)
        chime_chord(c,.22,[392,493.88,587.33,784],.24,.20)
        brass(c,.63,392,.58,.045)
        glass(c,1.26,1174,.29,.11)
    elif code=='SHIELD':
        soft_tom(c,.12,115,.55,.34)
        breath(c,.10,.75,.35,lo=120,hi=1240,reverse=True)
        orchestral_chord(c,.48,[196,293.66,392],.70,.11)
        glass(c,.81,520,.40,.13)
    elif code=='TIME':
        for i,at in enumerate((.08,.31,.54,.78,.98)):
            glass(c,at,440 if i%2==0 else 360,.23,.25,pan=(-.55 if i%2 else .55))
        breath(c,.44,.94,.27,lo=150,hi=1190,reverse=True)
        orchestral_chord(c,1.09,[293.66,440],.40,.09)
    elif code=='WOLF_BITE':
        t=tvec(.56);f=125+65*np.sin(2*np.pi*19*t)*np.exp(-t*6)
        growl=np.sin(2*np.pi*np.cumsum(f)/SR)*(.45+.25*np.sin(2*np.pi*26*t))
        grunt=filt(c.rng.normal(size=len(t)),lo=95,hi=830)*np.exp(-t*4)
        c.put(.05,(growl*.6+grunt*.45)*env(t,.025,.13),.55)
        c.noise(.36,.24,.35,lo=390,hi=2900)
        soft_tom(c,.42,133,.33,.51)
    elif code=='WOLF_HOWL':
        t=tvec(1.72)
        f=290-105*t/1.72+17*np.sin(2*np.pi*3.9*t)
        phase=2*np.pi*np.cumsum(f)/SR
        vowel=(np.sin(phase)+.25*np.sin(2*phase)+.08*np.sin(3*phase))
        e=np.minimum(1,t/.26)*np.minimum(1,(1.72-t)/.33)
        c.put(.09,vowel*e,.34,-.17)
        breath(c,.18,1.53,.17,lo=180,hi=920,pan=.15)
    elif code=='DEATH':
        c.metal(.05,240,.3,.17,bright=False)
        soft_tom(c,.38,74,.73,.76)
        c.noise(.42,.72,.36,lo=80,hi=1050,curve='roll')
        glass(c,.68,380,.37,.09)
    elif code=='PET_FADE':
        breath(c,.05,1.05,.32,lo=150,hi=1100)
        airy_swell(c,.07,.85,.17,hi=2100)
        for i,f in enumerate((680,540,410)):glass(c,.28+i*.22,f,.34,.095)
    else:raise KeyError(code)
    # Compared with the previous 14 prototypes: less piercing, more headroom.
    rendered=c.render('revised')
    return np.float32(rendered*.82)


if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    for i,(code,d) in enumerate(REWORK.items()):
        result=make(code,d,22019+i*277)
        save_ogg(result,OUT/(code+'.ogg'))
        print(f'{code:13}  {d:.2f}s  RMS={np.sqrt(np.mean(result**2)):.3f}',flush=True)
