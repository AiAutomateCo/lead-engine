"""Downloads the props and surfaces the scene uses. Poly Haven, CC0: free for ads, no credit needed."""
import json,urllib.request,pathlib,concurrent.futures as cf
H={"User-Agent":"asset-fetch/1.0"}
def j(u): return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60))
def dl(u,p):
    p=pathlib.Path(p)
    if p.exists(): return
    p.parent.mkdir(parents=True,exist_ok=True); p.write_bytes(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=120).read())
jobs=[]
PROPS="adjustable_wrench cardboard_box_01 metal_toolbox pipe_wrench plastic_crate_01 power_box_01 propane_torch screwdriver wooden_stool_01 worn_metal_rack".split()
TEXTURES="concrete_floor_worn_001 dark_brick_wall excavated_soil_wall snow_02 wooden_planks".split()
here=pathlib.Path(__file__).parent/"assets"
for a in PROPS:
    f=j(f"https://api.polyhaven.com/files/{a}")["blend"]; r=f.get("1k") or f[sorted(f)[0]]; b=r["blend"]
    jobs.append((b["url"],here/f"m/{a}/{a}.blend")); jobs+= [(v["url"],here/f"m/{a}/{k}") for k,v in b.get("include",{}).items()]
for a in TEXTURES:
    f=j(f"https://api.polyhaven.com/files/{a}")
    for k,n in (("Diffuse","col"),("Rough","rough"),("nor_gl","nor")):
        if k in f: jobs.append((f[k]["2k"]["jpg"]["url"],here/f"t/{a}_{n}.jpg"))
with cf.ThreadPoolExecutor(8) as e: list(e.map(lambda x:dl(*x),jobs))
print(len(jobs),"files")
