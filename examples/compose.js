// compose — the 12-mode Porter-Duff compositor. A = this chain, B = the argument chain.
//   <chain>.compose(B, mode, key)   key 1 (default): keys from luma (most Hydra sources have alpha 1)
//                                   key 0: keys from alpha, e.g. after .key() or .chromaKey()
//   modes: 0 clear · 1 A · 2 B · 3 A over B · 4 B over A · 5 A in B · 6 B in A
//          7 A out B · 8 B out A · 9 A atop B · 10 B atop A · 11 xor
//   rgb is premultiplied (on black); alpha is the composite's coverage, so the result can be composed again.
//   o0 every mode in turn, 2 s each · o1 xor (11) of two moving keyed figures
//   o2 A in B (5): an osc only inside a circle · o3 atop (9) with alpha keys from .key()
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

shape(4, 0.5, 0.01).rotate(() => time * 0.2).key(0.5, 64).color(1, 0.55, 0.2)
  .compose(shape(100, 0.4, 0.01).scrollX(() => 0.15 * Math.sin(time)).key(0.5, 64).color(0.2, 0.6, 1),
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 0)
  .out(o0)

shape(3, 0.4, 0.01).rotate(() => time * 0.3).compose(shape(4, 0.4, 0.01).rotate(() => -time * 0.2), 11).color(0.4, 1, 0.7).out(o1)

osc(30, 0.05, 1.2).compose(shape(100, 0.35, 0.01), 5).out(o2)

noise(3, 0.1).key(0.3, 20).color(1, 0.4, 0.6).compose(gradient().r().key(0.5, 4).color(0.3, 0.9, 1), 9, 0).out(o3)

render()
