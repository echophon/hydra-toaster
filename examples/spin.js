// spin — an aspect-correct rotate and zoom about (cx, cy), for figures and feedback loops.
//   <chain>.spin(angle, zoom, cx, cy)       coord      angle in radians (as rotate), zoom > 1 magnifies
//   Built-in rotate() turns 0–1 coordinates, so on a wide canvas a rotated circle becomes an ellipse
//   and every feedback pass shears. spin turns in square screen units.
//   o0 rotate(): the three spokes lose their equal angles and lengths as they turn · o1 spin(): they keep them
//   o2 spin with a pulsing zoom on an osc · o3 spin about an off-centre point
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const ring = () => whitney(360, 1 / 3, 0.45, 1, 0.004).color(1, 0.7, 0.3)   // three equal spokes, 120° apart

ring().rotate(() => time * 0.3).out(o0)
ring().spin(() => time * 0.3).out(o1)

osc(20, 0.02, 1.2).spin(() => time * 0.2, () => 1 + 0.4 * Math.sin(time)).out(o2)

shape(3, 0.2, 0.01).color(0.4, 0.9, 1).spin(() => time, 1, 0.3, 0.6).out(o3)

render()
