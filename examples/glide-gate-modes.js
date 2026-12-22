// glide + gate modes — o0 strobe 4: a new frame every 4th (smooth-ish) · o1 burst 20 on / 40 off:
//   live for 20 frames, then held for 40 · o2 shatter 1/24: the key flips every 24 frames
//   (faster rates strobe the whole frame: keep to 3 flashes a second or fewer)
//   o3 glide with its rate changing every 4 s between 0.2 (slow) and 3 (fast) units/s
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const { glide, gate } = hydraToaster
const live = () => osc(15, 0.1, 1.3).rotate(() => time * 0.3).add(shape(3, 0.3, 0.01).scrollX(() => 0.3 * Math.sin(time * 2)))

src(o0).blend(live(), gate('strobe', 4)).out(o0)
src(o1).blend(live(), gate('burst', 20, 40)).out(o1)
live().layer(solid(1, 0.8, 0.2).matte(shape(4, 0.4, 0.01), 0.5, 0.01, gate('shatter', 1 / 24))).out(o2)
shape(100, 0.12, 0.01).color(0.3, 0.9, 1).scrollX(glide([-0.3, 0.3].fast(2), [0.2, 3].fast(0.5))).out(o3)

render()
