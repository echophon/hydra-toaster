// composite × Hydra — the decoder as a chain element.
//   o0 generation loss: the output re-encoded every frame with a little of the live picture
//      mixed back in, a dub of a dub of a dub, colour smearing further each pass
//   o1 time-base error: the decoder's sampling wobbles sideways line by line (an unstable deck),
//      so the dot pattern tears along with the picture
//   o2 the artefacts alone: |raw decode − source| × 4: only what the composite round trip adds (dots, smear, fringes)
//   o3 the live picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

osc(40, 0.02, 1.3).mult(osc(2, 0.05, 0).rotate(0.6)).add(shape(60, 0.2, 0.01).color(1, 0.2, 0.4).scrollX(() => 0.2 * Math.sin(time * 0.3))).out(o3)

composite(o0, 190, 0, 3, 240, 1, 0, 1.05).blend(src(o3), 0.08).out(o0)
composite(o3, 190, 1).modulateScrollX(osc(60, 0.2, 0).rotate(1.5708), 0.004).out(o1)
composite(o3, 190, 1).diff(src(o3)).color(4, 4, 4).out(o2)

render()
