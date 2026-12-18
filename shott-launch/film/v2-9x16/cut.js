// The v2-9x16 cut as data: every frame the scenes, the audio script and the root timeline use (direction/V2.md "Beat sheet").
// Frames are 30 fps. A scene's m frames are local to the scene; vo, sfx, plate and page frames are the film's.
window.V2CUT = {
 "name": "v2-9x16",
 "W": 1080,
 "H": 1920,
 "fps": 30,
 "frames": 1296,
 "draft": false,
 "scenes": [
  {
   "id": "s1",
   "start": 0,
   "dur": 288,
   "m": {
    "hl1": 2,
    "ringOrder": [1, 0, 2, 3],
    "rings": [102, 110, 116, 122],
    "open": 148,
    "hl2": 228,
    "blur": [234, 238, 242, 246],
    "toast": 254,
    "out": 280,
    "hook": {
     "z": 2.1,
     "pz": 1.75,
     "f": [0.5, 0.42]
    },
    "hook2": {
     "z": 2.22,
     "pz": 1.85,
     "f": [0.5, 0.42]
    },
    "open1": { "z": 1.75, "pz": 1.2, "f": [0.5, 0.36] }
   }
  },
  {
   "id": "s2",
   "start": 288,
   "dur": 108,
   "m": {
    "hl": 6,
    "rise": 22,
    "punch": 40,
    "sweep": [64, 94],
    "out": 100,
    "rest": { "z": 1.15, "pz": 1, "f": [0.5, 0.56] },
    "dock": {
     "z": 2,
     "pz": 1.45,
     "f": [0.5, 0.8]
    }
   }
  },
  {
   "id": "s3",
   "start": 396,
   "dur": 144,
   "m": {
    "hl": 6,
    "tap": 22,
    "image": 51,
    "swatch": 78,
    "done": 106,
    "out": 136,
    "view": { "z": 1.3, "pz": 1, "f": [0.5, 0.56] }
   }
  },
  {
   "id": "s4",
   "start": 540,
   "dur": 288,
   "m": {
    "a": {
     "in": 0,
     "hl": 4,
     "steps": 16,
     "every": 3,
     "out": 66,
     "view": {
      "z": 1.5,
      "pz": 1.25,
      "f": [0.5, 0.3]
     }
    },
    "b": {
     "in": 72,
     "hl": 76,
     "cut": 104,
     "punch": 106,
     "out": 126,
     "view": { "z": 1.2, "pz": 1, "f": [0.5, 0.5] },
     "view2": {
      "z": 1.5,
      "pz": 1.3,
      "f": [0.55, 0.4]
     }
    },
    "c": {
     "in": 132,
     "hl": 136,
     "trace": [148, 172],
     "out": 198,
     "view": {
      "z": 1.5,
      "pz": 1.3,
      "f": [0.5, 0.22]
     }
    },
    "d": {
     "in": 204,
     "hl": 208,
     "push": [206, 234],
     "out": 236,
     "view": { "z": 1.2, "pz": 1, "f": [0.5, 0.5] },
     "view2": { "z": 1.45, "pz": 1.15, "f": [0.4, 0.45] }
    },
    "e": {
     "in": 242,
     "hl": 246,
     "steps": [252, 256, 260, 264],
     "done": 272,
     "out": 281,
     "view": {
      "z": 1.2,
      "pz": 1.05,
      "f": [0.5, 0.45]
     }
    }
   }
  },
  {
   "id": "s5",
   "start": 828,
   "dur": 108,
   "m": {
    "hl": 6,
    "grid": 46,
    "out": 100,
    "view": { "z": 1.3, "pz": 1, "f": [0.5, 0.5] },
    "view2": { "z": 1.5, "pz": 1.15, "f": [0.5, 0.42] }
   }
  },
  {
   "id": "s6",
   "start": 936,
   "dur": 198,
   "m": {
    "hl": 6,
    "dot": 44,
    "press": 72,
    "copied": 88,
    "hl2": 94,
    "land": 150,
    "punch": 166,
    "out": 190,
    "cardScale": [1.7, 2],
    "cardAt": [
     [960, 440],
     [540, 800]
    ],
    "view": { "z": 1.25, "pz": 1, "f": [0.5, 0.56] },
    "view2": {
     "z": 1.5,
     "pz": 1.3,
     "f": [0.35, 0.42]
    }
   }
  },
  {
   "id": "s7",
   "start": 1134,
   "dur": 72,
   "m": {
    "hl": 6,
    "out": 65,
    "view": { "z": 1.25, "pz": 1, "f": [0.5, 0.52] },
    "view2": { "z": 1.32, "pz": 1.05, "f": [0.5, 0.52] }
   }
  },
  {
   "id": "s8",
   "start": 1206,
   "dur": 90,
   "m": {
    "icon": 2, "name": 10, "tag": 18, "pill": 24
   }
  }
 ],
 "plate": [
  [0, "#EBD9D0"],
  [228, "#CFE3DC"],
  [288, "#E8D477"],
  [396, "#EBD9D0"],
  [540, "#BFC5F5"],
  [828, "#CFE3DC"],
  [936, "#EBD9D0"],
  [1130, "#3A3431"]
 ],
 "plateOut": 1202,
 "page": [
  [1128, "#2A2523"],
  [1200, "#F3E9E4"]
 ],
 "vo": [
  ["w01", null, 8],
  ["w02", "card", 102],
  ["w03", "hidden", 234],
  ["w04", null, 296],
  ["w05", null, 404],
  [
   "w06",
   null,
   546,
   [0, 1.13],
   "a"
  ],
  [
   "w06",
   "add",
   618,
   [1.13, 9],
   "b"
  ],
  ["w07", null, 678],
  ["w08", null, 748],
  ["w09", null, 836],
  ["m11", "copy", 1008],
  ["m12", null, 1042],
  ["m13", null, 1137],
  ["m14", null, 1226]
 ],
 "sfx": [
  ["whoosh", 148, -1],
  ["tick", 234, -2],
  ["tick", 238, -2],
  ["tick", 242, -2],
  ["tick", 246, -2],
  ["pop", 254, 0],
  ["whoosh", 310, -3],
  ["tap", 418, 0],
  ["tap", 447, 0],
  ["tap", 474, 0],
  ["tap", 502, 0],
  ["tap", 874, 0],
  ["riser", 1008, -2],
  ["tapDeep", 1008, -3],
  ["impact", 1008, -5],
  ["pop", 1024, 0],
  ["whoosh", 1086, -2]
 ],
 "music": {
  "segments": [
   [16, 16, 4],
   [32, 32, 0],
   [88, 8, 2],
   [176, null, 0]
  ],
  "holdBack": [972, 1008],
  "open": 1008,
  "fadeFrom": 1288
 }
};
