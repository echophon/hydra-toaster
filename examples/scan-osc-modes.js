// scanOsc modes — lock, shape and lines.
//   o0 H-locked (lock 1), shape cycling every 2 s: sine → triangle → saw → square
//   o1 V-locked (lock 2) on 32 lines: freq = m/32 gives m near-horizontal bars, m stepping 3…7
//   o2 free-running (lock 0): freq·lines just off a whole number, so the bars crawl; the
//      fractional part swings ±0.01 cycles per frame, so the crawl slows, stops and reverses
//   o3 lines stepping 8 → 16 → 32 → 64: the same sloped saw, its raster getting finer
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

scanOsc(6, 0, 1, [0, 1, 2, 3]).color(1, 0.6, 0.2).out(o0)

scanOsc([3 / 32, 4 / 32, 5 / 32, 6 / 32, 7 / 32].fast(2), 32, 2, 1).color(0.4, 0.9, 1).out(o1)

scanOsc(() => 6 + (0.01 * Math.sin(time * 0.3)) / 120, 120, 0, 0).color(0.5, 1, 0.6).out(o2)

scanOsc(2.25, [8, 16, 32, 64], 2, 2).color(1, 0.5, 0.8).out(o3)

render()
