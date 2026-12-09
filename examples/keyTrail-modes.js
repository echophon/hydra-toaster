// keyTrail modes — o0 clip sweeping 0.3 → 0.9: below about 0.55 the grey field writes too
//   o1 soft 0 ↔ 0.3 every 4 s: a hard key vs a feathered one
//   o2 mode 0 ↔ 1 every 6 s: WHT then BLK, over the same store
//   o3 the live picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

// the live picture: a bright square and a dark disc drifting over a mid-grey field (o3)
osc(10, 0.02, 0.5).color(0.4, 0.4, 0.4).add(solid(0.15, 0.15, 0.15))   // the field stays within 0.15 … 0.55
  .layer(solid(1, 0.85, 0.5).mask(shape(4, 0.14, 0.01).scrollX(() => 0.3 * Math.sin(time * 0.4)).scrollY(() => 0.2 * Math.sin(time * 0.7))))
  .layer(solid(0.03, 0.05, 0.2).mask(shape(60, 0.12, 0.01).scrollX(() => 0.3 * Math.cos(time * 0.5)).scrollY(() => 0.15 * Math.cos(time * 0.3)))).out(o3)

src(o3).keyTrail(src(o0), () => 0.6 + 0.3 * Math.sin(time * 0.3)).out(o0)
src(o3).keyTrail(src(o1), 0.7, () => (Math.floor(time / 4) % 2 ? 0.3 : 0)).out(o1)
src(o3).keyTrail(src(o2), () => (Math.floor(time / 6) % 2 ? 0.1 : 0.7), 0.05, () => Math.floor(time / 6) % 2).out(o2)

render()
