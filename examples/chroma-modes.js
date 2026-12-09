// chroma modes — the vertical tools on one strip (a three-colour spread), shown as tables.
//   o0 shift: the strip moves 1/120 of the width per row and wraps, one full turn down the table
//   o1 nuke: the strip and its mirror image, twice as fast (the manual's "Rotate", the code's Nuke)
//   o2 vposter: 96 bands at the top down to 2 at the bottom (8 steps)
//   o3 vspread: top strip to its negative, row by row (the Fade to Neg construction)
await loadScript(window.HYDRA_TOASTER_URL || 'https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.4.0/hydra-toaster.js')

const { strip, tool } = hydraToaster.chroma
const S = () => strip.spread([0, 0, 0.2], [0.9, 0.2, 0.3], [1, 1, 0.6])

tool.shift(S()).out(o0)
tool.nuke(S()).out(o1)
tool.vposter(S, 8).out(o2)
tool.vspread(S(), S().invert()).out(o3)

render()
