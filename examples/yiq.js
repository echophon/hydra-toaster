// toYIQ / fromYIQ / iq — a video colour processor: luma (Y) and chroma (I, Q) processed separately.
//   <chain>.toYIQ() → (Y, I + ½, Q + ½) · <chain>.fromYIQ() is the exact inverse
//   <chain>.iq(turn, sat, di, dq)   rotate chroma (turns), scale it, offset it; Y stays exact
//   unlike hue() (HSV), a hue cycle with iq doesn't change brightness
//   o0 a hue cycle at constant luma · o1 fold in YIQ space · o2 greys tinted by a rotating
//   chroma offset · o3 saturation swept through 0 into the complementary colours
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const scene = () => osc(10, 0.05, 1.5).modulate(noise(2, 0.1), 0.2)

// Rotate chroma a full turn every 10 s and boost it 1.4×
scene().iq(() => time * 0.1, 1.4).out(o0)

// Process in YIQ: fold luma and both chroma axes together, then convert back
scene().toYIQ().fold(2, () => time * 0.05).fromYIQ().out(o1)

// A grey pattern gets colour from the (di, dq) offset alone, circling the IQ plane
noise(2, 0.05).fold(3).iq(0, 1, () => 0.18 * Math.cos(time), () => 0.18 * Math.sin(time)).out(o2)

// sat from +1.5 through 0 (grey) to −1.5 (each colour's complement), at the same luma
scene().iq(0, () => 1.5 * Math.cos(time * 0.5)).out(o3)

render()
