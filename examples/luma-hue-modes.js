// lumaHue modes — each argument on its own, on a horizontal ramp (o0–o2) and a colour osc (o3).
//   o0 hue: the whole spectrum scrolls (spread 1, colorize 1)
//   o1 spread stepping 0.5 → 1 → 2 → 4: more turns of hue from black to white
//   o2 sat sweeping 0 → 2 · o3 colorize crossfading 0 → 1: the osc's own colours → a pure luma rainbow
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

ramps().r().lumaHue(() => time * 0.1, 1, 1, 1).out(o0)

ramps().r().lumaHue(0, [0.5, 1, 2, 4], 1, 1).out(o1)

ramps().r().lumaHue(0, 2, () => 1 + Math.sin(time * 0.7), 1).out(o2)

osc(8, 0.05, 1.2).lumaHue(0, 2, 1, () => 0.5 + 0.5 * Math.sin(time * 0.5)).out(o3)

render()
