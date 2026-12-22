// tube — the response curve of a camera tube and monitor, as one colour stage (Crutchfield, note 12 §6.3):
//   <chain>.tube(gamma, knee, contrast, bright, invert)      color
//     gamma: the camera's I^γ (0.6–0.9 for a vidicon) · contrast about mid-grey · bright = DC level
//     invert 1: s = −1, the picture turned negative about the bias · knee: above it, values approach 1
//     exponentially instead of clipping (a soft ceiling)
//   In a feedback loop the curve is what makes patterns: put it where the 8-bit clamp used to decide.
//   o0 a ramp through the default curve (top) vs untouched (bottom) · o1 a camera loop with a soft ceiling
//   o2 the inverting loop (Crutchfield's colour waves at φ ≈ −40°) · o3 knee sweeping on a bright osc
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
fps = 30

const ramp = () => gradient(0).r()
ramp().tube().layer(ramp().mask(gradient(0).g().thresh(0.5, 0))).out(o0)

monitor(o1, 0.002, 8).spin(0.698, 0.99).color(1.15, 1.15, 1.15).tube(0.8, 0.8, 1.5)
  .add(shape(100, 0.1, 0.05).scrollX(() => 0.2 * Math.sin(time * 0.4)).color(0.4, 0.8, 1)).vidicon(o1, 0, 0).out(o1)

monitor(o2, 0.002, 8).spin(-0.698, 0.98).hue(0.02).tube(0.7, 0.8, 1.6, 0, 1).vidicon(o2, 0.6, 0.05, 0.002).grain(0.01).out(o2)

osc(8, 0.05, 1.2).color(1.4, 1.4, 1.4).tube(1, () => 0.5 + 0.45 * Math.sin(time * 0.5)).out(o3)

render()
