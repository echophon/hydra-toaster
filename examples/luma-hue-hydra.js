// lumaHue × Hydra — after, before and inside built-in functions.
//   o0 after voronoi + kaleid: every cell edge gets a hue by its brightness
//   o1 before diff: spectral rings differenced with a rotated copy of their last frame, and
//      15% of that let in per frame: a diff against its own output flips every frame if it is not eased
//   o2 inside a feedback loop: each pass turns hue by luma, so trails cycle through colours as they fade
//      (the new figure goes in with .logic(…, 2), a max, so the loop can't pile up to white)
//   o3 as a modulator: the colorized field's r/g displace an osc
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

voronoi(6, 0.3, 0.3).kaleid(5).lumaHue(() => time * 0.03, 2, 1, 1).out(o0)

src(o1).blend(shape(100, 0, 1.5).fold(4).lumaHue(0, 1, 1, 1).diff(src(o1).rotate(() => time * 0.05)), 0.15).out(o1)

src(o2).scale(1.01).lumaHue(0.03, 0.5).color(0.97, 0.97, 0.97)
  .logic(shape(3, 0.12, 0.01).rotate(() => time).color(1, 0.6, 0.2), 2).out(o2)

osc(40, 0.05, 1).modulate(noise(2, 0.05).lumaHue(() => time * 0.05, 2, 1, 1), 0.2).out(o3)

render()
