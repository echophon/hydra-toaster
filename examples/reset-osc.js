// resetOsc — an oscillator hard-synced by a picture (an oscillator's reset input). Along each
// scan line, every rising edge of the sync image (luma crossing th) restarts the wave.
//   resetOsc(tex, freq, th, taps, shape, gate)   freq in cycles per frame width
//   shape 0 sine · 1 triangle · 2 saw · 3 square · gate 1 = output 0 while the sync is high
//   tex is a rendered output: here o0 holds the sync image
//   o0 the sync image · o1 saw restarted at each left edge: the shapes "echo" rightward
//   o2 gate mode: the wave runs only outside the shapes, folded · o3 the waveform as a
//   key and as FM: resetOsc → modulateScrollX → key → layer over the sync image
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(5, 0.3, 0.005).rotate(() => time * 0.2)
  .add(shape(100, 0.12, 0.005).scrollX(() => 0.3 * Math.sin(time * 0.4)))
  .add(shape(3, 0.12, 0.005).scrollY(() => 0.3 * Math.cos(time * 0.3)).scrollX(0.3))
  .out(o0)

// Every left edge resets the phase, so stripes line up with each shape's outline
resetOsc(o0, () => 14 + 6 * Math.sin(time * 0.3), 0.5, 48, 2).color(1, 0.6, 0.2).out(o1)

// gate: the oscillator is held at 0 inside the shapes and restarts as the beam leaves each one
resetOsc(o0, 10, 0.5, 48, 1, 1).fold(1.5, () => time * 0.1).color(0.3, 0.9, 1).out(o2)

// The square wave, phase-modulated along the line, keyed into a matte for the sync image
src(o0).color(0.2, 0.2, 0.25)
  .layer(osc(30, 0.1, 1.3).mask(resetOsc(o0, 8, 0.5, 48, 0).modulateScrollX(osc(3, 0.1), 0.05).key(0.5, 6)))
  .out(o3)

render()
