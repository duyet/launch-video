"""Arrow spot (direction/SPOTS.md): build every shot state's image from raw captures.

Its own manifest (below), so the shared captures.json / captures.py are untouched. Crops and points for the bug
come from captures.json (v3-* and s5-*), measured there; the 9:16 crops fill a 900x960 hero box. Writes assets/captures/arrow-*.png and
assets/captures/arrow-captures.js (window.CAPTURES for the two arrow cuts). captures.py deletes PNGs that are not
in its manifest, so rerun this right before a render.

Run: python3 -I scripts/spot-arrow-captures.py
"""
import json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(os.path.dirname(ROOT), "raw")
OUT = os.path.join(ROOT, "assets", "captures")
GROUND = (0xF3, 0xE9, 0xE4)
MANIFEST = json.loads(r'''{"arrow-v-a01":{"src":"film/film-bug-arrow-01.png","crop":[177,495,852,909],"scale":1.056338028169014,"points":{"tail":[430,1018],"head":[720,1274],"mids":[[577,1147],[599,1114],[600,1110],[601,1105],[602,1101],[605,1097],[608,1094],[611,1090],[613,1087],[615,1083],[617,1080],[618,1078],[619,1076],[620,1075]]}},"arrow-v-a03":{"src":"film/film-bug-arrow-03.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b02":{"src":"film/film-bug-arrow-bend-02.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b03":{"src":"film/film-bug-arrow-bend-03.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b04":{"src":"film/film-bug-arrow-bend-04.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b05":{"src":"film/film-bug-arrow-bend-05.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b06":{"src":"film/film-bug-arrow-bend-06.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b07":{"src":"film/film-bug-arrow-bend-07.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b08":{"src":"film/film-bug-arrow-bend-08.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b09":{"src":"film/film-bug-arrow-bend-09.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b10":{"src":"film/film-bug-arrow-bend-10.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b11":{"src":"film/film-bug-arrow-bend-11.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b12":{"src":"film/film-bug-arrow-bend-12.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b13":{"src":"film/film-bug-arrow-bend-13.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-b14":{"src":"film/film-bug-arrow-bend-14.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-v-a07":{"src":"film/film-bug-arrow-07.png","crop":[177,495,852,909],"scale":1.056338028169014},"arrow-h-a01":{"src":"film/film-bug-arrow-01.png","crop":[177,414,852,1040],"scale":0.934,"points":{"tail":[430,1018],"head":[720,1274],"mids":[[577,1147],[599,1114],[600,1110],[601,1105],[602,1101],[605,1097],[608,1094],[611,1090],[613,1087],[615,1083],[617,1080],[618,1078],[619,1076],[620,1075]]}},"arrow-h-a03":{"src":"film/film-bug-arrow-03.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b02":{"src":"film/film-bug-arrow-bend-02.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b03":{"src":"film/film-bug-arrow-bend-03.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b04":{"src":"film/film-bug-arrow-bend-04.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b05":{"src":"film/film-bug-arrow-bend-05.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b06":{"src":"film/film-bug-arrow-bend-06.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b07":{"src":"film/film-bug-arrow-bend-07.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b08":{"src":"film/film-bug-arrow-bend-08.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b09":{"src":"film/film-bug-arrow-bend-09.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b10":{"src":"film/film-bug-arrow-bend-10.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b11":{"src":"film/film-bug-arrow-bend-11.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b12":{"src":"film/film-bug-arrow-bend-12.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b13":{"src":"film/film-bug-arrow-bend-13.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-b14":{"src":"film/film-bug-arrow-bend-14.png","crop":[177,414,852,1040],"scale":0.934},"arrow-h-a07":{"src":"film/film-bug-arrow-07.png","crop":[177,414,852,1040],"scale":0.934},"arrow-v-c01":{"src":"film/film-bug-crop-01.png","crop":[70,1040,1080,1250],"points":{"corner":[980,2010],"done":[1033,2185]},"fit":[900,960]},"arrow-v-c02":{"src":"film/film-bug-crop-02.png","crop":[70,1040,1080,1250],"points":{"corner":[975,1832],"done":[1033,2185]},"fit":[900,960]},"arrow-v-c03":{"src":"film/film-bug-crop-03.png","crop":[70,1040,1080,1250],"points":{"corner":[969,1653],"done":[1033,2185]},"fit":[900,960]},"arrow-v-c04":{"src":"film/film-bug-crop-04.png","crop":[70,1040,1080,1250],"points":{"corner":[963,1474],"done":[1033,2185]},"fit":[900,960]},"arrow-v-c05":{"src":"film/film-bug-crop-05.png","crop":[70,1040,1080,1250],"points":{"corner":[957,1296],"done":[1033,2185]},"fit":[900,960]},"arrow-v-c06":{"src":"film/film-export-bug.png","fit":[900,960]},"arrow-h-c01":{"src":"film/film-bug-crop-01.png","crop":[0,380,1206,1880],"scale":0.5170212765957447,"points":{"corner":[980,2010],"done":[1033,2185]}},"arrow-h-c02":{"src":"film/film-bug-crop-02.png","crop":[0,380,1206,1880],"scale":0.5170212765957447,"points":{"corner":[975,1832],"done":[1033,2185]}},"arrow-h-c03":{"src":"film/film-bug-crop-03.png","crop":[0,380,1206,1880],"scale":0.5170212765957447,"points":{"corner":[969,1653],"done":[1033,2185]}},"arrow-h-c04":{"src":"film/film-bug-crop-04.png","crop":[0,380,1206,1880],"scale":0.5170212765957447,"points":{"corner":[963,1474],"done":[1033,2185]}},"arrow-h-c05":{"src":"film/film-bug-crop-05.png","crop":[0,380,1206,1880],"scale":0.5170212765957447,"points":{"corner":[957,1296],"done":[1033,2185]}},"arrow-h-c06":{"src":"film/film-export-bug.png","fit":[796,972]},"arrow-v-sc1":{"src":"ui/gif-arrow-02.png","crop":[352,580,500,410],"scale":1.6},"arrow-v-sp1":{"src":"ui/gif-arrow-02.png","crop":[40,1790,1126,260],"scale":0.7992895204262878,"points":{"bold":[200,1870],"outline":[470,1870],"line":[737,1870],"double":[1005,1870],"coral":[177,2005],"blue":[603,2005]}},"arrow-v-sc2":{"src":"ui/gif-arrow-03.png","crop":[352,580,500,410],"scale":1.6},"arrow-v-sp2":{"src":"ui/gif-arrow-03.png","crop":[40,1790,1126,260],"scale":0.7992895204262878,"points":{"bold":[200,1870],"outline":[470,1870],"line":[737,1870],"double":[1005,1870],"coral":[177,2005],"blue":[603,2005]}},"arrow-v-sc3":{"src":"ui/gif-arrow-04.png","crop":[352,580,500,410],"scale":1.6},"arrow-v-sp3":{"src":"ui/gif-arrow-04.png","crop":[40,1790,1126,260],"scale":0.7992895204262878,"points":{"bold":[200,1870],"outline":[470,1870],"line":[737,1870],"double":[1005,1870],"coral":[177,2005],"blue":[603,2005]}},"arrow-h-sc1":{"src":"ui/gif-arrow-02.png","crop":[352,575,500,425],"scale":1.25},"arrow-h-sp1":{"src":"ui/gif-arrow-02.png","crop":[40,1790,1126,260],"scale":0.7,"points":{"bold":[200,1870],"outline":[470,1870],"line":[737,1870],"double":[1005,1870],"coral":[177,2005],"blue":[603,2005]}},"arrow-h-sc2":{"src":"ui/gif-arrow-03.png","crop":[352,575,500,425],"scale":1.25},"arrow-h-sp2":{"src":"ui/gif-arrow-03.png","crop":[40,1790,1126,260],"scale":0.7,"points":{"bold":[200,1870],"outline":[470,1870],"line":[737,1870],"double":[1005,1870],"coral":[177,2005],"blue":[603,2005]}},"arrow-h-sc3":{"src":"ui/gif-arrow-04.png","crop":[352,575,500,425],"scale":1.25},"arrow-h-sp3":{"src":"ui/gif-arrow-04.png","crop":[40,1790,1126,260],"scale":0.7,"points":{"bold":[200,1870],"outline":[470,1870],"line":[737,1870],"double":[1005,1870],"coral":[177,2005],"blue":[603,2005]}}}''')


