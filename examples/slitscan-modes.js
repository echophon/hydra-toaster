// slit-scan modes — timeHistory records o0 (2 s); each output samples that history through a different time map
// (the map's red channel: 0 = now, 1 = depth frames ago). See also slitscan-hydra.js and slitscan.js.
//   o0 the recorded source: a disc of colour stripes swinging side to side, and a turning bar
//   o1 row ↔ column delay: the map blends from x (columns: left = now, right = 1.8 s ago) to y (rows: top = now)
//      and back through the diagonal; delayed columns squeeze and stretch the swinging stripes, delayed rows slant
//      them; both bend the bar
//   o2 radial time: rings of equal delay, the centre 1.8 s in the past and the corners now, so straight stripes curve
//   o3 motion-keyed time: where o0 is changing (|now − 6 frames ago|) the map is 0 and the source is live;
//      everywhere else it is 1.5 s old, so the disc leaves a ghost of where it was
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(60, 0, 1.2).mask(shape(100, 0.8, 0.02).scale(1, () => height / width, 1).scrollX(() => 0.2 * Math.sin(time * 0.3)))
  .add(shape(4, 0.9, 0.004).scale(1, 1, 0.06).rotate(() => time * 0.3))
  .out(o0)

timeHistory.record(o0, { frames: 120, scale: 0.3 })   // 2 s of history at 0.3 resolution (≈ 90 MB at 1080p)

gradient().r().blend(gradient().g(), () => 0.5 - 0.5 * Math.cos(time * 0.1)).timeMap(110).out(o1)

shape(100, 0, 1.2).timeMap(110).out(o2)

src(o0).saturate(0).diff(solid(1, 1, 1).timeMap(6).saturate(0)).color(4, 4, 4).invert().timeMap(90).out(o3)

render()
