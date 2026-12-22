// pathStreak as a zoom streak — the camera trucks in while the shutter is open.
//   pathStreak(tex, K, zoom, rotate, panX, panY, fade, strobe, cx, cy)
//   K taps (≤128) · zoom < 0 trails outward, > 0 inward · fade 0 = hard box … 1 = fade to black
//   o0 title · o1 outward · o2 hard box swinging out ↔ in · o3 centre follows the mouse
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
await loadScript('https://cdn.jsdelivr.net/gh/geikha/hyper-hydra@2c62e3f244091a121c5aa6aa6237c2b723ed6a21/hydra-text.js')

// pathStreak takes a texture, so the title is rendered into o0 and streaked from there
text('SCAN', { font: 'sans-serif', fontStyle: 'bold', fontSize: '60%' }).out(o0)

// The clean title goes on top of each streak, as in a double exposure
pathStreak(o0, 96, -0.5, 0, 0, 0, 0.85).color(0.5, 1, 3).add(src(o0)).out(o1)

// fade 0: every tap weighs the same, so the streak is a flat-edged box.
// Z swings through 0, so the trail flips from outward to inward.
pathStreak(o0, 96, () => 0.7 * Math.sin(time * 0.8), 0, 0, 0, 0).color(3, 0.8, 0.3).add(src(o0)).out(o2)

// Mouse y is measured from the top of the screen; _st.y runs upward
pathStreak(o0, 96, -0.6, 0, 0, 0, 0.9, 0, () => mouse.x / width, () => 1 - mouse.y / height)
  .color(1, 0.5, 0.2).add(src(o0)).out(o3)

render()
