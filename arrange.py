"""New instrumental arrangements. Each character is an eighth note, dash sustains."""
import score as s
import numpy as np
play=s.note
chords={'C':[36,43,52,55,60],'F':[41,48,53,57,60],'G':[43,50,55,59,62],
 'D':[38,45,50,54,57],'d':[38,45,53,57,62],'e':[40,47,52,55,59],
 'a':[33,40,48,52,57],'E':[40,47,52,56,59],'B':[35,43,50,55,59]}
scale=dict(zip('CDEFGAB1234567abcdefg',[60,62,64,65,67,69,71,72,74,76,77,79,81,83,84,86,88,89,91,93,95]))
def arrange(name,bpm,beats,shift,bars,bell=.32,repeat=True):
    seq=[tuple(b.split(':')) for b in bars.split()]
    for c,line in seq:assert len(line)==beats,(name,c,line)
    eighth=30/bpm
    rounds=2 if repeat else 1
    s.n=round(eighth*beats*len(seq)*rounds*s.sr)
    s.mix=np.zeros((s.n,2))
    for bar,(cs,line) in enumerate(seq*rounds):
        alt=bar>=len(seq)
        start=bar*beats*eighth
        for j,k in enumerate(line):
            now=start+j*eighth
            offset=j*len(cs)//beats
            chord=chords[cs[offset]]
            if j==0 or offset and j==beats//2:
                play(now,chord[0]+shift,'felt',.4,-.25)
                for m in (2,3):play(now-.62,chord[m]+shift,'strings',.043 if bpm>95 else .067,(m-2.5)*1.2)
            if j and j%2==0 or beats==6 and j in (1,3):
                idx=([0,1,2,4,3,2,4,2] if not alt else [0,2,4,3,2,3,1,3])[j]
                play(now+.01,chord[idx]+shift,'felt',.205,.28)
                if bpm>95 and j%4==2:play(now+.018,chord[3]+shift,'felt',.11,-.14)
            if k!='-':
                key=scale[k]+shift
                gain=1 if j%2==0 else .78
                play(now,key,'bell',bell*gain*(.68 if alt else 1),.11)
                play(now+.008,key-12,'felt',(.32 if alt else .23)*gain,-.12)
                if alt and j%beats==0:play(now+.018,key+12,'bell',.055,-.32)
            if (alt or not repeat) and j==beats-1 and bar%4==2:
                for z in range(3):play(now+z*.065,chord[z+2]+24+shift,'bell',.063,z*.3-.3)
    s.export(name)
arrange('bells',118,8,0,'''
C:3-3-3--- C:3-3-3--- C:3-5-1--2 C:3-------
F:4-4-4--4 C:4-3-3-33 D:3-2-2-3- G:2---5---
C:3-3-3--- C:3-3-3--- C:3-5-1--2 C:3-------
F:4-4-4--4 C:4-3-3-33 G:5-5-4-2- C:1-------
''')
arrange('silent',68,6,-4,'''
C:5--65- C:3----- C:5--65- C:3-----
G:b---b- G:7----- C:a---a- C:5-----
F:6---6- F:a--765 C:5--65- C:3-----
F:6---6- F:a--765 C:5--65- C:3-----
G:b---b- G:d--b7- C:a----- a:c-----
C:a-5-3- G:5--42- C:1----- C:------
''',.21,False)
arrange('halls',110,8,2,'''
C:5--43-2- C:1-2-3-1- G:2342321B C:1-------
C:5--43-2- C:1-2-3-1- G:2342321B C:1-------
G:2--34-2- C:3--45-2- C:34523456 G:7-a-7-6-
C:5--43-2- C:1-2-3-1- F:66665432 C:1-------
''')
arrange('wishes',96,6,0,'''
C:1-121B a:A-A-A- D:2-2321 G:B-G-G-
e:3-4342 a:1-A-GG d:A-2-B- C:1---G-
C:1-1-1- G:B---B- a:1-B-A- G:G---G-
C:3-2-1- a:5-G-GG d:A-2-B- C:1---G-
''')
arrange('joy',91,8,-5,'''
C:a---7--6 C:5-----4- CG:3---2--- C:1-----5-
C:6-----6- G:7-----7- C:a------- C:------aa
C:a7655--4 C:3-----33 G:34544--3 G:2-----aa
C:a7655--4 C:3-----33 G:34544--3 G:2-----11
C:3-3-4-5- F:a---6--5 CG:4-3-2--- C:1-------
''',.29,False)
arrange('fir',84,6,0,'''
C:1--112 C:3--33- G:234B2- C:1---G-
C:1--112 C:3--33- G:234B2- C:1---5-
C:5-365- F:4--444 G:4-254- C:3--33G
C:1--112 C:3--33- G:234B2- C:1---G-
''',.24)
arrange('rest',104,8,-3,'''
a:A-A-3-3- a:2-1-B-A- G:G-A-B-1- ea:2-3-A---
a:A-A-3-3- a:2-1-B-A- G:G-A-B-1- ea:2-3-A---
d:6-6-4-2- C:3-4-5--- C:3-2-1-B- d:A-G-A---
a:3-4-5--- a:6---5-4- G:3-2-1-B- a:A---A-B-
C:1-2-3--- F:4---3-2- G:1-B-G-B- a:A-------
''',.26,False)
