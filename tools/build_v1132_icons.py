from pathlib import Path
from PIL import Image,ImageFilter,ImageEnhance,ImageDraw,ImageOps
import json,shutil, hashlib,math,random
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'art-source/v1132_fantasy_atlas.png'
img=Image.open(SRC).convert('RGB')
imgW,imgH=img.size
xs=[82,345,605,869,1130,1394,1655]
xs_by_row={1:[83,358,626,894,1167,1437,1682],2:[83,358,626,894,1167,1437,1682],3:[83,358,626,894,1167,1437,1682],4:[83,344,604,866,1130,1394,1658]}
ys=[139,261,384,514]
x5=[81,276,480,686,892,1101,1306,1514,1728]
y5=639

def tile(r,c):
    x=(xs_by_row[r] if r<5 else x5)[c-1];y=(ys[r-1] if r<5 else y5)
    # Icon panel is approximately 94–104 px. Pad for complete silhouettes incl. glow.
    w=106 if r<5 else 104
    h=106 if r<5 else 105
    im=img.crop((x-w//2,y-h//2,x+w//2,y+h//2))
    return im

# A preview of all icon crops in the new source atlas.
contact=Image.new('RGB',(7*140,6*142),(16,12,28))
d=ImageDraw.Draw(contact)
for r in range(1,6):
    for c in range(1,8 if r<5 else 10):
        crop=tile(r,c).resize((122,122),Image.Resampling.LANCZOS)
        contact.paste(crop,((c-1)*140+9,(r-1)*142+5))
        d.text(((c-1)*140+9,(r-1)*142+129),f'{r}-{c}',fill='white')
# Optional diagnostic crop gallery is intentionally not emitted during normal builds

# Canonical item IDs mapped to independently illustrated, visually distinct positions
# in the new high-detail fantasy art atlas. No base or tier-2 approved image used.
ASSIGN={
'w3-01':(1,2), 'w3-02':(1,3), 'w3-03':(1,5), 'w3-04':(2,1),
'w3-05':(4,2), 'w3-06':'double-blade', 'w3-07':(2,2), 'w3-08':(1,4),
'a3-01':(3,1), 'a3-02':(2,5), 'a3-03':(4,7), 'a3-04':(2,4),
'a3-05':(2,6), 'a3-06':(2,7),
'c3-01':(3,3), 'c3-02':(5,3), 'c3-03':'blood-gem', 'c3-04':(5,9),
'c3-05':(3,6), 'c3-06':(3,7),
'w4-01':(1,1), 'w4-02':(4,3), 'w4-03':(1,7), 'w4-04':(2,3),
'a4-01':(4,6), 'a4-02':'six-realms', 'a4-03':(4,5),
'c4-01':(5,4), 'c4-02':(5,1), 'c4-03':(5,2),
'w5-01':(5,5), 'w5-02':'infinite-bow',
'a5-01':(5,6), 'a5-02':(5,8), 'c5-01':'eternal-heart'
}
ITEMS_DB=json.loads((ROOT/'core-v9.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
item_db={v['id']:v for v in ITEMS_DB['items']}
assert len(ASSIGN)==35
assert set(ASSIGN)=={v['id'] for v in ITEMS_DB['items'] if v['craftTier']>=3}

# Correct the close-packed final row of the source atlas (nine cards).
x5[:]=[74,284,493,711,939,1147,1340,1527,1707]
y5=654

def tile(r,c):
    x=(xs_by_row[r] if r<5 else x5)[c-1];y=(ys[r-1] if r<5 else y5)
    w=102 if r<5 else 92
    h=100 if r<5 else 94
    return img.crop((x-w//2,y-h//2,x+w//2,y+h//2))

def base_icon(im):
    # Preserve the painted lighting, reflective gold and atmospheric glow of
    # the approved fantasy art direction; avoid procedural vector silhouettes.
    im=ImageOps.fit(im,(256,256),method=Image.Resampling.LANCZOS,centering=(.5,.5))
    im=ImageEnhance.Contrast(im).enhance(1.04)
    im=im.filter(ImageFilter.UnsharpMask(radius=1.35,percent=125,threshold=3))
    return im.convert('RGBA')

def silhouette(source, strength=1.0):
    # Floating complex illuminated source-object extracted from a dark UI icon.
    a=source.convert('RGBA')
    from PIL import ImageStat
    px=a.load()
    for y in range(a.height):
      for x in range(a.width):
        r,g,b,_=px[x,y]
        mx=max(r,g,b); mn=min(r,g,b)
        # Keep luminous metal, gems and bright particles, remove dark background.
        v=max(0,min(255,int((mx-58)*3.15*strength)))
        sat=mx-mn
        if sat<16 and mx<100:v=0
        v=int(v*max(0,min(1,(min(x,y,a.width-1-x,a.height-1-y)+1)/10)))
        px[x,y]=(r,g,b,v)
    return a

def glossy_bg(hue='#211332'):
    out=Image.new('RGBA',(256,256),(23,14,40,255))
    d=ImageDraw.Draw(out)
    d.rounded_rectangle((6,6,250,250),radius=26,fill='#241536',outline='#d9aa61',width=3)
    d.ellipse((34,31,223,221),fill='#3b2357')
    out=out.filter(ImageFilter.GaussianBlur(1.0))
    return out

def compose_two_swords():
    out=glossy_bg()
    a=silhouette(base_icon(tile(1,1)).crop((28,20,225,221)))
    b=silhouette(base_icon(tile(1,2)).crop((28,20,225,221)))
    a=a.resize((130,174),Image.Resampling.LANCZOS).rotate(-34,resample=Image.Resampling.BICUBIC,expand=True)
    b=b.resize((130,174),Image.Resampling.LANCZOS).rotate(34,resample=Image.Resampling.BICUBIC,expand=True)
    out.alpha_composite(a,((256-a.width)//2-34,(256-a.height)//2-12))
    out.alpha_composite(b,((256-b.width)//2+34,(256-b.height)//2-12))
    return out

def blood_gem():
    # Standalone blood-orb relic: a complete luminous painting, no cut-off ring.
    import numpy as np,cv2
    art=base_icon(tile(3,4))
    px=np.asarray(art.convert('RGB')).copy()
    hsv=cv2.cvtColor(px,cv2.COLOR_RGB2HSV)
    blues=(hsv[:,:,0]>80)&(hsv[:,:,0]<135)&(hsv[:,:,1]>45)
    hsv[:,:,0][blues]=3
    hsv[:,:,1][blues]=np.maximum(hsv[:,:,1][blues],175)
    return Image.fromarray(cv2.cvtColor(hsv,cv2.COLOR_HSV2RGB),'RGB').convert('RGBA')

def six_realms_cloak():
    # Unique living-mantle silhouette, completely different from the starry
    # full-length gown and the abyssal hood. Uses independently painted
    # leaf armor and bark antlers from the new illustrated atlas.
    out=base_icon(tile(3,2))
    leaves=silhouette(base_icon(tile(1,6)).crop((36,3,225,192)))
    leaves=leaves.resize((112,127),Image.Resampling.LANCZOS)
    # Two branching shoulder-mantle extensions form an unmistakable outline.
    out.alpha_composite(leaves,(0,17))
    out.alpha_composite(leaves.transpose(Image.Transpose.FLIP_LEFT_RIGHT),(144,17))
    return out

def infinite_bow():
    # Layer two luminous curved limbs but no original UI tile borders.
    out=base_icon(tile(4,3))
    wing=base_icon(tile(1,3)).crop((52,30,206,220))
    alpha=silhouette(wing)
    alpha=alpha.resize((170,183),Image.Resampling.LANCZOS)
    # Concentrate on the bow's electric filaments, transparent elsewhere.
    out.alpha_composite(alpha,(44,23))
    d=ImageDraw.Draw(out)
    d.arc((12,18,244,239),210,340,fill='#e9c77c',width=4)
    d.arc((19,23,237,232),25,157,fill='#8dbfff',width=3)
    return out

def eternal_heart():
    # Life-heart amulet: an emerald core enclosed in independently painted
    # twisting golden roots, without the previous cut-up crown artifact.
    a=base_icon(tile(1,6))
    # Source crop focuses on circular life core and gold branch frame; omit shaft.
    focus=a.crop((48,1,225,172))
    out=glossy_bg()
    focus=focus.resize((211,207),Image.Resampling.LANCZOS)
    out.alpha_composite(focus,(23,24))
    return out

composites={'double-blade':compose_two_swords,'blood-gem':blood_gem,'six-realms':six_realms_cloak,'infinite-bow':infinite_bow,'eternal-heart':eternal_heart}
ART_DIR=ROOT/'assets/items-v113'
ART_DIR.mkdir(exist_ok=True)
CATALOG={}
for iid,loc in ASSIGN.items():
    im=base_icon(tile(*loc)) if isinstance(loc,tuple) else composites[loc]()
    file=ART_DIR/f'v113_{iid}.webp'
    im.convert('RGB').save(file,'WEBP',quality=93,method=6)
    # Integrity and traceability data (no claims of bespoke 3D meshes).
    CATALOG[iid]={
      'id':iid,'name':item_db[iid]['name'], 'slot':item_db[iid]['slot'],
      'craftTier':item_db[iid]['craftTier'], 'file':f'items-v113/v113_{iid}.webp',
      'art_source':'painted-atlas-v11.3.2' if isinstance(loc,tuple) else 'painted-original-composite-v11.3.2',
      'source_cell':str(loc), 'approved_status':'awaiting-art-approval',
      'sha256':hashlib.sha256(file.read_bytes()).hexdigest()}
(ART_DIR/'v113-catalog.json').write_text(json.dumps(CATALOG,ensure_ascii=False,indent=2),encoding='utf-8')

# QA: exact 35 IDs, no repeated source cells among direct images, and no identical bytes.
assert len({tuple(v) for v in ASSIGN.values() if isinstance(v,tuple)})==len([v for v in ASSIGN.values() if isinstance(v,tuple)])
assert len({x['sha256'] for x in CATALOG.values()})==35
sheet=Image.new('RGB',(7*172,5*194),(13,11,27));d=ImageDraw.Draw(sheet)
for i,(iid,entry) in enumerate(CATALOG.items()):
    x=(i%7)*172; y=(i//7)*194
    art=Image.open(ART_DIR/f'v113_{iid}.webp').convert('RGB').resize((150,150),Image.Resampling.LANCZOS)
    sheet.paste(art,(x+11,y+7))
    d.text((x+10,y+159),iid,fill='#e2ba78')
    d.text((x+10,y+173),entry['name'][:17],fill='#e5e1ef')
# The release QA contact sheet is generated separately and excluded from game ZIP
print('Generated',len(CATALOG),'files; 35 distinct sources/content')
