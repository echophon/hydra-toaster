// lineScramble — pay-TV line scrambling. Every scan line gets its own hashed offset.
//   <chain>.lineScramble(mode, depth, decode, seed, lines)       coord
//     mode 0 cut-and-rotate: x' = fract(x + depth·h − decode) (lines wrap round)
//     mode 1 sawtooth shear: h = line/lines · mode 2 line delay: 0, 1 or 2 steps of depth (lines move right)
//     decode subtracts from each line's offset: lines whose offset equals it snap back into place
//     seed picks the pattern: an integer that changes per frame (() => Math.floor(time*25)) is a rolling key
//   <chain>.lineScrambleColor(mode, hue, invert, seed, lines)    color — same lines, same hash:
//     each line's chroma turns by hue × its offset; invert n > 0 inverts alternate bands of 2^(n−1) lines
//   o0 cut-and-rotate, decode sweeping so lines lock and lose · o1 line delay with its colour error,
//   key rolling 25 times a second · o2 sawtooth shear · o3 colour half alone with inverted line pairs
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')

const scene = () => shape(4, 0.5, 0.01).rotate(() => time * 0.2).color(1, 0.6, 0.2)
  .add(osc(20, 0.05, 1).mult(shape(100, 0.3, 0.01)))
const key = () => Math.floor(time * 25)

scene().lineScramble(0, 0.6, () => 0.3 + 0.3 * Math.sin(time * 0.4), 3, 120).out(o0)

scene().lineScramble(2, 0.04, 0, key).lineScrambleColor(2, 0.23, 0, key).out(o1)

scene().lineScramble(1, () => 0.5 * Math.sin(time * 0.5)).out(o2)

scene().lineScrambleColor(0, 0.5, 1, 5, 60).out(o3)

render()
