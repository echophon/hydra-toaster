// tbar modes — the T-bar position drawn as a bar wipe with a white edge (left = 0, right = 1), 3 s per move.
//   o0 mode 'pingpong' (the default): there and back, holding 1 s at each end
//   o1 mode 'loop': 0 → 1, hold, jump back to 0 · o2 curve 'linear' against o0's 's'
//   o3 go: an Auto press every 6 s (here gate('strobe', 360)); each press runs to the other end
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const { tbar, gate } = hydraToaster
const bar = (x) => osc(20, 0.1, 1.2).wipe(solid(0.08, 0.08, 0.12), x, 0, 0.002, 0, 1, 0.5, 0.5, 0.01)

bar(tbar(3)).out(o0)
bar(tbar(3, { mode: 'loop' })).out(o1)
bar(tbar(3, { curve: 'linear' })).out(o2)
bar(tbar(3, { go: gate('strobe', 360) })).out(o3)

render()
