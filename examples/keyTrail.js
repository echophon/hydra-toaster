// keyTrail — the Toaster's Trail on WHT / Trail on BLK: the live picture is written into a store only
// where its luma passes a key, with no clear, so moving bright (or dark) things leave a solid trail.
//   live.keyTrail(src(oN), clip, soft, mode).out(oN)     mode 0 WHT · 1 BLK
//   o0 Trail on WHT: the bright square paints · o1 Trail on BLK: the dark disc paints
//   o2 Trail on WHT stepped once per colour frame (every 4 frames), as the card recorded
//   o3 the live picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

const { gate } = hydraToaster
// the live picture: a bright square and a dark disc drifting over a mid-grey field (o3)
osc(10, 0.02, 0.5).color(0.4, 0.4, 0.4).add(solid(0.15, 0.15, 0.15))   // the field stays within 0.15 … 0.55
  .layer(solid(1, 0.85, 0.5).mask(shape(4, 0.14, 0.01).scrollX(() => 0.3 * Math.sin(time * 0.4)).scrollY(() => 0.2 * Math.sin(time * 0.7))))
  .layer(solid(0.03, 0.05, 0.2).mask(shape(60, 0.12, 0.01).scrollX(() => 0.3 * Math.cos(time * 0.5)).scrollY(() => 0.15 * Math.cos(time * 0.3)))).out(o3)

src(o3).keyTrail(src(o0), 0.7).out(o0)
src(o3).keyTrail(src(o1), 0.1, 0.03, 1).out(o1)
src(o2).blend(src(o3).keyTrail(src(o2), 0.7), gate('strobe', 4)).out(o2)

render()
