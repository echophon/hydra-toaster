// scanEnhance — an overdriven video enhancer along the scan line: a causal low-pass (as scanFilter),
// peaking (x + ring·HP), drive up to ×64 around grey, a soft clip, and highlights that streak right.
//   scanEnhance(tex, enhance, ring, bias, smear, blowout, width, taps)    src (reads an output)
//     enhance 0–1 drive (2^(6·enhance)) · ring peaking amount (≈ 0–4) · bias shifts the level into the drive
//     smear 0–1 mixes toward the low-pass · blowout 0–1 how much of the top range trails to the right
//     width = filter time constant (fraction of the frame width) · taps ≤ 32
//   o0 the source · o1 mild sharpen with ringing · o2 hard drive: a black/white threshold with halos
//   o3 smear and blowout: soft, bleeding highlights
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(4, 0.4, 0.2).rotate(() => time * 0.2).color(1, 0.6, 0.3)
  .add(osc(15, 0.05, 1.2).mult(shape(100, 0.25, 0.01).scrollX(0.25)))
  .add(gradient().r().mult(shape(3, 0.3, 0.01).scrollX(-0.25), 0.6)).out(o0)

scanEnhance(o0, 0.1, 2).out(o1)

scanEnhance(o0, 0.8, 3, -0.1).out(o2)

scanEnhance(o0, 0.15, 1, 0, 0.5, 0.35, 0.03).out(o3)

render()
