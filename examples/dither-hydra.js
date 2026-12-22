// dither × Hydra.
//   o0 after kaleid + lumaHue: a spectral mandala in 3 levels per channel, 8×8 matrix
//   o1 as a modulator: one-bit dithered noise displaces an osc, so the displacement is blocky
//   o2 dither, then lumaHue: five grey levels of folded rings become a five-colour palette, dithered between
//      (ordered dither inside a feedback loop freezes: a fixed threshold pattern can't decay below one level)
//   o3 dither then diff(): two dithered fields, one rotating slowly, differenced into moiré
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(10, 0.02, 1.4).kaleid(5).lumaHue(() => time * 0.03, 1).dither(3, 3, 1).out(o0)

osc(30, 0.02, 1).modulate(noise(2, 0.05).dither(2, 6, 0), 0.08).out(o1)

shape(100, 0, 1.5).fold(2, () => -time * 0.05).dither(5, 3, 0).lumaHue(0, 1, 1, 1).out(o2)

shape(100, 0, 1.5).dither(2, 4, 2).diff(shape(4, 0.8, 0.6).rotate(() => time * 0.05).dither(2, 4, 0)).out(o3)

render()
