"""Eternal Legion V12.5 — second-pass *original* sound design for audition.

One cinematic, layered sound per action. These are synthesized sound-design
prototypes, not recordings licensed from a professional library. Only promote
individual cues into combat after producer approval.

Run: python3 tools/generate_audio_v125.py
"""
from pathlib import Path
import math
import subprocess
import tempfile
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 32000
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'audio-preview-v125'
OUT.mkdir(parents=True, exist_ok=True)

CATALOG = [
 ('BUY','Mua tướng / trang bị · đồng xu kim loại', 'buy',.78),
 ('REROLL','Làm mới cửa hàng · lật thẻ', 'reroll',.70),
 ('EQUIP','Mặc trang bị · cài giáp', 'equip',.68),
 ('UNEQUIP','Tháo trang bị · gỡ khóa giáp', 'unequip',.62),
 ('FORGE','Rèn trang bị · búa đe, tia lửa', 'forge',1.55),
 ('MERGE','Hợp nhất / nâng sao · hai dòng năng lượng giao hòa', 'merge',1.75),
 ('DEPLOY','Tướng ra sân · bước chân thiết giáp', 'deploy',.89),
 ('RECALL','Thu hồi tướng · lướt về doanh trại', 'recall',.76),
 ('START','Bắt đầu trận · trống, kèn chiến', 'start',2.20),
 ('VICTORY','Chiến thắng · khải hoàn', 'victory',3.00),
 ('DEFEAT','Thất bại · trống trầm và kèn hạ', 'defeat',2.75),
 ('SWORD','Kiếm chém · lưỡi thép lướt', 'sword',.71),
 ('BOW','Cung bắn · dây bật, mũi tên lao', 'bow',.72),
 ('ARROW_HIT','Tên va mục tiêu · gỗ, giáp', 'arrow_hit',.57),
 ('FIRE_CAST','Hỏa thuật · gom nhiệt và phóng', 'fire_cast',.95),
 ('FIRE_BOOM','Cầu lửa nổ · sức ép và tàn lửa', 'fire_boom',1.35),
 ('ICE','Băng thuật · băng kết tinh, vỡ', 'ice',1.18),
 ('LIGHTNING','Sấm sét · phóng điện, đánh trúng', 'lightning',.96),
 ('WATER','Thủy triều · dòng nước cuộn, đập', 'water',1.27),
 ('SHADOW','Hư không / ám thuật · ma lực hút', 'shadow',1.12),
 ('POISON','Độc thuật · hơi độc, bình vỡ', 'poison',1.08),
 ('HEAL','Hồi máu · làn sáng ấm', 'heal',1.34),
 ('SHIELD','Khiên bảo hộ · màn chắn bật lên', 'shield',1.12),
 ('TIME','Cường hóa thời gian · tiếng cơ cấu đồng hồ', 'time',1.32),
 ('CANNON','Pháo thủ · giật nòng, đạn nổ', 'cannon',1.36),
 ('LASER','Mắt cơ giới · tia quét', 'laser',.87),
 ('WOLF_BITE','Sói / linh thú cắn · gầm thấp', 'wolf_bite',.77),
 ('WOLF_HOWL','Sói hú · hú xa trong chiến trận', 'wolf_howl',1.90),
 ('WINGS','Ưng linh · vỗ cánh mạnh', 'wings',1.03),
 ('SUMMON','Triệu hồi linh thú · mở pháp trận', 'summon',1.57),
 ('DEATH','Tướng gục · giáp đổ và chạm đất', 'death',1.14),
 ('PET_FADE','Linh thú tan biến · tinh thể rơi', 'pet_fade',1.14),
 ('HIT','Trúng đòn · va chạm nặng', 'hit',.58),
]

def filt(x,lo=None,hi=None):
    if lo is not None and hi is not None:
        return sosfilt(butter(2,[lo,hi],btype='bandpass',fs=SR,output='sos'),x)
    if lo is not None:
        return sosfilt(butter(2,lo,btype='highpass',fs=SR,output='sos'),x)
    if hi is not None:
        return sosfilt(butter(2,hi,btype='lowpass',fs=SR,output='sos'),x)
    return x

