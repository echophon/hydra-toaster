// wrapSurface × Hydra — the shapes as chain elements.
//   o0 the drums seen on a composite TV (raw decoder: the dot pattern crawls over the colour)
//   o1 a cylinder wrapped with its own output: a turning drum inside a drum inside a drum
//   o2 a waving flag of the live picture, leaving a zooming, fading trail of itself behind it
//   o3 the live picture
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.5.0/hydra-toaster.js')

osc(8, 0.03, 1.2).modulate(noise(2, 0.1), 0.3).add(shape(4, 0.25, 0.01).color(1, 1, 1), 0.4).out(o3)

wrapSurface(o1, src(o3).luma(0.4), 0, 0.2, 0.35, 0.25, () => time * 0.2).out(o1)
composite(o1, 190, 1).out(o0)
wrapSurface(o3, src(o2).scale(1.015).color(0.93, 0.93, 0.93), 4, 0.3, 0.05, 0.25, 0.4, 0.05, () => time * 0.3, 1.5).out(o2)

render()