def build(state, c):
    im = Image.open(os.path.join(RAW, c["src"])).convert("RGB")
    W, H = im.size
    x, y, w, h = c.get("crop", [0, 0, W, H])
    canvas = Image.new("RGB", (w, h), GROUND)
    canvas.paste(im.crop((max(x, 0), max(y, 0), min(x + w, W), min(y + h, H))), (max(-x, 0), max(-y, 0)))
    scale = min(c["fit"][0] / w, c["fit"][1] / h) if "fit" in c else c.get("scale", 1.0)
    size = (round(w * scale), round(h * scale))
    canvas.resize(size, Image.LANCZOS).save(os.path.join(OUT, state + ".png"), optimize=True)

    def mp(p):
        return [round((p[0] - x) * scale, 1), round((p[1] - y) * scale, 1)]

    pts = {k: ([mp(r) for r in v] if isinstance(v[0], list) else mp(v)) for k, v in (c.get("points") or {}).items()}
    return {"src": "assets/captures/%s.png" % state, "w": size[0], "h": size[1], "scale": scale, "from": c["src"], "crop": [x, y, w, h], "points": pts}


def main():
    os.makedirs(OUT, exist_ok=True)
    result = {s: build(s, c) for s, c in MANIFEST.items()}
    with open(os.path.join(OUT, "arrow-captures.js"), "w") as f:
        f.write("// Generated by scripts/spot-arrow-captures.py. Do not edit.\n")
        f.write("window.CAPTURES = " + json.dumps(result, indent=1) + ";\n")
    for s, r in result.items():
        print("%-16s %s %sx%s" % (s, r["from"], r["w"], r["h"]))


main()
