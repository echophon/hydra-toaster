// wrapSurface modes
//   o0 the ten shapes in turn, 4 s each: cylinder · cone · torus · spiky sphere · waving sheet ·
//      sphere · ripple pond · scroll · superellipsoid · star prism
//   o1 morphing: shape runs 0 → 9 and back, so every shape melts into the next
//   o2 the scroll as a transition: amt 0 → 1 → 0 on the T-bar curve, revealing the background
//   o3 the texture
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(30, 0.02, 1).kaleid(4).add(shape(4, 0.3).color(1, 1, 1), 0.3).out(o3)
const bg = () => solid(0.08, 0.08, 0.12)
//             cyl   cone  torus spiky sheet sphere pond scroll super star
const shapes = [0,    1,    2,    3,    4,    5,    6,    7,    8,    9].fast(0.5)
const size =   [0.27, 0.27, 0.27, 0.25, 0.35, 0.27, 0.35, 0.35, 0.2,  0.25].fast(0.5)
const amt =    [0.3,  0.3,  0.1,  0.08, 0.05, 0.27, 0.03, 0.4,  0.6,  0.45].fast(0.5)
const rep =    [1,    1,    1,    1,    1,    1,    4,    1,    1,    1].fast(0.5)

wrapSurface(o3, bg(), shapes, size, amt, 0.35, () => time * 0.3, 0, () => time * 0.2, rep).out(o0)
wrapSurface(o3, bg(), () => 4.5 - 4.5 * Math.cos(time * 0.15), 0.27, 0.27, 0.4, () => time * 0.25).out(o1)
wrapSurface(o3, solid(0.5, 0.2, 0.1), 7, 0.4, hydraToaster.tbar(8, { hold: 0 }), 0.4, 0.2).out(o2)

render()
