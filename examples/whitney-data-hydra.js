// …Data × Hydra — both figures, coloured by voice with built-in stages.
//   o0 arabesqueData: index → .colorize() palette × light (each of the n points keeps its colour as it moves)
//   o1 whitneyData: phase → .color() ramp (b = 0 blue … 1 red) × light: each residue class, each arm, its own hue
//   o2 arabesqueData, mirrored (mx −1): .thresh() of the index picks the first 30% of the points (i/N < 0.3), lit in gold; where many
//      points overlap their mean index tends to 0.5, so a middle slice would pick dense areas instead
//   o3 whitneyData with .lightAlpha(): the index-coloured figure laid over an osc scene
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
// Each figure call below is a full evaluation of the figure, so the colour maths is factored to
// call each one as few times as possible.
const r = tonic(1 / 600, 6, 0.75, 0.23)
const A = () => arabesqueData(240, r, 0.3, 3, 1, 1, 0.005, 0.5, 2)
const P = () => whitneyData(360, r, 0.45, 1, 0.005, 0.5, 2)
const L = () => arabesqueData(240, r, 0.3, 3, -1, 1, 0.005, 0.5, 2)
const W = () => whitneyData(720, r, 0.45, 1, 0.004, 0.5, 2)

A().g().colorize().mult(A().r()).out(o0)
// b·red + (1 − b)·blue = blue + b·(red − blue): one figure call fewer than b and 1 − b separately
P().b().color(0.8, -0.1, -0.8).add(solid(0.2, 0.4, 1)).mult(P().r()).out(o1)
const slice = () => L().g().thresh(0.3, 0).invert()   // 1 where i/N < 0.3: the first 30% of the points
slice().color(1, 0.8, 0.3).add(solid(0.25, 0.25, 0.3)).mult(L().r()).out(o2)      // (grey + slice·gold)·light
osc(5, 0.02, 1.2).color(0.4, 0.4, 0.4).layer(W().g().colorize().mult(W().r()).lightAlpha()).out(o3)

render()
