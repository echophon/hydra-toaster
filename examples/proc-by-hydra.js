// procBy × Hydra.
//   o0 the CV is the previous frame (src(o0)): a proc amp in a feedback loop, one frame late
//   o1 the CV is a .key() outline: contrast boost only along a moving contour
//   o2 after kaleid; the CV is the same kaleid source rotated, so colour shifts follow the symmetry
//   o3 as a modulator after procBy: the processed picture displaces a ramp
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(20, 0.05, 1).rotate(() => time * 0.05).procBy(src(o0).scale(1.02), 1.5, 0, 0.3).out(o0)

voronoi(6, 0.3, 0.3).color(0.8, 0.5, 1).procBy(noise(2, 0.1).key(0.2, 8, 1), 3, 0.5).out(o1)

osc(15, 0.05, 1.4).kaleid(6).procBy(osc(15, 0.05, 1.4).kaleid(6).rotate(0.3), 0, 0, 1, 2).out(o2)

ramps().r().fold(4).modulate(noise(2).procBy(osc(3, 0.1), 2), 0.2).color(1, 0.6, 0.3).out(o3)

render()
