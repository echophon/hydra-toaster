// YIQ modes — .iq's four parameters, and toYIQ shown raw.
//   o0 turn: chroma rotates a full turn every 8 s, brightness unchanged
//   o1 sat sweeping 2 → 0 (grey) → −2 (complementary)
//   o2 (di, dq): a grey ramp tinted by an offset circling the IQ plane
//   o3 toYIQ raw: r = Y (luma), g = I + ½, b = Q + ½ (mid-grey means no chroma)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const scene = () => osc(8, 0.05, 1.5).modulate(noise(2, 0.1), 0.15)

scene().iq(() => time / 8).out(o0)

scene().iq(0, () => 2 * Math.cos(time * 0.4)).out(o1)

ramps().r().iq(0, 1, () => 0.2 * Math.cos(time * 0.8), () => 0.2 * Math.sin(time * 0.8)).out(o2)

scene().toYIQ().out(o3)

render()
