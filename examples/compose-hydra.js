// compose × Hydra — Porter-Duff between ordinary Hydra chains.
//   o0 kaleid voronoi xor a rotating osc (luma keys: the brightness of each side is its key)
//   o1 chromaKey output (alpha) placed over a moving gradient: compose(…, 4) = B over A with alpha keys
//   o2 compose inside feedback with alpha keys: the new figure over (3) its zooming, fading past. Hard alpha keys
//      recompose cleanly; luma keys would re-key the trail by its own brightness every pass and kill it at once
//   o3 nested: (A in B) xor C, then colorama
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

voronoi(8, 0.3, 0.2).kaleid(6).compose(osc(20, 0.05, 1).rotate(() => time * 0.1), 11).out(o0)

gradient(1).compose(osc(10, 0.1, 2).chromaKey(...hydraToaster.iqOf(0, 1, 0), 0.25, 0.1), 4, 0).out(o1)

shape(4, 0.3, 0.01).rotate(() => time).key(0.5, 64).color(1, 0.7, 0.2)
  .compose(src(o2).scale(1.03).color(0.95, 0.95, 0.95), 3, 0).out(o2)

osc(30, 0.02, 1).compose(shape(100, 0.5, 0.2), 5).compose(shape(4, 0.3, 0.01).rotate(() => time * 0.3), 11)
  .colorama(() => time * 0.02).out(o3)

render()
