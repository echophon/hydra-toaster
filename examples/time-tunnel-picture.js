// timeTunnel from any picture — even and rays, as in stargate-picture, around a twisting tunnel.
//   timeTunnel(art, R, near, far, travel, phase, expo, twist, spin, smear, taps, even, rays)
//   o0 rays 90 + even: the picture's colours as streaks of light · o1 even alone. The picture wraps around the
//   wall, so o2 mirrors it top to bottom first (.mirror), or a seam would show where its edges meet
//   o3 the picture
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// A stand-in picture: swap this line for s0.initCam() and src(s0).out(o3) to use a camera.
osc(5, 0.04, 1.1).modulate(noise(2, 0.08), 0.35).layer(shape(100, 0.35, 0.4).luma(0.05, 0.3).color(1, 0.7, 0.5)).out(o3)

const fly = () => (time * 0.1) % 1
src(o3).mirror(0.5, 0.5, 0, 1).out(o2)
timeTunnel(o3, 0.02, 0.008, 3, 2, fly, 0.3, 0.05, 0, 0.03, 12, 1, 90).out(o0)
timeTunnel(o2, 0.02, 0.008, 3, 2, fly, 0.3, 0.06, () => time * 0.02, 0, 12, 1).out(o1)

render()
