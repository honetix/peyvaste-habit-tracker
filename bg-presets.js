/* Peyvaste 8.6.9 (r17) — background presets for «استودیوی تم».
   Each preset is a PAIR: "day" = image for light mode, "night" = image for dark mode.
   src = path prefix; real files are <src>-<size>.{avif,webp,jpg} for each size (short edge px) and <src>-thumb.webp.
   lum = mean luminance 0..1 (drives the automatic readability veil); pos = background-position (focal point).
   Edit with /workspace/pv_r17_tools/add_bg_preset.py — do not hand-edit between the markers unless you know the format. */
window.PEYVASTE_BG_PRESETS=/*PRESETS-BEGIN*/[
  {"id":"persepolis","name":"تخت‌جمشید","day":{"src":"art/bg/persepolis-day-9e57da83","sizes":[720,934],"w":941,"h":1672,"lum":0.882,"pos":"50% 22%"},"night":{"src":"art/bg/persepolis-night-f4b318b6","sizes":[720,934],"w":941,"h":1672,"lum":0.127,"pos":"50% 22%"}},
  {"id":"sprout","name":"جوانه","day":{"src":"art/bg/sprout-day-c1c593c7","sizes":[720,934],"w":941,"h":1672,"lum":0.677,"pos":"50% 58%"},"night":{"src":"art/bg/sprout-night-eb34b112","sizes":[720,934],"w":941,"h":1672,"lum":0.124,"pos":"50% 52%"}},
  {"id":"cosmos","name":"کیهان","day":{"src":"art/bg/cosmos-day-362eef40","sizes":[720,934],"w":941,"h":1672,"lum":0.851,"pos":"50% 50%"},"night":{"src":"art/bg/cosmos-night-044771ce","sizes":[720,934],"w":941,"h":1672,"lum":0.125,"pos":"50% 50%"}},
  {"id":"mist","name":"مِه","day":{"src":"art/bg/mist-day-78379d7d","sizes":[720,934],"w":941,"h":1672,"lum":0.938,"pos":"50% 50%"},"night":{"src":"art/bg/mist-night-7b41653b","sizes":[720,934],"w":941,"h":1672,"lum":0.082,"pos":"50% 50%"}},
  {"id":"sport","name":"تکاپو","day":{"src":"art/bg/sport-day-d33b3ead","sizes":[720,934],"w":941,"h":1672,"lum":0.708,"pos":"62% 60%"},"night":{"src":"art/bg/sport-night-f1a3d625","sizes":[720,934],"w":941,"h":1672,"lum":0.093,"pos":"50% 45%"},"dim":56},
  {"id":"lotus","name":"نیلوفر","day":{"src":"art/bg/lotus-day-d65d1c6e","sizes":[720,934],"w":941,"h":1672,"lum":0.66,"pos":"50% 55%"},"night":{"src":"art/bg/lotus-night-71317c5a","sizes":[720,934],"w":941,"h":1672,"lum":0.595,"pos":"50% 55%"},"blur":6,"dim":64},
  {"id":"griffin","name":"شیردال","day":{"src":"art/glass/griffin-day","sizes":[720,934],"w":934,"h":1684,"lum":0.564,"pos":"50% 62%"},"night":{"src":"art/glass/griffin-night","sizes":[720,934],"w":934,"h":1684,"lum":0.19,"pos":"50% 62%"}}
]/*PRESETS-END*/;
