// ruttEtra — luminance lifts each scan line (the "Vasulka effect"); crossings add.
//   ruttEtra(tex, lines, depth, width, intensity, bright)
//   o0 source · o1 classic · o2 deep lift, sparse lines · o3 breathing depth → colorizer
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Source: soft terrain plus a bright blob, i.e. the "face" on the camera.
// Swap for: s0.initCam(); src(s0).out(o0)
noise(2.5, 0.15)
  .add(shape(40, 0.3, 0.25).scrollY(() => 0.15 * Math.sin(time)), 0.6)
  .out(o0)

ruttEtra(o0, 90, 0.15, 1.2, 1.2, 0.05)
  .out(o1)

// Fewer lines with a big depth: each line rides the terrain like a contour plot
ruttEtra(o0, 40, 0.35, 1.5, 1.4, 0.02)
  .color(0.3, 1, 0.5)
  .out(o2)

// Line brightness feeds the 5-level colorizer
ruttEtra(o0, 140, () => 0.08 + 0.08 * Math.sin(time * 0.4), 1, 1, 0.03)
  .colorize()
  .out(o3)

render()
