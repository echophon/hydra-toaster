// wrapSphere modes — on a readable source (red = across, green = down, white grid lines every 1/8)
//   o0 spin alone · o1 tilt alone (±1.2) · o2 radius and light sweeping together · o3 the source
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

gradient(0).add(osc(50.27, 0, 0).thresh(0.97, 0).add(osc(50.27, 0, 0).rotate(Math.PI / 2).thresh(0.97, 0))).out(o3)
const bg = () => gradient(0.2).color(0.15, 0.1, 0.3)
const tri = (u) => 1 - Math.abs(1 - 2 * (u % 1))

wrapSphere(o3, bg(), 0.42, () => time * 0.5, 0, 0.5).out(o0)
wrapSphere(o3, bg(), 0.42, 0, () => 1.2 * Math.sin(time * 0.6), 0.5).out(o1)
wrapSphere(o3, bg(), () => 0.15 + 0.35 * tri(time / 8), () => time * 0.3, 0.2, () => tri(time / 5)).out(o2)

render()
