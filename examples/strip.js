// strip — write a band of the present into the past: strip camera, photo-finish, scanning slit.
//   <source>.strip(prev, px, angle, pos, width)
//   prev moves px pixels per frame along angle (turns: 0 left, .25 up), then the source's band at
//   pos (1 = the edge the shift uncovers) is written, width px wide (0 = px). No frame history needed.
//   o0 source · o1 photo-finish (column, scrolls left) · o2 row strip (scrolls up) · o3 sweeping scanner
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

// Source: a bouncing ball and a spinning colour bar
shape(40, 0.12, 0.01)
  .scroll(() => 0.35 * Math.sin(time * 1.1), () => 0.3 * Math.sin(time * 0.7))
  .add(osc(10, 0.1, 1.2).mask(shape(4, 0.6, 0.01).scale(1, 0.05, 1).rotate(() => time)))
  .out(o0)

// Photo-finish: each frame, shift o1 one pixel and write the source's centre column at the edge
src(o0).scrollX(-0.5).strip(o1, 1).out(o1)

// The same thing turned 90°: rows instead of columns
src(o0).scrollY(-0.5).strip(o2, 1, 0.25).out(o2)

// px 0, no shift: a 4-pixel slit sweeps across the frame (like a flatbed scanner) and leaves each column it passes
src(o0).strip(o3, 0, 0, () => (time * 0.1) % 1, 4).out(o3)

render()
