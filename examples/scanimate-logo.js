// Scanimate-style logo move: lightbox artwork → forward raster → 5-level colorizer → glow.
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
await loadScript('https://cdn.jsdelivr.net/gh/geikha/hyper-hydra@2c62e3f244091a121c5aa6aa6237c2b723ed6a21/hydra-text.js')

// Artwork on the lightbox. scanBeam takes a texture, so the text is rendered into o0 first.
text('HYDRA', { font: 'sans-serif', fontStyle: 'bold', fontSize: '80%' }).out(o0)

// Animation ramp: initial → final over 6 s (repeats every 8 s); wobble multiplied off by the ramp
const ramp = () => Math.min((time % 8) / 6, 1)
const ease = () => 0.5 - 0.5 * Math.cos(Math.PI * ramp())

scanBeam(o0, 140,
  () => 0.15 + 0.75 * ease(),          // size: zoom on from a hot sliver
  () => 0.12 * (1 - ease()) + 0.01,    // bend amplitude settles
  1.5, () => 0.06 * (1 - ease()), 1.0, 1.0, 1.0)
  .out(o1)

src(o1).colorize().out(o2)             // Scanimate 5-band colorizer

src(o2).add(src(o3).scale(1.004).color(0.6, 0.6, 0.66), 0.4).out(o3)   // rescan lag / bloom
render(o3)
