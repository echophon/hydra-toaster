// hv pair — .hv(mode, curve, pair) reads two of the chain's channels: 0 r, g (default) · 1 g, b · 2 r, b.
// After .toYIQ(), g and b carry (I + ½, Q + ½), so pair 1 evaluates hv's shapes on the chroma plane:
// 0 = neutral grey, 1 = the most saturated colours. Any of hv's shapes becomes a chroma key.
//   o0 ramps() (r = H, g = V, b = 45° ramp): pair stepping 0 → 1 → 2, 3 s each, the square shears
//   o1 a round chroma window (mode 0, curve 2) centred on orange with .iq offsets: only orange-ish colours stay
//   o2 the window's shape stepping diamond → cross → square → X, 3 s each (pair 1, on grey-centred chroma)
//   o3 saturation contours: the chroma-plane distance folded into rings, coloured by lumaHue
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

ramps().hv(2, 1, [0, 1, 2].fast(2 / 3)).fold(3, () => -time * 0.05).color(0.4, 0.8, 1).out(o0)

const field = () => osc(4, 0.03, 2).modulate(noise(2, 0.05), 0.3)
const [i0, q0] = hydraToaster.iqOf(0.9, 0.5, 0.2)
field().mask(field().iq(0, 1, -i0, -q0).toYIQ().hv(0, 2, 1).key(0.1, -20)).out(o1)

field().mask(field().toYIQ().hv([0, 1, 2, 3].fast(2 / 3), 1, 1).key(0.25, 20)).out(o2)

field().toYIQ().hv(0, 1, 1).fold(3, () => -time * 0.05).lumaHue(0, 1, 1, 1).out(o3)

render()
