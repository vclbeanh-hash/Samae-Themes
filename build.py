from pathlib import Path
import json, zipfile, struct
mapping = json.loads(Path("vn.json").read_text())
extra = {}
manual = {}
for label, ids in mapping.items():
    data = Path("icons", label+".png").read_bytes()
    assert struct.unpack(">II",data[16:24]) == (400,400)
    manual[label+".png"] = data
    for bid in ids:
        assert bid+".png" not in extra
        extra[bid+".png"] = data
with zipfile.ZipFile("FrozenCrystal-Mini.zip") as mini:
    for name in mini.namelist():
        if name not in extra:
            extra[name] = mini.read(name)
            manual[name] = mini.read(name)
def save(name, files):
    with zipfile.ZipFile(name,"w") as out:
        for fn,data in sorted(files.items()):
            out.writestr(zipfile.ZipInfo(fn),data)
    with zipfile.ZipFile(name) as check:
        assert not check.testzip()
        assert len(set(n.lower() for n in check.namelist())) == len(files)
    print(name,len(files))
save('FrozenCrystal-PNG.zip', manual)
save('FrozenCrystal-VN-AddOn.zip', extra)
with zipfile.ZipFile('FrozenCrystal.zip') as base:
    full = {n:base.read(n) for n in base.namelist()}
full.update(extra)
save('FrozenCrystal-VN.zip', full)
p = Path("icon-themes.json")
old = [x for x in json.loads(p.read_text()) if not x['name'].startswith("Frozen Crystal VN")]
def item(title, url, icon, desc):
    return dict(name=title, description=desc, url=url+'.zip', preview='icons/'+icon+'.png',version='1.1.2-vn2')
items = [item('Frozen Crystal VN','FrozenCrystal-VN','MB-Bank',f'Bản đầy đủ • {len(full)} mã ứng dụng • Ultra Team và bộ bổ sung VN'),
         item('Frozen Crystal VN Add-On','FrozenCrystal-VN-AddOn','CocCoc',f'Gói bổ sung • {len(extra)} mã ứng dụng • Dành cho máy đã cài bản gốc')]
p.write_text(json.dumps([{"name":"Frozen Crystal Lite","description":"Bản thử 6 màu chỉ cho Điện thoại và Cài đặt • 180 × 180","url":"FrozenCrystal-Lite.zip","preview":"lite-phone.png","version":"1.0"}]+items+[t for t in old if t['name'] != 'Frozen Crystal Lite'],ensure_ascii=False,indent=2)+'\n')
