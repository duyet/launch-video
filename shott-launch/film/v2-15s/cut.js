// The v2-15s cut as data: every frame the scenes, the audio script and the root timeline use (direction/V2.md "Beat sheet").
// Frames are 30 fps. A scene's m frames are local to the scene; vo, sfx, plate and page frames are the film's.
window.V2CUT = {
 "name": "v2-15s",
 "W": 1080,
 "H": 1920,
 "fps": 30,
 "frames": 450,
 "draft": false,
 "scenes": [
  {
   "id": "s1",
   "start": 0,
   "dur": 168,
   "m": {
    "hl1": 2,
    "ringOrder": [1, 0, 2, 3],
    "rings": [28, 34, 40, 46],
    "open": 56,
    "hl2": 98,
    "blur": [104, 108, 112, 116],
    "toast": 124,
    "out": 160,
    "hook": {
     "z": 2.1,
     "pz": 1.75,
     "f": [0.5, 0.42]
    },
    "hook2": {
     "z": 2.16,
     "pz": 1.8,
     "f": [0.5, 0.42]
    },
    "open1": { "z": 1.75, "pz": 1.2, "f": [0.5, 0.36] }
   }
  },
  {
   "id": "s3",
   "start": 168,
   "dur": 84,
   "m": {
    "hl": 4,
    "tap": 12,
    "image": 30,
    "swatch": 48,
    "done": 64,
    "out": 77,
    "view": { "z": 1.3, "pz": 1, "f": [0.5, 0.56] }
   }
  },
  {
   "id": "s6",
   "start": 252,
   "dur": 130,
   "m": {
    "hl": 4,
    "dot": 14,
    "press": 36,
    "copied": 52,
    "hl2": 54,
    "land": 106,
    "punch": 116,
    "out": 123,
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
   "id": "s8",
   "start": 382,
   "dur": 68,
   "m": {
    "icon": 0, "name": 1, "tag": 2, "pill": 3
   }
  }
 ],
 "plate": [
  [0, "#EBD9D0"],
  [98, "#CFE3DC"],
  [168, "#BFC5F5"],
  [252, "#EBD9D0"]
 ],
 "plateOut": 378,
 "page": [],
 "vo": [
  ["m01", null, 4],
  ["m02", "hidden", 104],
  ["m10", null, 178],
  ["m11", "copy", 288],
  ["m14", null, 398]
 ],
 "sfx": [
  ["whoosh", 56, -1],
  ["tick", 104, -2],
  ["tick", 108, -2],
  ["tick", 112, -2],
  ["tick", 116, -2],
  ["pop", 124, 0],
  ["tap", 180, 0],
  ["tap", 198, 0],
  ["tap", 216, 0],
  ["tap", 232, 0],
  ["riser", 288, -2],
  ["tapDeep", 288, -3],
  ["impact", 288, -5],
  ["pop", 304, 0],
  ["whoosh", 358, -2]
 ],
 "music": {
  "segments": [
   [24, 8, 4],
   [88, 8, 2],
   [184, null, 0]
  ],
  "holdBack": [270, 288],
  "open": 288,
  "fadeFrom": 440
 }
};
