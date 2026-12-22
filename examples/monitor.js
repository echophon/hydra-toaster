// monitor — a camera pointed at its own monitor (Crutchfield, "Space-time dynamics in video feedback", 1984).
//   monitor(tex, focus, taps, bezel)       src: the camera's view of tex
//     · black outside the screen (src() wraps, so plain feedback tiles instead of regressing)
//     · bilinear filtering (outputs are nearest-sampled, so a rotating loop only shuffles pixels)
//     · a Gaussian focus σ (height units) over taps ≤ 16 jittered points; taps 1 = bilinear only
//     · bezel = width of the soft black edge
//   The camera's optics are ordinary coord functions after it: .spin(angle, zoom), .scale, .modulate, .kaleid.
//   A Crutchfield loop: monitor(o0).spin(φ, b).color(f).contrast(…).add(stimulus).vidicon(o0, 0, 0).out(o0)
//   o0 φ = 40°: a ninefold flower that holds · o1 zoom out (b < 1): the infinite regress of screens
//   o2 b > 1: each flash bursts outward and leaves · o3 the o0 loop with plain src() feedback, for comparison
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
fps = 30   // one pass per 1984 video frame: the symmetry depends on the angle per pass

const flash = () => shape(100, 0.12, 0.05).scroll(() => 0.25 * Math.sin(time * 0.3), () => 0.15 * Math.cos(time * 0.4)).color(0.4, 0.8, 1)

// φ = 40°, b = 0.99, gain 1.1 with contrast: bright structure grows, dark dies, so a ninefold flower forms and holds
monitor(o0, 0.002, 8).spin(0.698, 0.99).color(1.1, 1.1, 1.1).contrast(1.5).add(flash()).vidicon(o0, 0, 0).out(o0)

// b = 0.8: the screen inside the screen inside the screen, each bounded by the black bezel
monitor(o1, 0.001, 4, 0.01).spin(() => 0.1 * Math.sin(time * 0.2), 0.8).color(0.85, 0.85, 0.85)
  .add(solid(0.1, 0.1, 0.12)).add(shape(4, 0.15, 0.01).scrollX(0.2).color(1, 0.5, 0.2)).vidicon(o1, 0, 0).out(o1)

// b > 1: a flash every 3 s is magnified on every pass, so it bursts outward in a spiral and leaves through the edge
monitor(o2, 0.002, 8).spin(2.4, 1.06).color(0.97, 0.95, 0.9)
  .add(shape(100, 0.05, 0.02).color(1, 0.6, 0), hydraToaster.kick(3)).vidicon(o2, 0, 0).out(o2)

// the same loop as o0 with plain src(): nearest sampling, no black edge (it wraps), squashed rotation
src(o3).rotate(0.698).scale(0.99).color(1.1, 1.1, 1.1).contrast(1.5).add(flash()).out(o3)

render()
