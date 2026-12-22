// scanOsc — a beam-time oscillator: the phase runs on through the raster like the beam does.
//   scanOsc(freq, lines, lock, shape, fps)   freq in cycles per scan line · lines 0 = pixel rows
//   lock 0 free (crawls fract(freq·lines) cycles/frame) · 1 H-locked (vertical) · 2 V-locked (sloped)
//   shape 0 sine · 1 triangle · 2 saw · 3 square
//   o0 V-locked bars on a 24-line raster · o1 free-running crawl + modulateScrollX FM
//   o2 H × V square waves through .logic (XOR) · o3 a scanOsc folded and used as a modulator
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// V-locked: freq = m/lines gives m near-horizontal bars; on a coarse raster they step line by line
scanOsc(() => 5 / 24 + 0.03 * Math.sin(time * 0.3), 24, 2, 1).color(1, 0.55, 0.15).out(o0)

// Free-running on 60 lines: freq·lines = 241.004, so the bars lean one period down the frame
// and crawl 0.004 cycles per frame. modulateScrollX shifts the phase along each line per pixel:
// video-rate linear FM, as on an analog video oscillator
scanOsc(4 + 1.004 / 60, 60, 0, 0)
  .modulateScrollX(osc(3, 0.05).rotate(() => time * 0.1), 0.15)
  .color(0.3, 0.8, 1).out(o1)

// Analog logic between an H-locked and a V-locked square wave: XOR gives a checkerboard
scanOsc(6, 0, 1, 3).logic(scanOsc(() => 4 / height, 0, 2, 3), 3).color(0.9, 0.9, 0.3).out(o2)

// Composes like osc: a sawtooth raster, folded into a triangle, displaces a noise field
noise(3, 0.1).modulate(scanOsc(3 / 48, 48, 2, 2).fold(1, () => time * 0.2), 0.3)
  .fold(3).color(0.9, 0.4, 1).out(o3)

render()
