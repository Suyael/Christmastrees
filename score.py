"""Snow at the Window — a 24-bar miniature in D major, 6/8."""
import numpy as np, subprocess, imageio_ffmpeg
rng=np.random.default_rng(2512)
sr=32000
beat=60/66/3
n=round(sr*beat*144)
mix=np.zeros((n,2))
def add(start,wave,pan):
    i=round(start*sr)%n
    data=wave[:,None]*np.sqrt([.5-pan*.5,.5+pan*.5])
    k=min(len(data),n-i)
    mix[i:i+k]+=data[:k]
    mix[:len(data)-k]+=data[k:]
from functools import lru_cache
@lru_cache(maxsize=256)
def sample(key,voice):
    f=440*2**((key-69)/12)
    t=np.arange(int(sr*(4 if voice!='strings' else 3.5)))/sr
    p=2*np.pi*f*t
    if voice=='bell':
        w=sum(v*np.sin(p*r)*np.exp(-t*d) for r,v,d in [(1,1,1.35),(2.002,.34,2.9),(3.01,.09,4),(5.41,.075,6),(8.2,.05,12)])
        w*=1-np.exp(-600*t)
    elif voice=='felt':
        w=sum(v*(np.sin(p*r)+np.sin(p*r*1.0016))*.5*np.exp(-t*(.82+.46*r)) for r,v in [(1,1),(2,.48),(3.001,.18),(4.01,.1),(5.02,.045)])
        w*=1-np.exp(-135*t)
    else:
        w=(np.sin(p+.08*np.sin(29*t))+.46*np.sin(p*1.003)+.21*np.sin(2*p))*np.sin(np.pi*t/3.5)**2
    w[-1600:]*=np.linspace(1,0,1600)
    return w
def note(start,key,voice,vol,pan):
    add(start,sample(key,voice)*vol,pan)
def export(filename):
    global mix
    dry=mix.copy()
    for i in range(38):
        delay=.035+rng.random()**1.6*1.4
        mix+=np.roll(dry[:,::(-1 if i%2 else 1)],round(delay*sr),axis=0)*.072*np.exp(-delay*2.4)
    mix=np.tanh(mix*1.25)
    pcm=(mix*27000/np.max(abs(mix))).astype('<i2')
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','s16le','-ar',str(sr),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k','public/'+filename+'.mp3'],input=pcm.tobytes(),check=True)
    print(filename,len(mix)/sr,pcm.std())

if __name__=='__main__':
    chords=[[38,45,54,57,64],[37,45,52,57,61],[35,42,50,54,57],[31,38,47,54,59],
    [40,47,55,59,62],[33,40,49,55,59],[38,45,54,57,62],[33,40,55,57,61],
    [31,38,47,54,57],[33,40,49,52,57],[35,42,50,54,61],[30,37,45,52,57],
    [31,38,47,50,57],[38,45,54,57,64],[40,47,55,59,62],[33,40,49,55,62],
    [38,45,54,57,64],[37,45,52,57,61],[35,42,50,54,57],[31,38,47,54,59],
    [40,47,55,59,62],[33,40,49,55,59],[38,45,54,57,64],[38,45,52,54,57]]
    song=['78 - 76 74 - 69','73 - 76 81 - -','78 - 76 74 71 -','69 - - - 71 74',
    '76 - 78 79 - 76','73 - 71 69 - 73','74 - - 78 - -','76 - - - 69 73',
    '74 - 78 81 - 83','85 - - 81 - 76','78 - 81 86 - -','85 - 81 78 - 76',
    '79 - - 78 76 74','81 - 78 76 - -','71 - 74 79 - 83','81 - - 76 73 69',
    '78 - 76 74 - 69','73 - 76 81 - -','83 - 81 78 - 74','71 - - 74 - 78',
    '79 - 78 76 74 71','73 - 76 81 - 73','74 - - - 69 76','74 - - - - -']
    for bar,(ch,mel) in enumerate(zip(chords,song)):
        start=bar*6*beat
        for j,k in enumerate([0,1,2,4,3,2]):
            if bar==23 and j>2:break
            note(start+j*beat+.012,ch[k],'felt',[.46,.24,.24,.21,.18,.15][j],-.34+.095*k)
        for j,k in enumerate(ch[2:]):note(start-.64,k,'strings',.058,(j-1)*.64)
        for j,k in enumerate(mel.split()):
            if k=='-':continue
            tm=start+j*beat+(.012 if j else 0)
            note(tm,int(k),'bell',.31 if j%3==0 else .235,.12+.22*np.sin(bar))
            note(tm+.014,int(k)-12,'felt',.23,-.13)
            if j==0 and bar%2==0:note(tm+.023,int(k)+12,'bell',.064,-.4)
        if bar%4==0:
            for j in range(4):note(start+.068*j,ch[j+1]+36,'bell',.075,-.55+.33*j)
    export('snow')
