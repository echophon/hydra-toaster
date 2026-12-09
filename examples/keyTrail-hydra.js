// keyTrail × Hydra — the Toaster's trail family from one function and its neighbours.
//   o0 matte first: the store is filled with a matte every 8 s, then the bright square paints over it
//   o1 Decay Trails: .recurse with adapt 0, the store fading behind the motion
//   o2 a Transporter interpretation (the original's code isn't public): motion-only trails (.recurse
//      mode 1) with snow keyed onto what moves
//   o3 the live picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

const { gate } = hydraToaster
// the live picture: a bright square and a dark disc drifting over a mid-grey field (o3)
osc(10, 0.02, 0.5).color(0.4, 0.4, 0.4).add(solid(0.15, 0.15, 0.15))   // the field stays within 0.15 … 0.55
  .layer(solid(1, 0.85, 0.5).mask(shape(4, 0.14, 0.01).scrollX(() => 0.3 * Math.sin(time * 0.4)).scrollY(() => 0.2 * Math.sin(time * 0.7))))
  .layer(solid(0.03, 0.05, 0.2).mask(shape(60, 0.12, 0.01).scrollX(() => 0.3 * Math.cos(time * 0.5)).scrollY(() => 0.15 * Math.cos(time * 0.3)))).out(o3)

src(o3).keyTrail(src(o0).blend(solid(0.15, 0.3, 0.5), gate('strobe', 480)), 0.7).out(o0)
src(o3).recurse(src(o1), 0.95, 0).out(o1)
src(o3).recurse(src(o2), 0.9, 6, 1).add(noise(300, 4).thresh(0.6, 0).mult(src(o3).diff(src(o2)).thresh(0.08, 0)), 0.6).out(o2)

render()
