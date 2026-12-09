// composite modes — the decoder's knobs, on a hue wheel with a white disc (o3)
//   o0 tint sweeping ±1 rad: the hue knob on a TV (the decoder's phase error)
//   o1 smear 1 · 2 · 3 every 4 s, saturation 1.6: the chroma filter spans 1, 2 or 3 subcarrier
//      cycles, so colour bleeds further past the edges
//   o2 cycles 100 ↔ 260 in raw mode, crawl off: the dot pattern coarsens and fines, holding still
//   o3 the source
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

osc(4, 0.02, 1.5).kaleid(6).rotate(() => time * 0.05).add(shape(60, 0.12, 0.01).color(1, 1, 1)).out(o3)

composite(o3, 190, 0, 1, 240, 1, () => Math.sin(time * 0.4)).out(o0)
composite(o3, 190, 0, () => 1 + Math.floor(time / 4) % 3, 240, 1, 0, 1.6).out(o1)
composite(o3, () => 180 + 80 * Math.sin(time * 0.25), 1, 1, 240, 0).out(o2)

render()