def tvec(d):
    return np.arange(max(1,int(d*SR)),dtype=np.float64)/SR

def env(t,attack=.006,release=.08):
    duration=(t[-1]+1/SR)
    return np.minimum(1,t/max(.001,attack))*np.minimum(1,(duration-t)/max(.001,release))

def pitch_sweep(f0,f1,t):
    length=max(.001,t[-1]+1/SR)
    freq=f0*np.power(max(.001,f1)/f0,t/length)
    return np.sin(2*np.pi*np.cumsum(freq)/SR)

class Cue:
    def __init__(self,duration,seed):
        self.n=int(duration*SR);self.x=np.zeros((self.n,2),np.float32);self.rng=np.random.default_rng(seed)
    def put(self,offset,y,gain=1.,pan=0.):
        at=max(0,int(offset*SR));count=min(len(y),self.n-at)
        if count<=0:return
        angle=(np.clip(pan,-1,1)+1)*math.pi/4
        self.x[at:at+count,0]+=np.asarray(y[:count]*gain*math.cos(angle),dtype=np.float32)
        self.x[at:at+count,1]+=np.asarray(y[:count]*gain*math.sin(angle),dtype=np.float32)
    def noise(self,at,d,amp=.3,lo=170,hi=5000,curve='burst',pan=0):
        t=tvec(d);z=self.rng.normal(0,1,len(t))
        z=filt(z,lo,hi) if lo and hi else filt(z,hi=hi)
        if curve=='swoosh':v=(np.sin(np.pi*np.clip(t/d,0,1))**1.8)*env(t,.045,.06)
        elif curve=='roll':v=np.exp(-t*2.1)*env(t,.014,.03)
        elif curve=='breath':v=(.3+.7*np.sin(np.pi*np.clip(t/d,0,1)))*env(t,.05,.08)
        else:v=np.exp(-t/max(.025,d*.22))*env(t,.003,.06)
        self.put(at,z*v,amp,pan)
    def sweep(self,at,d,f0,f1,amp=.3,harmonics=2,attack=.007,decay=2.,pan=0.):
        t=tvec(d);v=np.zeros(len(t))
        for i in range(1,harmonics+1):v+=pitch_sweep(f0*i,f1*i,t)/i**1.7
        e=np.exp(-t*decay)*env(t,attack,.04)
        self.put(at,v*e,amp,pan)
    def metal(self,at,pitch=740,d=.65,amp=.52,pan=0,bright=True):
        t=tvec(d);s=np.zeros(len(t))
        for k,ratio in enumerate([1,2.013,2.786,4.17,5.62]):
            s+=np.sin(2*np.pi*pitch*ratio*t+.7*k)*np.exp(-t*(5.2+3.3*k))/(2.6+k*1.65)
        self.put(at,s*env(t,.001,.03),amp,pan)
        self.noise(at,.055,amp*.22,lo=1600 if bright else 450,hi=9000 if bright else 2200,pan=pan)
    def thud(self,at,d=.45,amp=.65,f=105,pan=0):
        t=tvec(d)
        x=pitch_sweep(f*1.8,f*.48,t)*np.exp(-t*12)+.17*np.sin(2*np.pi*f*t)*np.exp(-t*20)
        self.put(at,x*env(t,.004,.045),amp,pan)
        self.noise(at,.17,amp*.24,lo=75,hi=680,pan=pan)
    def air(self,at,d=.48,amp=.46,pan=0,hi=4300):
        self.noise(at,d,amp,lo=310,hi=hi,curve='swoosh',pan=pan)
    def chime(self,at,pitch=520,d=.8,amp=.33,pan=0):
        self.metal(at,pitch,d,amp,pan,True)
    def room(self):
        original=self.x.copy()
        for delay,amount,ping in ((.043,.18,True),(.089,.12,False),(.181,.075,True),(.297,.038,False)):
            shift=int(SR*delay)
            if shift<self.n:
                self.x[shift:,0]+=original[:-shift,1 if ping else 0]*amount
                self.x[shift:,1]+=original[:-shift,0 if ping else 1]*amount
    def render(self,kind):
        self.room()
        z=np.tanh(self.x*1.35)
        rms=float(np.sqrt(np.mean(z**2)+1e-12));peak=float(np.max(np.abs(z)))
        # Loudness target: clear previews without harsh clipping.
        wanted=.17 if kind in ('buy','reroll','equip','unequip','recall','wings','pet_fade') else .21
        gain=min(wanted/max(rms,.001),.91/max(peak,.001))
        z*=gain
        ramp=min(int(.018*SR),len(z)//5)
        z[:ramp]*=np.linspace(0,1,ramp)[:,None]
        z[-ramp:]*=np.linspace(1,0,ramp)[:,None]
        return np.asarray(z,dtype=np.float32)

def make_cue(kind,d,seed):
    c=Cue(d,seed)
    if kind=='buy':
        c.metal(.015,1080,.34,.64,-.4);c.metal(.145,1460,.49,.50,.48);c.metal(.31,1910,.34,.17,.1)
    elif kind=='reroll':
        for i in range(5):c.noise(.035+i*.085,.17,.32,lo=540,hi=2600,pan=(-1)**i*.5)
        c.air(.31,.27,.20);c.metal(.49,890,.20,.32)
    elif kind=='equip':
        c.air(.025,.26,.25,hi=2200);c.metal(.18,630,.35,.68);c.thud(.24,.27,.28,125)
    elif kind=='unequip':
        c.metal(.04,890,.37,.48);c.air(.11,.38,.24,pan=.3);c.noise(.35,.14,.17,lo=420,hi=1700)
    elif kind=='forge':
        c.thud(.08,.48,.70,115,-.3);c.metal(.085,490,.82,.76,-.3)
        c.thud(.61,.45,.84,105,.3);c.metal(.63,710,.81,.83,.3)
        for i in range(8):c.metal(.75+i*.064,1300+i*75,.23,.08,pan=(i%3-1)*.6)
    elif kind=='merge':
        c.air(.06,1.14,.46,pan=-.5,hi=3300);c.air(.12,1.08,.43,pan=.5,hi=2800)
        c.sweep(.06,1.27,220,840,.51,3,attack=.06,decay=.7,pan=-.4)
        c.sweep(.09,1.25,280,1000,.43,3,attack=.07,decay=.75,pan=.4)
        c.thud(1.00,.56,.59,72)
        for i,f in enumerate([620,930,1240]):c.chime(1.03+i*.092,f,.53,.33,pan=(i-1)*.37)
    elif kind=='deploy':
        c.air(.025,.33,.26,hi=1600);c.thud(.23,.55,.83,88);c.metal(.285,360,.35,.37,pan=.2)
    elif kind=='recall':
        c.air(.01,.53,.42,hi=2300);c.sweep(.02,.5,720,190,.37,3,decay=1.1);c.chime(.48,640,.2,.24)
    elif kind=='start':
        for at in [0,.39,.79]:c.thud(at,.52,.72,90)
        for f in [147,220,294]:c.sweep(.30,1.72,f,f*1.04,.28,5,attack=.22,decay=.45)
        c.metal(1.69,580,.43,.36)
    elif kind=='victory':
        for i,m in enumerate([62,65,69,74,77,81]):
            f=440*2**((m-69)/12)
            c.sweep(.1+i*.28,1.04,f,f*1.002,.39,5,attack=.08,decay=1.4,pan=(-1)**i*.35)
        for at in [.1,.96,1.9]:c.thud(at,.45,.47,94)
        c.metal(2.02,1174,.74,.29)
    elif kind=='defeat':
        for at in [.08,.73]:c.thud(at,.59,.75,66)
        for i,m in enumerate([57,53,50,45]):
            f=440*2**((m-69)/12);c.sweep(.25+i*.45,1.13,f,f*.94,.28,4,attack=.15,decay=1.1)
        c.air(1.7,.84,.23,hi=1300)
    elif kind=='sword':
        c.air(.04,.33,.94,hi=7200);c.sweep(.08,.35,1450,330,.20,2,decay=4.0)
        c.metal(.315,530,.32,.23)
    elif kind=='bow':
        c.noise(.015,.10,.23,lo=400,hi=3200)
        c.sweep(.04,.28,480,93,.41,4,decay=11)
        c.air(.12,.48,.65,hi=6100)
    elif kind=='arrow_hit':
        c.thud(.03,.36,.60,130);c.noise(.045,.17,.38,lo=600,hi=4200);c.metal(.09,390,.27,.17)
    elif kind=='fire_cast':
        c.air(.03,.70,.55,hi=3300);c.sweep(.13,.68,105,490,.34,3,decay=.9)
        c.noise(.47,.4,.51,lo=120,hi=2800,curve='breath')
    elif kind=='fire_boom':
        c.air(.02,.32,.52,hi=2200);c.thud(.20,1.02,1.,79)
        c.noise(.20,.90,.83,lo=90,hi=2600,curve='roll')
        for i in range(11):c.noise(.31+i*.068,.18,.08,lo=800,hi=9500,pan=(i%3-1)*.7)
    elif kind=='ice':
        c.air(.02,.42,.21,hi=4200)
        for i,f in enumerate([930,1280,1720,2400]):c.chime(.18+i*.1,f,.52,.39,pan=(-1)**i*.4)
        c.noise(.69,.36,.63,lo=1350,hi=9500)
    elif kind=='lightning':
        for i in range(4):c.noise(.03+i*.13,.115,.75,lo=950,hi=11800,pan=(-1)**i*.55)
        c.sweep(.03,.36,2400,190,.52,3,decay=2.3)
        c.thud(.45,.43,.52,95)
    elif kind=='water':
        c.air(.01,.82,.78,hi=1250)
        for i in range(4):c.noise(.12+i*.19,.38,.30,lo=100,hi=1300,curve='breath',pan=(-1)**i*.5)
        c.thud(.73,.43,.33,92)
    elif kind=='shadow':
        c.sweep(.03,.86,220,45,.50,5,attack=.1,decay=1)
        c.air(.17,.83,.52,hi=1000)
        c.metal(.79,490,.27,.12)
    elif kind=='poison':
        c.noise(.02,.75,.50,lo=200,hi=1800,curve='breath')
        c.noise(.43,.29,.65,lo=480,hi=5100)
        c.metal(.43,1360,.23,.19)
    elif kind=='heal':
        c.air(.04,.82,.29,hi=2200)
        for i,f in enumerate([440,554,660,880]):c.chime(.12+i*.19,f,.79,.36,pan=(i-1.5)*.3)
    elif kind=='shield':
        c.air(.04,.57,.65,hi=1800);c.sweep(.06,.78,185,380,.35,3,decay=1.4)
        for f in [523,784,1047]:c.chime(.47,f,.47,.26)
    elif kind=='time':
        for i in range(5):c.metal(.03+i*.18,790+i*70,.30,.29,pan=(-1)**i*.45)
        c.sweep(.08,.93,290,580,.22,4,decay=1.0);c.thud(.92,.31,.18,100)
    elif kind=='cannon':
        c.metal(.02,320,.21,.33);c.thud(.23,1.10,1.0,64)
        c.noise(.22,.84,.88,lo=64,hi=2000,curve='roll');c.noise(.25,.16,.42,lo=1700,hi=10500)
    elif kind=='laser':
        c.sweep(.07,.54,1800,185,.71,5,decay=1.1)
        c.noise(.08,.36,.28,lo=600,hi=5700);c.thud(.57,.23,.26,125)
    elif kind=='wolf_bite':
        c.noise(.025,.39,.64,lo=100,hi=860,curve='breath')
        c.sweep(.03,.35,245,85,.40,4,decay=2.6)
        c.thud(.33,.36,.56,160)
    elif kind=='wolf_howl':
        c.sweep(.08,1.48,295,205,.49,4,attack=.20,decay=.72)
        c.noise(.20,1.34,.28,lo=150,hi=980,curve='breath')
    elif kind=='wings':
        c.air(.05,.35,.76,hi=1200);c.air(.39,.38,.68,pan=.3,hi=1500)
    elif kind=='summon':
        c.air(.08,.94,.44,hi=1650);c.sweep(.05,1.23,110,610,.49,4,attack=.16,decay=.95)
        for i,f in enumerate([440,660,880]):c.chime(.73+i*.17,f,.53,.22,pan=(i-1)*.4)
    elif kind=='death':
        c.metal(.015,280,.33,.23);c.thud(.29,.65,.86,76)
        c.metal(.34,590,.39,.30,pan=.36);c.noise(.47,.52,.24,lo=150,hi=1400,curve='roll')
    elif kind=='pet_fade':
        c.air(.01,.87,.31,hi=2400)
        for i,f in enumerate([960,740,530]):c.chime(.24+i*.18,f,.53,.23,pan=(i-1)*.5)
    elif kind=='hit':
        c.thud(.035,.42,.83,113);c.metal(.04,290,.32,.27)
    else:raise KeyError(kind)
    return c.render(kind)

def midi(n):return 440*2**((n-69)/12)

def patch_note(pitch,duration,voice,velocity=1):
    t=tvec(duration);f=midi(pitch)
    if voice=='strings':
        x=np.zeros(len(t))
        vib=np.sin(2*np.pi*5.25*t)*.0025
        for detune in [-.006,0,.006]:
            p=2*np.pi*np.cumsum(f*(1+detune+vib))/SR
            for h in range(1,7):x+=np.sin(p*h)/(h**1.28*3)
        e=np.minimum(1,t/.21)*np.minimum(1,(duration-t)/.34)
        return x*e*velocity
    if voice=='horn':
        p=2*np.pi*f*t;x=sum(np.sin(p*h+(.1*h))/(h**1.25) for h in range(1,8))
        return x*np.minimum(1,t/.095)*np.minimum(1,(duration-t)/.3)*velocity*.51
    if voice=='harp':
        p=2*np.pi*f*t;x=sum(np.sin(p*h)/(h**1.6) for h in range(1,7))
        return x*np.exp(-t*2.1)*np.minimum(1,t/.004)*np.minimum(1,(duration-t)/.06)*velocity*.9
    if voice=='flute':
        p=2*np.pi*f*t*(1+.0015*np.sin(2*np.pi*4.8*t))
        x=np.sin(p)+.14*np.sin(p*2)+.065*np.sin(p*3)
        return x*np.minimum(1,t/.09)*np.minimum(1,(duration-t)/.22)*velocity*.6
    raise KeyError(voice)

def add_note(track,at,pitch,duration,voice,volume,pan=0):
    y=patch_note(pitch,duration,voice)
    start=int(at*SR);stop=min(len(track),start+len(y));
    if start<0 or stop<=start:return
    angle=(np.clip(pan,-1,1)+1)*math.pi/4
    track[start:stop,0]+=np.float32(y[:stop-start]*volume*math.cos(angle))
    track[start:stop,1]+=np.float32(y[:stop-start]*volume*math.sin(angle))

def music(battle=False,seconds=120):
    # 96 BPM, 48 full bars, original melodic counterpoint, precisely 120 seconds.
    bpm=96;beat=60/bpm;bar=beat*4
    n=int(seconds*SR);out=np.zeros((n,2),dtype=np.float32)
    chords=[(50,53,57),(46,50,53),(53,57,60),(48,52,55),
            (43,46,50),(46,50,53),(45,49,52),(50,53,57)]
    melodies_menu=[[69,72,74,None],[72,69,67,65],[69,72,77,76],[72,69,67,None],
                   [67,70,74,72],[69,70,72,74],[73,76,73,69],[69,72,74,None]]
    melodies_battle=[[74,77,81,79],[77,74,72,70],[77,79,81,84],[79,76,74,72],
                    [74,77,79,77],[77,74,70,69],[76,73,76,79],[81,77,74,69]]
    melody=melodies_battle if battle else melodies_menu
    for b in range(48):
        at=b*bar;chord=chords[b%8]
        for i,note in enumerate(chord):
            add_note(out,at,note,bar+.1,'strings',.055,pan=(-.55,0,.55)[i])
            add_note(out,at,note-12,bar+.05,'strings',.052,pan=(-.2,.2,0)[i])
        if battle or b%2==0:
            for i,note in enumerate(chord):add_note(out,at,note,1.12,'horn',.042 if battle else .019,pan=(i-1)*.35)
        for beat_i in range(8):
            note=chord[(beat_i+(b//4))%3]+12*(1 if beat_i%4<3 else 2)
            add_note(out,at+beat_i*beat/2,note,.48,'harp',.023 if battle else .035,pan=(-.47 if beat_i%2 else .47))
        for beat_i,note in enumerate(melody[b%8]):
            if note is not None:
                add_note(out,at+beat_i*beat,note,.51 if battle else .72,'flute' if not battle else 'horn',.055 if battle else .044,pan=.15)
        if battle or b%4==0:
            for offset in ([0,beat*2] if battle else [0]):
                rng=np.random.default_rng(12345+b*17+int(offset*10));d=.34;t=tvec(d)
                boom=pitch_sweep(112,48,t)*np.exp(-t*13)*.72+filt(rng.normal(size=len(t)),hi=500)*np.exp(-t*11)*.16
                ix=int((at+offset)*SR);end=min(n,ix+len(boom));out[ix:end,:]+=np.float32(boom[:end-ix,None]*(.19 if battle else .12))
        if battle:
            # A subtle shaker pulse creates real rhythmic motion instead of a static drone.
            for i in range(4):
                t=tvec(.105);rng=np.random.default_rng(804+b*8+i)
                hiss=filt(rng.normal(size=len(t)),lo=1600,hi=7900)*np.exp(-t*42)*.017
                ix=int((at+(i+.5)*beat)*SR);end=min(n,ix+len(hiss));out[ix:end,:]+=np.float32(hiss[:end-ix,None])
    # Gentle room reflections, stereo width and final mix loud enough at 30% player volume.
    dry=out.copy()
    for delay,amp,swap in [(.092,.12,True),(.21,.10,False),(.38,.07,True)]:
        shift=int(SR*delay)
        out[shift:,0]+=dry[:-shift,1 if swap else 0]*amp
        out[shift:,1]+=dry[:-shift,0 if swap else 1]*amp
    out=np.tanh(out*4.7)
    rms=float(np.sqrt(np.mean(out**2)))
    out*=min(.155/max(.001,rms),.86/max(.001,float(np.max(np.abs(out)))))
    # Short crossfade only; unlike V12.4, no multi-second silence at either edge.
    fade=min(2500,n//4)
    out[:fade]*=np.linspace(0,1,fade)[:,None]
    out[-fade:]*=np.linspace(1,0,fade)[:,None]
    return np.float32(out)

def save_ogg(samples,path):
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        with wave.open(tmp.name,'wb') as wav:
            wav.setnchannels(2);wav.setsampwidth(2);wav.setframerate(SR)
            wav.writeframes((np.clip(samples,-1,1)*32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',tmp.name,'-c:a','libvorbis','-q:a','4',str(path)],check=True)

if __name__=='__main__':
    for idx,(code,label,kind,duration) in enumerate(CATALOG):
        samples=make_cue(kind,duration,900+idx*119)
        save_ogg(samples,OUT/(code+'.ogg'))
        print(f'{code:14} RMS={np.sqrt(np.mean(samples*samples)):.3f}  {label}',flush=True)
    for name,battle in [('MUSIC-MENU',False),('MUSIC-BATTLE',True)]:
        samples=music(battle)
        save_ogg(samples,OUT/(name+'.ogg'))
        print(f'{name:14} RMS={np.sqrt(np.mean(samples*samples)):.3f}  120 giây, bản nhạc có giai điệu',flush=True)
