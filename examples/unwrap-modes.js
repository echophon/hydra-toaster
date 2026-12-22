// unwrap modes — one argument at a time, on a target of 12 spokes, rings and a dot orbiting the centre (o0).
//   Unwrapped about its centre, rings become rows, spokes columns, and the orbiting dot moves straight across.
//   o0 the target · o1 cx swinging 0.35 ↔ 0.65: off-centre, the circles unwrap to waves
//   o2 turns swinging 0.5 ↔ 3: the width holds half a turn (6 spokes) … three turns (36)
//   o3 r0 = 0.5, r1 = 0: reversed, the centre at the bottom (the target as seen from its rim)
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const target = () => osc(24 * Math.PI, 0, 0).thresh(0.85, 0.05).color(1, 0.5, 0.2).wrap()              // 12 spokes
  .add(osc(18 * Math.PI, 0, 0).thresh(0.85, 0.05).rotate(Math.PI / 2).color(0.2, 0.5, 1).wrap())       // rings
  .add(shape(100, 0.05, 0.01).scale(1, () => height / width, 1)                                         // a dot on r = 0.3
    .scroll(() => 0.3 * Math.cos(time * 0.15) * height / width, () => 0.3 * Math.sin(time * 0.15)).color(1, 1, 0.6))

target().out(o0)
src(o0).unwrap(() => 0.5 + 0.15 * Math.sin(time * 0.12)).out(o1)
src(o0).unwrap(0.5, 0.5, 0, 0.5, () => 1.75 + 1.25 * Math.sin(time * 0.03)).out(o2)
src(o0).unwrap(0.5, 0.5, 0.5, 0).out(o3)

render()
