// columnHist as a waveform monitor — each column's tones drawn up the column, black at the bottom, white at the top.
//   columnHist(tex, K, sigma, gain, mode, grat)   grat = brightness of the 0, 25, 50, 75, 100 % lines
//   o0 mode 3: the trace painted in the picture's own colours, over the dimmed picture
//   o1 mode 1: r, g, b overlaid (they turn white where they agree) · o2 mode 2: r, g, b side by side, a parade
//   o3 the picture
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// A stand-in picture: swap this line for s0.initCam() and src(s0).out(o3) to use a camera.
osc(5, 0.04, 1.1).modulate(noise(2, 0.08), 0.35).layer(shape(100, 0.35, 0.4).luma(0.05, 0.3).color(1, 0.7, 0.5)).out(o3)

src(o3).color(0.2, 0.2, 0.2).add(columnHist(o3, 128, 0.01, 16, 3)).out(o0)
columnHist(o3, 128, 0.008, 12, 1, 0.25).out(o1)
columnHist(o3, 128, 0.008, 12, 2, 0.25).out(o2)

render()
