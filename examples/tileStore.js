// tileStore — the Panasonic WJ-MX50 Multi: an n × n grid of stills, each the live picture shrunk into
// one tile. tileStore(tex, prev, n, idx) writes tex into tile idx and keeps prev everywhere else.
//   hydraToaster.counter(trigger, n, { once, pulse }) steps idx 0 … n − 1 on each trigger frame
//   o0 Multi 4: a new tile every 1.5 s; the current tile stays live until the count moves on
//   o1 Multi 9 with pulse: exactly one frame is grabbed per tile, every second
//   o2 Multi 16 with once: fills the grid once, then holds (the mixer's ONCE)   o3 the live picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const { counter, gate } = hydraToaster
// the live picture: a turning wheel with a drifting square (o3)
osc(12, 0.05, 1.1).kaleid(6).rotate(() => time * 0.2).layer(solid(1, 0.8, 0.3).mask(shape(4, 0.15, 0.01).scrollX(() => 0.3 * Math.sin(time * 0.7)).scrollY(() => 0.2 * Math.cos(time * 0.5)))).out(o3)

tileStore(o3, src(o0), 2, counter(gate('strobe', 90), 4)).out(o0)
tileStore(o3, src(o1), 3, counter(gate('strobe', 60), 9, { pulse: true })).out(o1)
tileStore(o3, src(o2), 4, counter(gate('strobe', 30), 16, { once: true })).out(o2)

render()
