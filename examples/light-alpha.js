// lightAlpha — light becomes coverage, so a light figure can be laid over a scene.
//   <light>.lightAlpha()     color: alpha = the brightest channel L, colour = rgb / L
//   bg.layer(fig.lightAlpha()) = bg·(1 − L) + fig: light lands on the scene, dark parts are see-through.
//   The light sources here (whitney, lissajous, scanBeam…) output alpha 1, so plain .layer() replaces
//   the scene with black. .add() also works but saturates; this keeps the scene's colour under the light.
//   o0 plain layer: the scene is gone · o1 layer(… .lightAlpha()) · o2 .add() for comparison · o3 a beam over video-like noise
await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
const { tonic } = hydraToaster
const scene = () => osc(6, 0.03, 1.2).rotate(0.4).color(0.5, 0.5, 0.5)
const fig = () => whitney(720, tonic(1 / 480, 6, 0.75, 0.23), 0.45, 1, 0.003, 1, 2).color(1, 0.8, 0.4)

scene().layer(fig()).out(o0)
scene().layer(fig().lightAlpha()).out(o1)
scene().add(fig()).out(o2)
noise(3, 0.2).color(0.3, 0.5, 0.6).layer(oscillon(3, 4, () => time, 0, 0.6).phosphor(2).lightAlpha()).out(o3)

render()
