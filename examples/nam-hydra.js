// nam × Hydra — o0 a mixer-style superimpose: bright titles over a picture with no key
//   o1 three sources: nam chained twice · o2 a "lighten" trail: the brighter of the faded last frame
//   and a moving shape wins · o3 nam, then kaleid + colorama
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.3.0/hydra-toaster.js')

const P = () => noise(2, 0.1).color(0.2, 0.3, 0.6)
const title = () => shape(4, 0.06, 0.005).scale(1, 6, 1).scrollY(() => 0.15 * Math.sin(time * 0.6)).color(1, 1, 0.9)

P().nam(title()).out(o0)
osc(8, 0.05, 1).nam(voronoi(5, 0.3).color(1, 0.4, 0.2)).nam(shape(100, 0.25, 0.05).color(0.2, 1, 1), 0, 0.05).out(o1)
src(o2).brightness(-0.008).nam(shape(3, 0.08, 0.01).color(1, 0.5, 0.2).scrollX(() => 0.35 * Math.sin(time * 1.3)).scrollY(() => 0.3 * Math.cos(time * 0.9))).out(o2)
osc(6, 0.1, 1.2).nam(noise(4, 0.2).color(0.9, 0.9, 0.9), 1).kaleid(5).colorama(() => 0.05 * time % 1).out(o3)

render()
