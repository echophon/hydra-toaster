// pathStreak — the camera moves while the shutter is open: zoom, rotation and pan, in any mix.
//   pathStreak(tex, K, zoom, rotate, panX, panY, fade, strobe, cx, cy)
//   zoom < 0 trails outward · rotate in turns over the exposure · pan in screen fractions ·
//   fade 0 hard box … 1 fade to black · strobe ≥ 1 = that many discrete exposures (Marey)
//   o0 title · o1 rotation arcs · o2 zoom + rotate vortex, centre on the mouse · o3 pan, strobed
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
await loadScript('https://cdn.jsdelivr.net/gh/geikha/hyper-hydra@2c62e3f244091a121c5aa6aa6237c2b723ed6a21/hydra-text.js')

text('SPIN', { font: 'sans-serif', fontStyle: 'bold', fontSize: '60%' }).out(o0)

// Pure rotation: concentric arcs, longer at the rim (taps adapt, so no gaps)
pathStreak(o0, 96, 0, () => 0.12 * Math.sin(time * 0.5), 0, 0, 0.8).color(1, 0.6, 0.2).add(src(o0)).out(o1)

// Zoom + rotate: every streak is a log spiral about the centre (Whitney's cam rig, Trumbull's slit-scan stand)
pathStreak(o0, 96, -0.5, 0.15, 0, 0, 0.85, 0, () => mouse.x / width, () => 1 - mouse.y / height)
  .color(0.4, 0.8, 1.5).add(src(o0)).out(o2)

// Pan with 6 strobe flashes: discrete copies along the camera path
pathStreak(o0, 64, 0, 0, () => 0.25 * Math.sin(time * 0.6), 0.05, 0.7, 6).color(0.8, 1, 0.5).add(src(o0)).out(o3)

render()
