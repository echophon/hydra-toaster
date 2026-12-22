// vidicon × Hydra — the storage stage at the end of any chain that reads its own output.
//   o0 after modulate: noise-warped feedback whose memory spreads · o1 .hue() after it: hue drifts as the smoke diffuses
//      (not colorama inside a loop, or on a source with a black ground: it adds its amount to saturation and
//      value as well as hue, so black is lifted and the loop fills up)
//   o2 the two-output τ-sum: o3 keeps a long average of o2 (the tube's charge) that is fed back into o2
//   o3 that slow average itself (persist), a ghost of everything o2 showed
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
fps = 30
const seed = () => shape(4, 0.05, 0.01).rotate(() => time).scroll(() => 0.25 * Math.sin(time * 0.5), 0).color(0.4, 0.9, 1)

src(o0).modulate(noise(3, 0.1), 0.005).color(0, 0, 0).add(seed()).vidicon(o0, 0.3, 0.65, 0.004).out(o0)

seed().vidicon(o1, 0.2, 0.75, 0.005).hue(0.01).out(o1)

monitor(o2, 0.001, 4).spin(0.5, 0.97).color(0.75, 0.75, 0.75).add(src(o3).color(0.2, 0.2, 0.2)).add(seed()).vidicon(o2, 0, 0.05, 0.002).out(o2)

src(o2).color(0.3, 0.3, 0.3).persist(o3, 0.7).out(o3)   // ×(1 − 0.7): a true running average, so o2's loop gain stays 0.75 + 0.2 < 1

render()
