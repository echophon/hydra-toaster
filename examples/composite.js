// composite — the picture encoded to an NTSC composite signal and decoded again, as the Toaster
// saw its inputs: dot crawl, chroma smear and cross-colour.
//   composite(tex, cycles, mode, smear, lines, crawl, tint, sat)
//     mode 0 notch: soft luma, rainbow cross-colour on fine stripes
//          1 raw: sharp luma, a crawling dot pattern over every saturated colour
//          2 comb: sharp and clean, dots hanging only on horizontal colour edges
//   o0 notch · o1 raw · o2 comb · o3 the source: saturated discs and a patch of fine stripes
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

// the source (o3): stripes at 185 cycles a width, close to the 190-cycle subcarrier, so they beat
osc(6.2832 * 185, 0, 0).thresh(0.5, 0).mult(shape(4, 0.35, 0).scale(1, 0.6, 1).scrollY(0.25))
  .add(solid(1, 0.1, 0.5).mask(shape(60, 0.2, 0).scrollX(() => -0.2 + 0.05 * Math.sin(time * 0.3))))
  .add(solid(0.1, 0.7, 1).mask(shape(60, 0.2, 0).scrollX(0.22)))
  .add(solid(1, 0.85, 0).mask(shape(4, 0.18, 0).scrollY(-0.28)))
  .add(gradient(0).g().color(0.15, 0.15, 0.15)).out(o3)

composite(o3, 190, 0).out(o0)
composite(o3, 190, 1).out(o1)
composite(o3, 190, 2).out(o2)

render()
