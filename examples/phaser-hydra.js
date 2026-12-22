// phaser × Hydra.
//   o0 inside a feedback loop: each frame delays chroma a little more than luma, so a drawn figure
//      leaves trails that split into luma and chroma (the new figure goes in with .logic(…, 2), a max)
//   o1 the source for o2 and o3: voronoi cells coloured by an osc
//   o2 kaleid() after phaser: the colour split mirrored into a slow star
//   o3 diff() with the source: only what the delays moved lights up
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

phaser(o0, 0.001, 0.003, 0.004).color(0.97, 0.97, 0.97)
  .logic(shape(4, 0.12, 0.01).rotate(() => time * 0.3).scrollY(() => 0.2 * Math.sin(time * 0.2)).color(1, 0.8, 0.4), 2).out(o0)

voronoi(5, 0.2, 0.3).mult(osc(6, 0.03, 1.4)).out(o1)

phaser(o1, 0.01, 0.03, 0.05).kaleid(5).out(o2)
phaser(o1, 0, () => 0.02 + 0.02 * Math.sin(time * 0.3), 0.02, 0.04, 0.04, 0.04).diff(src(o1)).out(o3)

render()
