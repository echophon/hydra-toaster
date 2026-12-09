// glide + gate — the Fairlight CVI's Glide and freeze timing, as parameter helpers.
//   hydraToaster.glide(target, rate)     follow target at most rate units/s (a linear slew)
//   hydraToaster.gate(mode, a, b)        0/1 per frame: 'strobe' N · 'burst' on, off · 'shatter' rate · 'beat' th, bin
//   o0 a shape whose target position jumps every second; glide turns the jumps into steady moves
//   o1 the same jumps without glide · o2 Strobe: the picture freezes, taking a new frame every 10
//   o3 Shatter: a wipe whose stencil inverts every 15 frames
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const { glide, gate } = hydraToaster
const rnd = (seed) => () => { const n = Math.floor(time) + seed; return 0.35 * Math.sin(n * 12.9898 + seed) }
const jx = rnd(1), jy = rnd(7)
const dot = (x, y) => shape(100, 0.12, 0.01).color(1, 0.6, 0.2).scrollX(x).scrollY(y).add(osc(30, 0.02, 0.5).color(0.15, 0.15, 0.25))

dot(glide(jx, 0.8), glide(jy, 0.8)).out(o0)
dot(jx, jy).out(o1)

const live = () => osc(15, 0.1, 1.3).rotate(() => time * 0.3).add(shape(3, 0.3, 0.01).scrollX(() => 0.3 * Math.sin(time * 2)))
src(o2).blend(live(), gate('strobe', 10)).out(o2)

osc(20, 0.1, 1.2).layer(voronoi(5, 0.3, 0.3).color(1, 0.6, 0.3).matte(noise(2, 0.1), 0.5, 0.03, gate('shatter', 1 / 15))).out(o3)

render()
