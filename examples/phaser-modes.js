// phaser modes — one control at a time, all reading o3 (colour bars in a square, bottom right).
//   o0 iPhase swinging 0 → 0.06 (the rest 0): only the I axis (orange–blue) slides right
//   o1 yDisp swinging 0 → 0.15: bright parts of the luma travel further than dark ones
//   o2 flip stepping 0 → 7, 3 s each (iPhase = qPhase = 0.02): which channels are inverted
//   o3 the source
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

osc(8, 0.02, 1.5).mask(shape(4, 0.55, 0.01)).out(o3)

phaser(o3, 0, () => 0.03 + 0.03 * Math.sin(time * 0.4), 0).out(o0)
phaser(o3, 0, 0, 0, () => 0.075 + 0.075 * Math.sin(time * 0.4)).out(o1)
phaser(o3, 0, 0.02, 0.02, 0, 0, 0, [0, 1, 2, 3, 4, 5, 6, 7].fast(2 / 3)).out(o2)

render()
