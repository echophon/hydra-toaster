// foldChain — a cascade of doublers with phase added (+) or subtracted (−) before each stage,
// chosen per stage by route's base-3 digits (stage 1 lowest: 0 off · 1 + · 2 −).
//   <chain>.foldChain(freq, phase, route, stages)   stages 1–6 (6 rests on an unpublished manual)
//   route 1 is a plain .fold(); every other routing is a motion .fold() can't make.
//   All four: a radial ramp (or ramps) and the phase drifting slowly.
//   o0 route 1: phase into stage 1, every ring scrolls outward together (= .fold)
//   o1 route 121: + into all five stages: rings scroll and swap at once
//   o2 route 81: phase into stage 5 only, rings stay put and swap thickness
//   o3 route 7 (+ stage 1, − stage 2) on ramps(), per channel: R, G, B bars at different rates
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const ph = () => time * 0.03

shape(100, 0, 1.5).foldChain(1, ph, 1, 4).color(1, 0.7, 0.3).out(o0)

shape(100, 0, 1.5).foldChain(1, ph, 121, 5).color(0.4, 1, 0.6).out(o1)

shape(100, 0, 1.5).foldChain(1, ph, 81, 5).color(0.4, 0.7, 1).out(o2)

ramps().foldChain(1, ph, 7, 4).out(o3)

render()
