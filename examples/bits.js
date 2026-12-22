// bits / alu — the 3-bit digital family. Each channel is quantised to 8 levels (3 bits).
//   <chain>.bits(order, op, mask)   reorder the bits (order 0–5: the six orders of b2 b1 b0), then
//                                   op 0 none · 1 AND · 2 OR · 3 XOR with the 3-bit mask (0–7), back to 0–1
//   <chain>.alu(B, op)              3-bit arithmetic/logic per channel between two chains:
//                                   0 ADD · 1 SUB (mod 8) · 2 AND · 3 OR · 4 XOR · 5 NAND · 6 NOR · 7 XNOR
//   o0 a ramp with the bit order stepping: eight stairs reshuffled into barcodes
//   o1 XOR-crushed colour noise · o2 alu XOR of two oscs: a plaid · o3 alu ADD of rings and a turning ramp
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

ramps().r().bits([0, 1, 2, 3, 4, 5].fast(2)).color(0.4, 1, 0.7).out(o0)

noise(2, 0.1).color(1, 0.7, 0.4).bits(2, 3, [0, 1, 2, 3, 4, 5, 6, 7].fast(4)).out(o1)

osc(8, 0.03).alu(osc(8, 0.02).rotate(Math.PI / 2), 4).color(1, 0.5, 0.9).out(o2)

shape(100, 0, 1.5).fold(2).alu(gradient().rotate(() => time * 0.2), 0).out(o3)

render()
