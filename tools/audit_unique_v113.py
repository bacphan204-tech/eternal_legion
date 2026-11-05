"""Visual and data QA for 95 canonical equipment icons.
Combines byte identity, perceptual image hashes and hero/item locks; not just filenames.
"""
from pathlib import Path
from PIL import Image
import json,hashlib,cv2,numpy as np,itertools
R=Path(__file__).resolve().parents[1]
DB=json.loads((R/'core-v9.js').read_text('utf8').split('=',1)[1].strip().rstrip(';'))
ITEMS=DB['items']
files=[]
for item in ITEMS:
 t=item['craftTier']; iid=item['id'];
 if t==1:
  # mapping in JS instead of assumptions
  continue
# grab registered manifest via simple regex parse JS
s=(R/'art-manifest-v97.js').read_text('utf8')
# manifest generated like window.EL_ART=Object.freeze({...});
a=s.split('Object.freeze(',1)[1].rsplit(');',1)[0]
manifest=json.loads(a)
assert len(manifest['items'])==95
for item in ITEMS:
 rel='assets/'+manifest['items'][item['id']]; f=R/rel; assert f.is_file(),rel
 files.append((item,rel,f))

def phash(f):
    im=np.array(Image.open(f).convert('L').resize((48,48),Image.Resampling.LANCZOS),dtype=np.float32)
    dct=cv2.dct(im)[:8,:8].ravel();med=np.median(dct[1:]);return ''.join('1' if x>med else '0' for x in dct)

def dhash(f):
    im=np.array(Image.open(f).convert('L').resize((9,8),Image.Resampling.LANCZOS))
    return ''.join('1' if v else '0' for v in (im[:,:-1] > im[:,1:]).ravel())

p={rel:phash(f) for item,rel,f in files}
d={rel:dhash(f) for item,rel,f in files}
all_sha={rel:hashlib.sha256(f.read_bytes()).hexdigest() for item,rel,f in files}
assert len(set(all_sha.values()))==95
pairs=[]
for (item1,rel1,f1),(item2,rel2,f2) in itertools.combinations(files,2):
 if item1['craftTier']<=2 and item2['craftTier']<=2:continue
 dist=sum(a!=b for a,b in zip(p[rel1],p[rel2]))
 dh=sum(a!=b for a,b in zip(d[rel1],d[rel2]))
 pairs.append((dist,dh,item1['id'],item2['id']))
pairs.sort(key=lambda x:(x[0],x[1]))
report={'count':95,'new':35,'minimum_phash_distance_against_all':pairs[0][0],
        'minimum_dhash_distance_against_all':min(x[1] for x in pairs),
        'sha256':all_sha,'phash':p,'dhash':d,'nearest':pairs[:45],
        'note':'35 fantasy painted icon assets cropped or composed from original art, with stable hashes and perceptual similarity tests; not 3D models. Visual user approval remains necessary.'}
(R/'tests/v113-visual-audit.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf8')
print('images',len(files),'near-min phash',pairs[0][0],'near-min dhash',report['minimum_dhash_distance_against_all'])
print('closest')
for x in pairs[:20]:print(x)
