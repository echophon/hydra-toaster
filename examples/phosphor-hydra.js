// phosphor × Hydra — a colour stage: where it sits among combine and feedback stages decides what it curves.
//   o0 .modulate(noise) bends the beam (a coordinate stage: it moves the source wherever it is written), then phosphor
//   o1 phosphor BEFORE .persist: the loop stores display values, so each new trace is curved once and the trail
//      fades from there (after persist it would re-curve the stored trail every frame and pin it near white)
//   o2 phosphor as a film curve on a Hydra source: voronoi cells × 3 through amber, the bright cores burn yellow-white
//   o3 two arabesque voices summed in linear light, the second mirrored top to bottom (.scale(1, 1, -1)), then one
//      curve: where the copies cross their light adds, so crossings burn white instead of clipping to one colour
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster

oscillon(3, 2, () => time * 0.2, 0, 0.7).modulate(noise(1.5, 0.05), 0.03).phosphor(1.3).out(o0)

oscillon(1, 2, () => time * 0.3, () => time * 0.1, 0.6).phosphor(1.5, 1, 0.55, 0.15).persist(o1, 0.9).out(o1)

voronoi(6, 0.15, 0.3).color(3, 3, 3).phosphor(1, 1, 0.55, 0.15).out(o2)

const r = tonic(1 / 600, 5, 0.75, 0.23)
arabesque(300, r, 0.3, 3, 1, 1, 0.004, 0.5, 0).color(1, 0.5, 0.2)
  .add(arabesque(300, r, 0.3, 3, 1, 1, 0.004, 0.5, 0).scale(1, 1, -1).color(0.2, 0.5, 1))
  .phosphor(1.5, 1, 1, 1).out(o3)

render()
