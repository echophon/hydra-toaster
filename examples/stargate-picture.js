// stargate from any picture — two arguments that make a corridor out of ordinary video.
//   stargate(art, h, Hs, near, far, travel, phase, expo, vertical, smear, taps, fan, even, rays)
//   rays n: cuts the picture into n rows of light, staggered and broken into segments, like slit-scan artwork
//   even 1: spreads the picture evenly through the depth (0, the true camera, magnifies its last tenth)
//   o0 rays 140 + even · o1 even alone: the picture flies past on both walls · o2 rays alone · o3 the picture
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// A stand-in picture: swap this line for s0.initCam() and src(s0).out(o3) to use a camera.
osc(5, 0.04, 1.1).modulate(noise(2, 0.08), 0.35).layer(shape(100, 0.35, 0.4).luma(0.05, 0.3).color(1, 0.7, 0.5)).out(o3)

const fly = () => (time * 0.12) % 1
stargate(o3, 0.02, 0.8, 0.008, 3, 2, fly, 0.3, 0, 0.04, 12, 1, 1, 140).out(o0)
stargate(o3, 0.02, 0.8, 0.008, 3, 2, fly, 0.3, 0, 0, 12, 1, 1).out(o1)
stargate(o3, 0.02, 0.8, 0.008, 3, 4, fly, 0.6, 0, 0, 12, 1, 0, 140).out(o2)

render()
