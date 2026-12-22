// meshWarp — a vertex-mesh warp: a displacement picture is read only at the vertices of a res × res mesh
// and interpolated between them, so the warp is piecewise linear and its facets show.
//   meshWarp(tex, disp, amount, res)    src (reads two outputs): disp's (r, g) − ½ is the (x, y) offset
//   Reads wrap like src(). Stock Hydra's src(tex).modulate(disp.pixelate(res, res), amount) is the stepped version.
//   o1 the displacement (noise) · o0 the source · o2 meshWarp of the source
//   o3 rubber-sheet feedback: meshWarp of its own output, plus a figure
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

noise(2, 0.1).out(o1)

osc(20, 0.05, 1).mult(shape(4, 0.6, 0.01)).add(shape(100, 0.2, 0.01).color(1, 0.6, 0.2)).out(o0)

meshWarp(o0, o1, 0.4, [3, 4, 5, 6, 7, 8]).out(o2)

meshWarp(o3, o1, 0.01, 6).color(0.98, 0.98, 0.98).add(shape(3, 0.1, 0.01).rotate(() => time).color(0.3, 0.8, 1)).out(o3)

render()
