// accum modes — the value drawn as a bar's position (left → right = 0 → 1).
//   o0 rate 0.2 (number), wrap 1: a steady sawtooth · o1 rate () => sine: reverses smoothly, never jumps
//   o2 wrap 0.25: four times as often · o3 audio-free stepped rate: speeds switch every 2 s, position continuous
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { accum } = hydraToaster

const bar = (v) => shape(4, 0.04, 0.01).scale(1, 0.2, 5).scrollX(() => v() - 0.5)
bar(accum(0.2, 1)).out(o0)
bar(accum(() => 0.4 * Math.sin(time), 1)).color(1, 0.6, 0.2).out(o1)
const quarter = accum(0.2, 0.25)
bar(() => 4 * quarter()).color(0.4, 1, 0.7).out(o2)
bar(accum([0.05, 0.5, -0.3, 0.2], 1)).color(0.4, 0.7, 1).out(o3)

render()
