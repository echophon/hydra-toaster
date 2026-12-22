// meshWarp × Hydra — the displacement is any chain rendered to an output.
//   o0 the source · o1 the displacement: folded ramps, so the mesh tilts in a regular pattern
//   o2 meshWarp → kaleid: faceted mirrors · o3 meshWarp as a modulation source for an osc
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

voronoi(5, 0.2, 0.3).mult(osc(10, 0.05, 1.2)).out(o0)

ramps(0, 1, 45, 0, () => time * 0.05, () => time * 0.03).fold(1.5).out(o1)

meshWarp(o0, o1, 0.3, 4).kaleid(4).out(o2)

osc(30, 0.05, 1.2).modulate(meshWarp(o0, o1, 0.5, 3), 0.15).out(o3)

render()
