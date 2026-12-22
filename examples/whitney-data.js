// whitneyData — the figure's light plus which points made it: r = light, g = index i/N (light-weighted
//   mean of the points lighting the pixel), b = phase fract(ratio·i) (the residue class).
//   whitneyData(…) · arabesqueData(…): the base arguments.
//   Whitney coloured by voice; the white source cannot, because downstream every point looks the same.
//   o0 colour by index: g through .colorize() (5-level palette), × the light (r)
//   o1 colour by residue: phase (b) below / above 0.5 → two colours, × light
//   o2 each point shows the video in o3 as it was i/N·40 frames ago: g as a .timeMap(), × light
//   o3 the video (recorded for o2)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const r = tonic(1 / 600, 6, 0.75, 0.23)
const D = () => whitneyData(480, r, 0.45, 1, 0.004, 0.5, 2)
const light = () => D().r()

D().g().colorize().mult(light()).out(o0)
// above / below 0.5 → orange / blue in one evaluation: blue + step·(orange − blue)
D().b().thresh(0.5, 0).color(0.8, -0.1, -0.8).add(solid(0.2, 0.6, 1)).mult(light()).out(o1)
osc(8, 0.06, 1.4).modulate(noise(2, 0.08), 0.3).rotate(() => time * 0.08).out(o3)
timeHistory.record(o3, { frames: 48, scale: 0.5 })
D().g().timeMap(40).mult(light()).out(o2)

render()
