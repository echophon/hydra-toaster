// radar — a P7 PPI display: the two-layer cascade phosphor (RCA US 2,476,619).
//   The beam excites a blue layer (a short flash); that blue light excites a yellow-green layer
//   with a long power-law tail. So the slow layer is fed from the fast one, not from the beam:
//     o1 beam (sweep + echoes) · o2 yellow layer: src(o1).hyperDecay(o2, τ, n) · o0 = blue head + yellow tail
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const sweep = () => time * 0.6                       // radians: one turn every ~10 s

// The beam: a radial line rotating about the centre, brighter where it crosses echoes.
// Its width (≈ 1% of the height) covers one frame's advance at the rim, so the sweep paints solid.
// Built in square coordinates, then squeezed by height/width so the scope is round on any screen.
// (a function, because Hydra chain methods modify the chain they're called on)
const line = () => shape(4, 1, 0).scale(1, 0.5, 0.012).scrollX(0.25).rotate(sweep).mult(shape(64, 0.92, 0.01))
// A power-law tail forgets how bright it started: I(t) = I0/(1 + I0·t/τ) → τ/t once I0·t ≫ τ.
// So the faint ground clutter must stay below τ/T (≈ 3e-4 for a 5 s memory) or, seconds later,
// it glows as brightly as the echoes. enc 3 then lifts it to a faint visible sweep (3e-4 → 0.07).
const echoes = noise(9, 0.01).thresh(0.78, 0.03).add(solid(0.0003, 0.0003, 0.0003))
line().mult(echoes).scale(1, () => height / width, 1).out(o1)

// Yellow layer: excited by the blue flash, power-law decay (P7: τ ≈ 1.5 ms, n ≈ 1).
// enc 3 stores light as I^(1/3) so the tail stays visible for seconds (what a dark-adapted eye sees)
src(o1).hyperDecay(o2, 0.0015, 1, 1, 3).out(o2)

// What you see: blue-white flash at the sweep head, yellow-green afterglow behind it
src(o1).color(0.55, 0.7, 1).add(src(o2).color(1.9, 2.5, 0.6))           // tail brightened for viewing
  .add(line().scale(1, () => height / width, 1).color(0.1, 0.16, 0.1))   // the beam's position, faintly
  .out(o0)

render(o0)
