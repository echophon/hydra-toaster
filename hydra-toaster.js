/*!
 * hydra-toaster.js — analog and early-digital video instruments for Hydra
 * https://hydra.ojack.xyz  (tested against hydra-synth 1.4.0, WebGL1/regl)
 *
 * One library from three (v0.6.0): hydra-toaster (video editors, switchers, DVEs), hydra-scan
 * (scan processors, beams, phosphors, slit-scan, camera feedback) and hydra-euro (modular
 * video-synthesis operators). Sketches written for either sibling run unchanged: hydraScanimate
 * and hydraEuro are other names for hydraToaster.
 *
 * Every function is a native Hydra chain element (src / coord / color / combine / combineCoord), so
 * it composes with osc, noise, shape, gradient, modulate*, mult, add, layer and out.
 *
 *   Part 1  Editors and switchers    transitions, DVE moves, framestores, ChromaF/X, composite
 *   Part 2  Scan processors          raster, slit-scan, Whitney, oscillograph, phosphor, feedback
 *   Part 3  Modular operators        folds, oscillators, keys, logic, coordinates, YIQ, line effects
 *
 * Operators whose control matters per pixel come in two forms:
 *   .op(x)            color: x is one value per frame (a number or () => …)
 *   .opBy(chain, …)   combine: the chain is a per-pixel control voltage (a patch cable)
 *
 * ─── Which one? (overlaps, measured: these pairs give the same picture) ─────
 *   .spin(a, z)                    = .persp(0, 0, a, 2, 0, 0, z)    spin adds a pivot, persp the 3-D
 *   .fold(f, p)                    = .foldChain(f, p, 1, 1)         foldChain routes phase per stage
 *   .iq(h, s)                      = .lumaHue(h, 0, s)              lumaHue adds hue by brightness
 *   .lumaHueBy(cv, d, 0)           = .procBy(cv, 0, 0, d, 0)        procBy adds contrast, bright, sat
 *   .persist(p, k)                 = .vidicon(p, k, 0)              persist has k per channel, vidicon blur
 *   .recurse(p, k, 0)              = .blend(p, k)                   but recurse settles in 8 bits
 *   scanFilter(o, w, r, 0, 1, n)   = scanEnhance(o, 0, r, 0, 0, 0, w, n)   filter / overdrive
 *   .waveshape(7, g)               = .tube(g, .999)                 tube adds the soft ceiling
 *   .circleMap(0, w)               = .wrapShift(-w)                 circleMap adds the coupling K
 *   a.wipe(b, t, s, w)             = a.layer(b.matte(wipePattern(s), t, w))   wipe adds a border
 *   .logic(b, 3), .logic(b, 0)     = .diff(b), .blend(b)            mosaic(o, x, y, 1) = pixelate
 *   Close, but not the same: .logic(b, 2) is a max per channel, .nam(b) keeps the whole brighter
 *   pixel · wrapSphere is flat-on and movable, wrapSurface shape 5 has perspective and 3 axes ·
 *   .polar turns a ramp's values, .unwrap / .wrap turn a picture (and keep circles round) ·
 *   .key cuts by brightness, .matte by arrival time, .band also paints a flat colour.
 *
 * ═══ Part 1: Editors and switchers ═════════════════════════════════════════════
 *
 * ─── Transitions ─────────────────────────────────────────────────────────────
 *   <b>.matte(pattern, t, soft, invert, steps)                   combine
 *       Turns any chain into a wipe pattern, the way the Toaster's wipes were key pictures.
 *       The pattern's luma (clamped to 0…1) is the time at which each pixel switches:
 *       dark pixels switch first, light ones last. The resulting key goes into the ALPHA of
 *       the chain it is called on, so Hydra's own layer() does the mix:
 *           a.layer(b.matte(pattern, t, soft))     t 0 = all A · t 1 = all B
 *       t is range-extended (Grass Valley US 5,283,652): t·(1 + 2·soft) − soft, so t = 0
 *       and t = 1 are clean at any softness, with no fringe at either end.
 *         soft    edge width in pattern units (0.001 = hard, 0.3 = a slow dissolve-like edge)
 *         invert  1 reverses the order (light first)
 *         steps   > 1 quantises the key into that many levels (16 = the Toaster's soft wipes)
 *       Any chain is a pattern: gradient().r() (bar wipe), shape() (iris), noise() (organic),
 *       voronoi(), osc(), src(s0) (a luma wipe from a picture), .hv / .polar.
 *       Because only alpha changes, layer() mixes exactly; mask() would darken instead.
 *
 *   <a>.wipe(b, t, shape, soft, angle, rep, cx, cy, border, br, bg, bb)   combine
 *       The broadcast pattern wipe (Grass Valley wipe solid, US 4,805,022 / 5,283,652):
 *       B replaces A where the pattern is below t, with the pattern normalised over nine screen
 *       points so t 0 → 1 always runs exactly edge to edge.
 *         shape   0 bar · 1 box · 2 diamond · 3 circle · 4 clock · 5 star · 6 cross ·
 *                 7 barn door · 8 vee · 9 triangle · 10 pentagon · 11 hexagon · 12 heart ·
 *                 13 keyhole · 14 eye · 15 rounded box · 16 sweep · 17 fan
 *                 (sweep and fan turn about cx, cy: on an edge or corner they are SMPTE's
 *                 single sweeps and fans; their cut always points away from the screen centre)
 *         angle   rotation (radians) · rep > 1 repeats the pattern in cells ·
 *         cx, cy  pattern centre · border > 0 a coloured band (br, bg, bb) on the edge
 *       The pattern is in screen space (combines get no coordinates), so coord functions after
 *       .wipe() move both pictures but not the edge; for a warped edge use .matte on a warped
 *       pattern chain, which wipePattern gives you.
 *   wipePattern(shape, angle, rep, cx, cy)                       src
 *       .wipe's pattern generator on its own: grey = when each pixel switches, normalised the
 *       same way, for .matte. Being a chain, the edge can now be warped and combined, as a
 *       switcher's pattern modulator did (Grass Valley DD10):
 *           a.layer(b.matte(wipePattern(12).modulateScrollX(osc(30, 0, 0), 0.03), t, 0.01))
 *       modulate* = a rippled edge (osc speed 0 = "Lock") · .mult(p2) = MIX · .nam(p2) = NAM ·
 *       .mirror = double sweeps, saloon doors, box variants.
 *   <a>.nam(b, mode, soft)                                       combine
 *       Non-additive mix (video mixers' NAM): the whole pixel of the brighter (mode 0) or
 *       darker (mode 1) source wins, so hues never blend (unlike a per-channel max).
 *       soft > 0 blends over a luma difference of ±soft.
 *   cellOrder(nx, ny, order, sub, seed)                          src
 *       Grey arrival time per cell, a pattern for .matte: order 0 random · 1 snake ·
 *       2 raster · 3 diagonal · 4 clockwise spiral inward · 5 waterfall (columns fall in
 *       turn, SMPTE 350) · 6 column snake. Outward spiral: .matte(…, invert 1). sub 1 adds an in-cell bar so the
 *       wipe runs continuously through each cell (SMPTE matrix wipes, CVI Disintegrate).
 *
 * ─── Moves (DVE) ────────────────────────────────────────────────────────────
 *   <chain>.persp(rx, ry, rz, dist, x, y, s)                     coord
 *       A flat 3-D plane DVE (Ampex ADO-style inverse projection): rotate the picture
 *       about x/y/z (radians), with perspective dist (focal length in screen heights;
 *       small = strong), offset x, y and scale s. Identity at the defaults.
 *       Outside the plane Hydra's outputs wrap, so key it with perspMatte:
 *           bg.layer(pic.persp(…).mask(perspMatte(…)))
 *   perspMatte(rx, ry, rz, dist, x, y, s, side)                  src
 *       White where the plane of .persp(same args) is visible: side 0 front face ·
 *       1 back face · 2 both. Flip to another source: layer a second picture keyed with side 1.
 *   <chain>.cubeFace(face, rx, ry, rz, dist, x, y, s, depth)     coord
 *   cubeMatte(face, rx, ry, rz, dist, x, y, s, depth)            src
 *       The Toaster Cube: a box (screen-shaped faces, depth × width deep) rotated about its
 *       centre. cubeFace maps a picture onto one face; cubeMatte is white where that face is
 *       visible (face −1 = the whole silhouette). Faces 0 front · 1 right · 2 back · 3 left ·
 *       4 top · 5 bottom. At rest face 0 fills the screen like .persp's identity.
 *       Front-facing faces never overlap, so layer one chain per face in any order:
 *           bg.layer(A.cubeFace(0, …P).mask(cubeMatte(0, …P))).layer(B.cubeFace(1, …P).mask(cubeMatte(1, …P)))
 *       ry 0 → π/2 turns face 1 (right) to the front.
 *   wrapSphere(tex, bg, radius, spin, tilt, light, cx, cy, rep)  src
 *       A Mirage-style globe: the output tex wrapped once round a sphere (equirectangular),
 *       over the chain bg. spin turns it about its vertical axis, tilt towards the viewer
 *       (radians); light 0 flat → 1 fully shaded from the upper left; rep wraps it rep times
 *       around. The picture's centre faces the viewer at spin 0.
 *   wrapSurface(tex, bg, shape, size, amt, rx, ry, rz, phase, rep, light, dist)  src
 *       More Mirage shapes, ray-cast per pixel (each pixel steps along its ray to the surface),
 *       so the near side hides the far side as the Mirage's Z-buffer did:
 *         shape 0 cylinder (radius size, half-height amt) · 1 cone (apex up) · 2 torus (ring
 *         radius size, tube radius amt) · 3 spiky sphere (spike height amt) · 4 waving sheet
 *         (half-height size, wave height amt, rep waves across) · 5 sphere (radius size, half-
 *         height amt: equal = a ball) · 6 ripple pond (the sheet with rings running out from the
 *         centre: wave height amt, rep rings, phase moves them out) · 7 scroll (amt 0 flat → 1
 *         rolled up from the right edge towards the viewer: a transition; rep rolls it tighter)
 *         · 8 superellipsoid (amt 0 diamond · .25 ball · 1 nearly a cube) · 9 star prism (rep
 *         lobes, 1 = five; amt their depth)
 *       A fractional shape morphs between neighbours, as the Mirage morphed between shapes:
 *       shape 4.5 is half sheet, half sphere, the picture crossfading between their maps.
 *       rx, ry, rz turn the shape (radians, as persp); phase slides the texture round it (on the
 *       sheet: moves the wave); rep wraps it rep times around; light 0 flat → 1 shaded; dist =
 *       camera distance in screen heights (smaller = stronger perspective). Sizes in screen
 *       heights. Cost: up to 80 distance steps a pixel inside the shape's bounding sphere.
 *   composite(tex, cycles, mode, smear, lines, crawl, tint, sat)  src
 *       NTSC composite round trip: tex encoded as Y + I cos θ + Q sin θ at 4 × subcarrier (the
 *       Toaster's sampling) and decoded again as a TV does, with its artefacts:
 *         cycles  subcarrier cycles across the width (190 ≈ the real ratio)
 *         mode    0 notch: soft luma, rainbow cross-colour on fine detail · 1 raw: sharp luma,
 *                 a dot pattern over saturated colour · 2 comb (one line): sharp and clean,
 *                 dots only on horizontal colour edges
 *         smear   chroma filter length 1, 2 or 3 cycles (colour bleeds past edges)
 *         lines   scan lines (the subcarrier flips phase each line)
 *         crawl   1 flips it each frame too, so the dots crawl · 0 holds them still
 *         tint    decoder hue error (radians: the TV's hue knob) · sat  decoder colour gain
 *       Reads its neighbours, so it is a src of an output: composite(o0).out(o1). ≤ 20 reads.
 *   slats(tex, bg, t, n, dir, mode)                              src
 *       Segmented moves (Toaster/Videonics/Panasonic squeeze, push, split, blinds): the
 *       picture tex (o0–o3, s0–s3) moves off within n slats, revealing the chain bg.
 *         dir 0 horizontal · 1 vertical
 *         mode 0 squeeze to the slat start · 1 push off · 2 split from the centre ·
 *              3 squeeze to the centre (letterbox)
 *   pageTurn(tex, under, t, angle, radius, back)                 src
 *       A page turn on a cylinder (Sony EP 0 186 206; Microtime US 5,053,762): tex curls off
 *       towards the direction angle (radians; the default 0.6 peels from the bottom-right
 *       corner), revealing the chain under, with a contact shadow.
 *         radius   curl radius in screen heights · back 0 a light solid back ·
 *                  1 the picture seen through the paper
 *   mosaic(tex, nx, ny, taps)                                    src
 *       Tile-averaged mosaic (the Toaster's "average of all the colors"): each of nx × ny
 *       tiles is the mean of taps × taps samples (taps ≤ 8). Built-in pixelate takes one
 *       sample per tile.
 *
 * ─── Framestores (feedback: read an output back as prev) ───────────────────
 *   <live>.recurse(prev, k, adapt, mode)                         combine
 *       The Quantel recursive framestore (US 4,163,249): keeps k of the stored picture prev
 *       each frame, less (mode 0) or more (mode 1) where live and prev differ by more than
 *       about 1/adapt. Mode 0 averages still areas and keeps moving ones live (noise
 *       reduction); mode 1 leaves trails only behind what moves. adapt 0 = plain recursion.
 *       Every step moves at least 1/255, so 8-bit outputs settle instead of stalling.
 *           src(s0).recurse(src(o1)).out(o1)
 *       adapt must sit above the noise, or the noise itself counts as motion. "Disappear when
 *       stationary": live.diff(src(oN)) against a slow average live.recurse(src(oN), .97, 0).
 *   <live>.keyTrail(prev, clip, soft, mode)                      combine
 *       The Toaster's Trail on WHT / BLK: live is written over the stored picture prev only
 *       where its luma is above clip (mode 0, WHT) or below it (mode 1, BLK), with no clear,
 *       so the trail stays until something is written over it. soft = key edge width.
 *           src(s0).keyTrail(src(o1), 0.6).out(o1)
 *       Decay Trails = .recurse(prev, k, 0). The card updated once per colour frame: put the
 *       result through src(oN).blend(…, hydraToaster.gate('strobe', 4)) for that 15 Hz step.
 *   tileStore(tex, prev, n, idx)                                 src
 *       The Panasonic WJ-MX50 Multi: writes the output tex, shrunk, into tile idx of an n × n
 *       grid (row by row from the top left) and keeps the chain prev everywhere else; idx −1
 *       writes nothing. Drive idx with hydraToaster.counter:
 *           tileStore(o3, src(o0), 3, hydraToaster.counter(hydraToaster.gate('strobe', 30), 9)).out(o0)
 *
 * ─── Colour ─────────────────────────────────────────────────────────────────
 *   <chain>.lumaLut(table, row, filter, poster, bw, blur, comp)  color
 *       ChromaF/X: recolour by luma through a table, which is any Hydra output
 *       (x = level dark → bright, y = table row, top → bottom; the Toaster's had 120 rows).
 *         row     which row (0…1; animate it to cycle) · filter 1 uses the screen row instead,
 *                 offset by row (the Toaster's Filter mode)
 *         poster  > 1 quantises into that many bands, each read at its centre (Sharp)
 *         bw      1 the B&W button: the table colour replaces the picture (1 read) ·
 *                 0 the Color button: the composite signal is looked up, four samples
 *                 (Y ∓ I, Y ∓ Q) through the same table, then decoded, so output chroma ≈ table
 *                 chroma + (slope of the table's luma) × input chroma. A normal table passes
 *                 the picture through; a negative table also flips its hue (4 reads)
 *         blur    1 averages ±1/96 along the table (the Blurred posterization), 3× the reads
 *         comp    1 reads levels on the Toaster's 96-column axis (legal luma = columns 19.5–84),
 *                 so Color mode reaches the table's sub-black and super-white ends
 *       Tables: hydraToaster.chroma(name) builds the ChromaF/X presets from built-ins.
 *
 * ─── Parameter helpers (plain JS, for arguments: they return () => number) ──
 *   Their own arguments can be numbers, functions or Hydra arrays: glide([-0.3, 0.3].fast(2), 0.8).
 *   hydraToaster.glide(target, rate)
 *       The Fairlight CVI's Glide: follows target (a number or a function) at most rate
 *       units per second (also a number or a function), a linear slew, so jumps become
 *       constant-speed moves. rate 0 follows instantly.
 *   hydraToaster.gate(mode, a, b)  → 0 or 1 per frame (frames, as the CVI counted fields)
 *       'strobe' a = N         1 on every Nth frame (freeze: src(oN).blend(live, gate))
 *       'burst'  a = on, b = off   1 for a frames, then 0 for b frames
 *       'shatter' a = rate     flips 0 ↔ 1 every 1/rate frames (1 = every frame; for .matte invert)
 *       'beat'   a = threshold, b = fft bin   1 on the frame the audio level rises past a
 *   hydraToaster.tbar(dur, { curve, mode, hold, go })  → T-bar position 0 … 1
 *       The Toaster's Auto button. dur is a Toaster Medium speed (NT-Toaster's measured
 *       Switcher 2.0 durations, in fields at 59.94 Hz): 'wipe' 49 · 'push' 54 · 'fade' 64 ·
 *       'trj' 88 · 'fire' 113 · 'shatter' 158 · 'cube' 213 · 'spin' 372 · 'sheep' 670;
 *       or a number of seconds.
 *         curve 's' (default; the 2.0 S-curve, 3t² − 2t³) · 'linear'
 *         mode  'pingpong' (default) · 'loop' (jump back to 0) · 'once'
 *         hold  seconds held at each end (default 1)
 *         go    a function (e.g. gate('beat', …)): each rising edge runs the bar to the
 *               other end, like pressing Auto; mode is then ignored
 *   hydraToaster.counter(trigger, n, { once, pulse })  → 0 … n − 1, or −1
 *       Steps on each frame trigger() is truthy (e.g. a gate) and wraps at n; holds between
 *       triggers. once: stops at −1 after n (the WJ-MX50's ONCE) · pulse: −1 except on trigger
 *       frames, so tileStore grabs one still per trigger instead of a live tile.
 *   hydraToaster.chroma(preset, { authentic })  → an unrendered table chain for .lumaLut
 *       ChromaF/X tables built from Hydra built-ins: render one, then look it up:
 *           hydraToaster.chroma('fire').out(o3); src(s0).lumaLut(o3, () => (time * 0.1) % 1)
 *       Presets (the manual's names; contents reconstructed, since the originals were data files
 *       the released source doesn't include): chroma.list. Spaces and punctuation are ignored
 *       ('Fade to Neg' = 'fadetoneg'). Each also has a number, which wraps past the end; an array of
 *       names or numbers plays them in turn, as arrays do anywhere in Hydra:
 *           hydraToaster.chroma([25, 23, 17].fast(0.5).smooth()).out(o3)
 *         0 normal · 1 negative · 2 contrast · 3 brightness · 4 sepiatone · 5 marsfilter ·
 *         6 oceanfilter · 7 sunsetfilter · 8 solarfilter · 9 huefilter · 10 huebands ·
 *         11 posterize · 12 lightposter · 13 heavyposter · 14 bwposter · 15 redposter ·
 *         16 solarize · 17 nuke · 18 nukesolar · 19 crazynuke · 20 fadetoneg · 21 fadepostneg ·
 *         22 chrome · 23 gold · 24 redchrome · 25 fire · 26 snowmids · 27 snowlights ·
 *         28 snowdarks · 29 zebrastripe · 30 stripefilter · 31 greenneon · 32 colorbands ·
 *         33 rainbostripe · 34 rainbobands · 35 softrainbow
 *       authentic lays the strip on the Toaster's 96-column axis,
 *       for lumaLut comp 1. Builders for your own: chroma.strip (normal, negative, spread(...colours),
 *       spectrum(n), snow(cols), poster(S, n)) and chroma.tool (vspread(top, bot), shift(S, dir),
 *       nuke(S, dir), vspectrum(n, dir), vposter(() => S, steps)), following LUT4.a: Shift wraps
 *       one full turn down the table, Nuke runs the strip and its mirror image twice as fast.
 *       All five are safe to use in several places: their state steps once per frame.
 *
 * ─── Coordinates ────────────────────────────────────────────────────────────
 *   <chain>.mirror(x, y, h, v)                                   coord
 *       The Fairlight CVI's mirror, with a movable axis (Hydra's kaleid is polar only).
 *         h  1 keeps the left of the axis x and reflects it onto the right · −1 keeps the
 *            right · 0 off
 *         v  1 keeps the top of the axis y (Hydra's _st.y is 0 at the top) · −1 the bottom ·
 *            0 off
 *       Order matters as for any coord function: src(s0).mirror().scale(z) mirrors in the
 *       source's space; src(s0).scale(z).mirror() mirrors on screen.
 *
 * ═══ Part 2: Scan processors ═══════════════════════════════════════════════════
 *
 * ─── Scan processing (Scanimate / Rutt-Etra) ────────────────────────────────
 *   scanBeam(tex, lines, size, amp, kx, bx, ky, beam, gain)        src
 *       Forward-mapped raster: each source scan line is drawn along its deflected
 *       path as a Gaussian beam and light ADDS — folds glow, stretches open gaps,
 *       size→0 collapses to a hot line. Cost ≈ (2·amp/size + 1)·lines reads/px.
 *         y' = 0.5 + (v-0.5)·size + amp·sin(2π·kx·u + 1.3t)   (bend along a line)
 *         x' = 0.5 + (u-0.5)·size + bx·sin(2π·ky·v + 0.7t)    (bend down the raster)
 *   ruttEtra(tex, lines, depth, width, intensity, bright)        src
 *       Luminance lifts each scan line (the "Vasulka effect"), additive crossings,
 *       brightness ∝ 1/beam speed. Vertical displacement only. ≈ 2·depth·lines reads/px.
 *   .band(th, soft, r, g, b)                                      color
 *       One colorizer slice: soft-edged luminance band → flat colour + alpha.
 *   .colorize(levels?, bg?)                                       chain method
 *       Scanimate 5-level colorizer: stacks band() slices with layer().
 *       levels = [[th, soft, r, g, b], ...], bg = [r, g, b].
 *
 * ─── Optical slit-scan & streak (Trumbull, Doctor Who, Superman titles) ─────
 *   stargate(art, h, Hs, near, far, travel, phase, expo, vertical, smear, taps, fan, even, rays)  src
 *       Closed-form slit-scan exposure: one wall pair of the Stargate corridor.
 *       By default (fan 1) that is the 2001 look: two planes whose rays fill the frame
 *       top to bottom, meeting at a vertical seam about 2·h/far wide (vertical=1 turns it 90°).
 *       Art y → rays down the wall, art x → flight along the track.
 *       Each pixel integrates its own footprint along the track (about one tap per texel,
 *       at most `taps` ≤ 32, default 8, 4 reads each), so the vanishing point glows
 *       instead of aliasing while magnified areas cost a single filtered read.
 *       smear widens that integral (slit width / shutter time) for softer streaks.
 *       Increasing phase flies forward: art features rush out of the vanishing point.
 *       fan (default 1) spaces the art's rows evenly in ray angle. fan 0 instead gives a
 *       flat wall of height Hs (Hs is ignored at fan 1), leaving black above and below.
 *       For a closed box use fan 0 with a second call at vertical=1, swapping h and Hs
 *       between the calls so the walls meet on the diagonals.
 *       Made for detailed artwork. For an ordinary picture, two more arguments (both 0 = off):
 *       even 1 spreads the art evenly through the depth (log depth) instead of the true camera's
 *       perspective, which magnifies the last tenth of the art over most of the screen;
 *       rays n cuts the art into n rows of light, staggered and broken into segments.
 *         stargate(o1, .02, .8, .008, 3, 2, () => time * .12 % 1, .3, 0, 0, 12, 1, 1, 140)
 *   timeTunnel(art, R, near, far, travel, phase, expo, twist, spin, smear, taps, even, rays)  src
 *       The same exposure on a cylinder of radius R (Doctor Who, 1973 titles).
 *       Art y wraps around the tunnel; twist = turns per e-fold of depth (a log spiral),
 *       spin rotates the whole tunnel. Same footprint integration, even and rays as
 *       stargate. A picture shows a seam where its top meets its bottom: .mirror(.5, .5, 0, 1) it first.
 *   pathStreak(tex, K, zoom, rotate, panX, panY, fade, strobe, cx, cy)  src
 *       Any camera move during the exposure: zoom (< 0 trails outward, log-uniform), rotate
 *       (turns), pan (screen fractions). Zoom + rotate = log-spiral vortex; adding pan moves its
 *       centre. Taps adapt to each pixel's streak length (≤ K ≤ 128). strobe ≥ 1 = that many
 *       discrete exposures (Marey's moving plate).
 *
 * ─── Whitney differential dynamics (John Whitney, Digital Harmony 1980) ─────
 *   Point i of n moves at i× the base rate: phase = fract(ratio·i) (Whitney's STEP).
 *   At ratio = p/q the points fall into q groups; just off it they curl into spirals.
 *   Shared tail arguments: spot (Gaussian σ, height units), glow (3σ halo), gain
 *   (film curve 1−e^(−gain·light); gain ≤ 0 = linear light), expo + strobe (open shutter: strobe ≤ 16 samples over
 *   `expo` of ratio behind the current one), cx, cy (centre). Output is white; use .color().
 *   whitney(n, ratio, radius, td, spot, glow, gain, expo, strobe, cx, cy)       src
 *       Polar field (COLUMNBC): angle 2π·td·ratio·i, radius radius·i/n. Each pixel reads
 *       only the points on nearby rings, so cost depends on spot size, not n.
 *   arabesque(n, ratio, radius, span, mx, my, spot, glow, gain, expo, strobe, cx, cy)  src
 *       Arabesque (1975): points on a circle pushed right by i·ratio, wrapping in a field
 *       span·radius wide; ratio = 1/q gives q circles. mx/my = polarity switch.
 *   Cost per copy at 1080p on an M2 Max as a share of a 60 fps frame, n = 360: whitney < 1/8
 *   (any n); arabesque ≈ 1/27 (each pixel solves for the few points that can reach its row;
 *   n ≤ 1024). Both ∝ strobe. Budget about a quarter of that on a base M1. A figure used twice
 *   costs twice: render it to an output once and src() it (the …Data channels especially).
 *   whitneyBy(cv, n, ratio, depth, radius, td, spot, glow, gain, expo, strobe, cx, cy)  src
 *       whitney with a per-pixel ratio: ratio + depth·cv.r, where cv is any chain (noise,
 *       osc, shape, another output). Each region shows the figure at its own moment of the
 *       cycle: a canon laid out in space, at whitney's cost. cv.r = 0 is exactly whitney.
 *       (A chain passed as a float argument fails silently in Hydra 1.4, which is why this is a
 *       separate function.) Rotate it with .spin(), which keeps it round; move it with cx, cy.
 *   arabesqueBy(cv, n, ratio, depth, …)                            src
 *       The same per-pixel twin for arabesque: the base function's arguments with cv first
 *       and depth after ratio. cv.r = 0 reproduces the base function exactly.
 *   Linear light: gain ≤ 0 returns the light itself (× −gain; × 1 at gain 0) instead of the
 *       film curve. Sum voices first, then apply one display curve, or feed true light to the
 *       persistence physics, as the oscillograph family does:
 *         whitney(…, gain = 0).color(1, .3, .2).add(whitney(…, 0).color(.2, 1, .4)).phosphor(1.5)
 *       (A canon of film-curved voices clips where they overlap; linear voices add.)
 *   whitneyData(…) · arabesqueData(…)                              src
 *       The base function's arguments; returns r = light (film or linear, per gain),
 *       g = the light-weighted mean index i/N of the points lighting the pixel, b = their mean
 *       phase fract(ratio·i) (the residue class). Colour by voice downstream:
 *         whitneyData(…).g().colorize().mult(whitneyData(…).r())      index → palette × light
 *         whitneyData(…).b().thresh(.5).mult(whitneyData(…).r())       half the residues
 *       or use g as a time map: whitneyData(…).g().timeMap(30) — each point shows the input as
 *       it was i/N·30 frames ago (record it first with timeHistory.record(o)).
 *   <light>.lightAlpha()                                          color
 *       Light → coverage for laying a figure over a scene: alpha = brightest channel L,
 *       colour = rgb / L, so bg.layer(fig.lightAlpha()) = bg·(1 − L) + fig. These sources
 *       output alpha 1, so a plain .layer() would replace the scene with black.
 *   hydraToaster.tonic(rate, Q, pull, offset)  → () => ratio
 *       Runs at `rate` cycles/s but slows near every p/q with q ≤ Q so resonances hold
 *       (pull 0 = linear … 1 = momentary stop). Never reverses.
 *
 * ─── Oscillograph beam (Laposky, Bute, harmonograph) ────────────────────────
 *   The beam follows a path; each segment adds the exact integral of a moving Gaussian,
 *   so brightness per unit length ∝ time the beam spends there (turning points glow,
 *   jumps are faint) and joints add up without beading. Output is LINEAR light that can
 *   exceed 1: chain .phosphor() (or .color()) to display it.
 *   Shared tail: n (segments), beam (σ in px), dwell (1 = light on a CRT / open shutter,
 *   0 = pen and ink: even line weight), gain, cx, cy.
 *   oscillon(fx, fy, phase, rot, size, damp, turns, fx2, fy2, px2, py2, py,
 *            shape, modf, am, fm, circ, drive, expo, wheel, n, beam, dwell, gain, cx, cy)   src
 *       One beam for Lissajous figures, harmonographs and Laposky's oscillons; read the
 *       arguments left to right and stop when you have what you need:
 *         oscillon(3, 2)                    Lissajous x = sin(3t), y = sin(2t), one period
 *         oscillon(3, 2, () => time, 0.3)   … with the x phase sweeping, turned 0.3 rad
 *         oscillon(2, 3, 0, 0, .9, .18, 10, 3, 2, .3, .9, 1.57, 0,0,0,0,0,0,0,0, 1024, 1.5, 0)
 *                                           lateral harmonograph, drawn in ink from release
 *       size = figure height; damp = e-folds per period; turns = periods drawn. fx2/fy2 add a
 *       second pendulum per axis (each axis is then their mean), with phases px2/py2; py is the
 *       first y pendulum's phase. Laposky's vocabulary: shape 0 sine · 1 tri · 2 saw · 3 square;
 *       modf/am/fm third oscillator; circ 1 = polar sweep; drive = tanh; expo = long exposure
 *       over a drifting phase; wheel = rotation of his R/B/G filter wheel (0 = white).
 *       With shape 0 and fm 0 the path is stepped by rotators (cheapest); other shapes and FM
 *       cost about 2× per segment. Cost also grows with the figure's area. With damping a pixel
 *       stops once the shrinking figure is inside it.
 *   .phosphor(k, r, g, b)                                         color
 *       1 − e^(−k·light·tint). Default P1 green (.25 1 .35); P11 blue .3 .5 1; P4 white 1 1 1.
 *   Cost ∝ n per pixel; segments are culled by bounding box. Per copy at 1080p on an M2 Max,
 *   as a share of a 60 fps frame: oscillon(3, 2) (n 256) ≈ 1/4.5, a 1024-segment harmonograph
 *   ≈ 1/2 (less where it has decayed inside the pixel), shaped or modulated (general path) ≈ 1/4 at n 256.
 *
 * ─── Phosphor persistence (8-bit feedback that fades to black) ──────────────
 *   Plain feedback (`.add(src(o0).color(k))`) freezes where one frame's loss is under half
 *   a step: k = 0.98 leaves a 25/255 haze forever. These add ±½ step of noise before the
 *   store (stochastic rounding), so the stored value is right on average and trails reach 0.
 *   <light>.persist(prev, kr, kg?, kb?, floor, dither)            color
 *       prev·k + light per frame; kg and kb default to kr; floor subtracts floor/255 per frame.
 *   <light>.hyperDecay(prev, tau, n, dither, enc, tauG, tauB, nG, nB)   color
 *       Power-law phosphor (1 + t/τ)^(−n), stepped exactly from the stored value using the
 *       measured frame time (fps-independent). enc > 1 stores I^(1/enc), so 8 bits reach far
 *       down the faint tail; the output is then that encoded value (a viewing curve).
 *       tau and n are red's; tauG/tauB and nG/nB default to them, so channels can decay at
 *       their own rates (two phosphor layers in one output). The step is driven by the spot's
 *       brightest channel, so a coloured trail fades without changing hue.
 *   <light>.afterglow(prev, 'P1' | 'P4' | 'P31' | 'P39' | 'P7', dither, tint)   color
 *       persist/hyperDecay with phosphor data from research/scan note 08 (hydraToaster.phosphors).
 *       tint 1 (default): the phosphor emits its own colour, so the excitation's luma is
 *       recoloured. P7 is the radar cascade: a blue-white flash that leaves a long yellow-green
 *       tail. tint 0 keeps the excitation's colour and uses only the decay.
 *   <chain>.halo(tex, radius, amount, taps)                       color
 *       CRT halation: light trapped in the faceplate glass returns as a ring around every bright
 *       spot, with a dark moat inside r_c = radius (r_c ≈ 1.79 × glass thickness). Adds the
 *       halo of `tex` to the chain, usually the same light: src(o1).halo(o1, 0.03, 0.5).
 *       amount = fraction of light in the halo (glass traps ≈ 56%). taps ≤ 32 (default 16)
 *       jittered per frame: grainy alone, smooth when followed by .persist() / afterglow.
 *   hydraToaster.keep(T10) → () => per-frame keep factor for a 10% time of T10 seconds.
 *   Measured (M2 Max, Metal): plain k = .90 / .98 stall at exactly 5 / 25 out of 255, the
 *   P7 power law at 3/255. With dither they all reach 0. Costs the same as plain feedback.
 *
 * ─── Camera–monitor feedback (Crutchfield, Physica D 10, 1984) ──────────────
 *   A camera filming its own monitor is a map I(n+1) = T(I(n)) applied once per frame. Plain
 *   src(o0) feedback gets three things wrong: outputs wrap at the edge (the monitor's surround is
 *   black), are nearest-sampled (a rotating loop shuffles pixels instead of blurring them), and
 *   rotate() is not aspect-correct (every pass shears on a wide canvas). These fix that:
 *   <chain>.spin(angle, zoom, cx, cy)                             coord
 *       Rotate (radians, as rotate) and zoom (> 1 magnifies) about (cx, cy) in square screen
 *       units. Use it in loops and on figures (whitney…) instead of rotate().
 *   monitor(tex, focus, taps, bezel)                              src
 *       The camera's view of tex: bilinear filtering, a Gaussian focus σ = focus (height units)
 *       over taps ≤ 16 jittered points (taps 1 = bilinear only), black outside the screen with a
 *       soft edge `bezel` wide. Coord functions after it are the optics: .spin, .scale,
 *       .modulate (magnets), a blended .scale(1, −1, 1) (a mirror).
 *   <light>.vidicon(prev, lag, leak, sigma, dither)               color
 *       The tube's memory added to the incoming light: lag·prev + leak·(Gaussian σ blur of prev),
 *       stochastically rounded (dither 1) so trails reach black in 8 bits. Decay (lag),
 *       diffusion (leak, sigma) and gain (an upstream .color()) are separate knobs. leak 0 is
 *       .persist(prev, lag); lag 0, leak 0 just adds the rounding to a plain loop.
 *   <chain>.tube(gamma, knee, contrast, bright, invert)          color
 *       The tube/monitor response: I^gamma, contrast about mid-grey, bright (DC), invert 1 = the
 *       negative about the bias, and a soft ceiling above `knee` (exponential approach to 1, not
 *       a clip). The loop's nonlinearity as a control. Defaults: 0.75, 0.85, 1, 0, 0.
 *   <chain>.grain(amount, seed, mono)                             color
 *       Zero-mean white noise with standard deviation `amount`, new per pixel and frame;
 *       independent per channel (mono 1 = luma grain). ≈ 0.01 is Crutchfield's noise floor:
 *       it lets a loop with gain > 1 start from black and breaks the exact cycles 8 bits allow.
 *   A loop: monitor(o0).spin(0.698, 0.99).color(1.1, 1.1, 1.1).contrast(1.5).add(stimulus)
 *           .vidicon(o0, 0, 0).out(o0)    with fps = 30: 40° per pass makes ninefold flowers.
 *   Keep the loop gain below 1 where it should die out: a feedback gain f·(1 + …) above 1 fills
 *   the screen. Avoid colorama() inside a loop: it adds to saturation and value too.
 *
 * ─── Lattice dynamics (Crutchfield §5: video feedback as a lattice simulator) ──
 *   <chain>.diffuse(tex, D)                                      color
 *       + D·∇²tex (5-point Laplacian, pixel units) at the screen position: the σ∇² term.
 *       Stable for 0 ≤ D ≤ 0.25; one pass spreads like a Gaussian of variance 2D px².
 *       D < 0 sharpens (anti-diffusion: bound it with .tube or the clamp).
 *   <chain>.logistic(r, steps, luma)                             color
 *   <chain>.logisticBy(cv, r0, r1, steps, luma)                  combine
 *       One step of x' = r·x·(1 − x) per channel; logisticBy takes r = mix(r0, r1, cv.r) per
 *       pixel. In a loop (one step a frame) it runs the period-doubling route to chaos:
 *       r 3 → 3.449 (period 2) → 3.544 (4) → 3.57 (chaos) → 4.
 *       On a picture it is a solarizer: steps (default 1, ≤ 8, fractions blend) runs the map that many
 *       times, each doubling the tone folds; luma 1 folds the brightness only, so colours stay.
 *   <chain>.circleMap(K, omega, steps, luma, wave)               color
 *   <chain>.circleMapBy(cv, K0, K1, w0, w1, steps, luma, wave)   combine
 *       One step of θ' = θ + Ω − (K/2π)·sin 2πθ (mod 1) per channel. By: Ω = mix(w0, w1, cv.r),
 *       K = mix(K0, K1, cv.g), so gradient(0) as cv lays out the (Ω, K) plane (Arnold tongues).
 *       steps and luma as for logistic. wave 1 turns the hard edge where θ wraps into a smooth crest
 *       (½ − ½cos 2πθ): liquid bands on a picture. In a loop keep wave 0, which returns θ itself.
 *   columnHist(tex, K, sigma, gain, mode, grat)                   src
 *       A histogram of each column's values (K rows sampled, luma), drawn up the column with
 *       value 1 at the top. Run a map with its parameter across x and this draws the
 *       bifurcation diagram: 1 line = fixed point, 2, 4, 8… = cycles, a band = chaos.
 *       On video it is a waveform monitor: mode 0 luma · 1 r, g, b overlaid · 2 r, g, b side by side
 *       (parade) · 3 luma painted in the picture's colours. grat 0…1 draws the 0, 25 … 100 % lines.
 *   A lattice of maps: rows must start at different values or they stay in step, so seed it
 *   with a vertical ramp in 0.1…0.9 (0 and 1 are dead ends of the logistic map). kick(every,
 *   hold) is 1 for the first `hold` s (default 0.1): blend the seed in while it is 1.
 *       const k = hydraToaster.kick()
 *       src(o0).logisticBy(gradient(0).r(), 2.8, 4).blend(gradient(0).g().color(.8,.8,.8).add(solid(.1,.1,.1)), k).out(o0)
 *       columnHist(o0, 64, 0.004).out(o1)
 *   Coupled map lattice: src(o0).diffuse(o0, ε/4).logistic(r) couples (averages each pixel with
 *   its neighbours) and then maps. That is conjugate to Kaneko's x' = (1 − ε)f(x) + (ε/4)Σf(nbrs):
 *   with y = f(x) one form's orbit is the other's, half a step later. One output, one chain.
 *   Watching a lattice:
 *     • Uncoupled chaos is per-pixel noise (neighbours share nothing). Couple a lattice you show
 *       (D ≈ 0.1); keep r ≲ 3.6 for structures (contours, eddies) rather than turbulence; show a
 *       chaotic uncoupled lattice only through columnHist.
 *     • Pace it: one step per 60 Hz frame is too fast to see (a 2-cycle flashes at 30 Hz).
 *       hydraToaster.step(rate, warm) is 1 on one frame per 1/rate s (and every frame for the
 *       first `warm` s); gate the update with blend, which holds the old frame while it is 0.
 *     • Map twice per step (f∘f, or steps 2): 2-cycles hold still instead of flipping every step.
 *       const k = hydraToaster.kick(), s = hydraToaster.step(8, 3)
 *       src(o0).blend(src(o0).diffuse(o0, 0.12).logistic(3.55).logistic(3.55), s).blend(seed, k).out(o0)
 *   Reads of one output from another are not reliably aligned with a gated step (an update can be
 *   seen one step late), so keep per-pixel bookkeeping in one output's channels: e.g. red = θ,
 *   blue = a running average via .persist(o0, 0, 0, k) (see examples/circle-map.js, rotation number).
 *   8 bits make every orbit eventually periodic, and a near-rotation (circleMap, K < 1) merges
 *   rows onto one orbit: .grain(0.002) prevents both.
 *
 * ─── Probes and colour coupling (Crutchfield §3–5: reading the loop) ────────
 *   <chain>.unwrap(cx, cy, r0, r1, turns)                         coord
 *       Polar → rectangular about (cx, cy): output x is the angle 2π·turns·x (x = 0 at 3 o'clock,
 *       clockwise as displayed), output y the radius, r0 at the top to r1 at the bottom (height
 *       units). Aspect-correct like .spin: a ring stays a circle on any canvas. Defaults 0.5, 0.5,
 *       0, 0.5, 1. Rotation about (cx, cy) becomes sideways motion; a q-fold pattern shows as q
 *       periods across the width; r0 = r1 is a single ring in every row. src() wraps beyond the
 *       screen: unwrap monitor(o0) for a black surround.
 *   <chain>.wrap(cx, cy, r0, r1, turns)                           coord
 *       The exact inverse (same arguments): rows → rings r0 … r1, x → angle. On any source it is
 *       a polar-coordinates effect: osc() → spokes, osc().rotate(π/2) → rings. As a pair, coord
 *       functions placed between them act in polar space (the last coord function in a chain
 *       acts first, so read it right to left): src(o0).unwrap(A).scrollX(s).wrap(A) turns o0 by
 *       2π·s about the centre, .modulateScrollY(…) between them pushes rings in and out. (Hydra's
 *       scroll functions fract() both coordinates, so outside r0 … r1 the rings repeat.)
 *   Pseudo-time probe (a radial line through a rotating loop, strip-charted):
 *       src(o0).unwrap(0.5, 0.5, 0.05, 0.45).out(o1)           // columns are radial lines
 *       columnHist(o1, 64, 0.004).strip(o2, 1).out(o2)
 *       o2 is the distribution of values along one radius, one column a frame: sweep a loop
 *       parameter with () => and it is the loop's own bifurcation diagram over time.
 *   <chain>.crosstalk(rg, rb, gr, gb, br, bg)                     color
 *       The off-diagonal colour coupling of eq. (5): r' = r + rg·g + rb·b, g' = g + gr·r + gb·b,
 *       b' = b + br·r + bg·g (rg: g's share added to r). Defaults 0 = identity. In a colour
 *       loop it couples the channels; without it each channel is its own independent loop.
 *       Positive couplings (0.02–0.1: misconvergence, filter overlap) add light and pull every
 *       colour toward white: lower the loop's .color() gain to match. The antisymmetric set
 *       crosstalk(c, −c, −c, c, c, −c) leaves grey alone and turns the hue by atan(√3·c) a pass
 *       (c = 0.1: ≈ 10°), so each pass of a loop shifts the colour: rainbow trails, hue waves.
 *
 * ─── Digital slit-scan / time displacement ──────────────────────────────────
 *   timeHistory.record(o0, { frames: 64, scale: 0.5 })      (defaults)
 *       Keeps the last N frames of an output in a texture atlas (RGBA8).
 *       Memory ≈ frames · W · H · scale² · 4 bytes. Returns the atlas size in MB.
 *       If the atlas would exceed MAX_TEXTURE_SIZE, scale is lowered to fit (with a warning).
 *   <any chain>.timeMap(depth)                                    chain method
 *       Uses the chain's RED channel as a time map (0 = now, 1 = `depth` frames ago)
 *       and samples the recorded history with temporal interpolation.
 *       Reads at the screen position; transforms upstream shape the map, not the lookup.
 *   <any chain>.chrono(K, every, decay, dx, dy, mode)              chain method
 *       Chronophotography from the recorded history: K (≤ 32) exposures `every` frames apart,
 *       weight decay^k, shifted (dx, dy) per exposure (Marey's moving plate). The chain's RED
 *       channel scales `every` per pixel: solid(1) = uniform strobe, gradient()/osc() = a strobe
 *       map. mode 0 plate (now + whatever was brighter before: no background fog), 1 mean
 *       (long exposure), 2 lighten (max). Output is a normal colour: chain anything after it.
 *       Like .timeMap it reads at the screen position (Hydra colour functions get no coordinate),
 *       so coordinate transforms shape the strobe map; to move the result, .out() it and src() it.
 *   timeHistory.stop()                                            stop recording
 *   <source>.strip(prev, px, angle, pos, width)                    color
 *       Strip camera / scanning slit: prev moves px pixels per frame along angle (turns:
 *       0 = left, .25 = up, .5 = right, .75 = down, anything between), then a band of this
 *       chain's colour is written across the frame at pos (1 = the leading edge the shift
 *       uncovers, 0 = the trailing edge), width pixels wide (0 = px, so no gaps). The band takes
 *       the chain's colour AT the band, so an upstream scroll picks what is recorded:
 *         src(s0).scrollX(-0.5).strip(o1, 1).out(o1)          photo-finish of the centre column
 *         src(s0).strip(o1, 0, 0, () => time / 4 % 1, 2).out(o1)   scanner: slit sweeps, nothing moves
 *         src(s0).strip(o1, 1, 0, () => time / 4 % 1, 2)       time-smeared scanner
 *       Circular photo-finish (newest ring at the centre, older rings move outward): record in
 *       polar space, where angle .75 moves rows toward r1, then wrap it back for display:
 *         src(s0).unwrap(A).strip(o1, 1, 0.75).out(o1);  src(o1).wrap(A).out(o2)
 *       Integer px on an axis is lossless; other angles resample and soften.
 *
 * ═══ Part 3: Modular operators ═════════════════════════════════════════════════
 *
 * ─── Waveshaping ────────────────────────────────────────────────────────────
 *   <chain>.fold(freq, phase, spread)                            color
 *       The analog frequency doubler (wavefolder / mirror stages of video-synth modules), as
 *       T(freq·x + phase) with T(x) = 1 − |1 − 2·fract(x)|: the classic doubler extended
 *       periodically. n chained doublers equal freq = 2^(n−1), so freq is a continuous
 *       multiplier: 0.5 = passthrough, 1 = one doubler, 16 = five cascaded doublers.
 *       Ramps become bars, radial gradients become concentric rings, a camera becomes a
 *       topographic multi-solarize. Increasing phase scrolls every ring seamlessly.
 *       spread 0 folds each channel; spread 1 folds luma into R, G, B at freq, freq/2,
 *       freq/4 (/1 /2 /4 outputs). Alpha passes through.
 *   <chain>.foldBy(cv, depth, freq, fm, spread)                  combine
 *       Same, with a per-pixel control voltage from the cv chain's luma (centred on 0.5):
 *       phase += depth·(cv − 0.5); freq ·= 1 + fm·(2cv − 1).
 *       e.g. gradient().foldBy(osc(10, 0.1), 0.5, 6)
 *
 * ─── Oscillators ────────────────────────────────────────────────────────────
 *   scanOsc(freq, lines, lock, shape, fps)                       src
 *       A beam-time VCO (as on video-synth oscillator modules). The picture is read
 *       as a raster of `lines` scan lines (0 = one per pixel row); freq is in cycles per
 *       scan line, and the phase runs on through the raster like the beam does.
 *         lock 0 free:     phase freq·(L + x + N·frame). The pattern crawls fract(freq·N)
 *                          cycles per frame (N = lines). The crawl is computed exactly in
 *                          JS, so it doesn't drift however long the patch runs.
 *         lock 1 H-locked: phase freq·x. Resets every line, giving still vertical bars.
 *         lock 2 V-locked: phase freq·(L + x). Resets every frame; bars slope by
 *                          fract(freq) per line, so freq = m/lines gives m near-horizontal bars.
 *       Coarse `lines` (e.g. 24) shows the raster: sloped bars become steps.
 *       shape: 0 sine, 1 triangle, 2 saw, 3 square. Output is grey, alpha 1.
 *       A source like osc: per-pixel FM is .modulateScrollX(chain, amt) (linear FM, as on an analog video oscillator),
 *       and an oscillator module's pedestal/multiply/gain is .brightness()/.contrast()/.thresh().
 *
 *   resetOsc(tex, freq, th, taps, shape, gate)                   src (reads an output)
 *       An oscillator hard-synced by a picture (an oscillator's reset input). Along
 *       each scan line, every rising crossing of tex's luma through th restarts the wave,
 *       so the waveform starts fresh at every left edge of every shape. freq is in cycles
 *       per frame width. With no edge to the left, the line start is the reset (H-locked).
 *       gate 1 holds the output at 0 while the sync image is above th (an oscillator's gate mode).
 *       The search looks up to `taps` steps left (≤ 64, spanning the line so far), then
 *       bisects the bracketing step 6 times, so a hard edge is found to 1/64 of a step:
 *       ≤ taps + 6 reads. shape: 0 sine · 1 triangle · 2 saw · 3 square, all 0 at reset.
 *       tex is a rendered output or source: shape(4).out(o1); resetOsc(o1, 30).out(o0).
 *       The result chains like osc: .fold(), .key(), .modulateScrollX(), .color().
 *       Along a nearly horizontal anti-aliased edge the sync luma hovers at th, so resets
 *       can flicker into a dotted line on that row, as with an analog comparator. A harder
 *       sync image (shape smoothing ≈ 0, or .thresh()) reduces it.
 *
 * ─── Filters ─────────────────────────────────────────────────────────────────
 *   scanFilter(tex, width, depth, edge, dry, taps, vertical)     src (reads an output)
 *       The Contour / Curtain filter: a causal low-pass along the scan line. Each pixel
 *       sees an exponentially weighted past of its own line (time constant `width`, as
 *       a fraction of the frame width), sampled with `taps` taps (≤ 32) over 3·width.
 *       Off the left edge is blanking (black). HP = x − LP, and edge picks what is added:
 *         0 HP, raw and bipolar · 1 |HP| (both edges) · 2 rising only · 3 falling only
 *       out = dry·x + depth·edge-signal. dry 1 + depth > 0 sharpens / adds edge glow;
 *       edge 0 + depth −1 is the low-pass itself: the analog "smear to the right";
 *       dry 0 gives the edge signal alone (edge 0 is bipolar inside a chain: add
 *       .brightness(0.5) to see it). vertical 1 filters downward instead, which analog
 *       hardware couldn't do without a frame buffer.
 *       tex is a rendered output or source; follow with .fold(), .key(), .colorize().
 *       Sabattier + Mackie lines: src(s0).fold(1.5).out(o1); scanFilter(o1, .005, 2, 1, 1).out()
 *
 * ─── Keys and logic ──────────────────────────────────────────────────────────
 *   <chain>.key(th, gain, outline)                               color
 *       The linear key: k = clamp(½ + gain·(luma − th)). gain 1 is fully soft,
 *       64 nearly hard; a negative gain inverts the key (alpha too). outline 1 rectifies
 *       it into a contour line of width ≈ 2/|gain| around luma = th + ½/gain. Output vec4(k, k, k, k), so it works directly as
 *       a .mask() input (luma) or through .layer() (alpha). The fill is left to Hydra:
 *       fg.mask(<chain>.key(…))  ·  bg.layer(fg.mask(<chain>.key(…))).
 *   <chain>.keyBy(cv, th, gain, depth, outline)                  combine
 *       Same, with the threshold displaced per pixel by the cv chain's luma:
 *       th + depth·(cv − 0.5). The threshold is displaced by another video
 *       signal.
 *   <chain>.hv(mode, curve, pair)                                color
 *       Analog logic on the chain's own r (H) and g (V) channels, centred and folded
 *       so 0 = centre, 1 = edge: h = |2r−1|^curve, v = |2g−1|^curve. pair picks other
 *       inputs: 0 r, g (default) · 1 g, b · 2 r, b.
 *         mode 0 avg (h+v)/2 (diamond; circle with curve 2) · 1 min, AND (cross)
 *              2 max, OR (square) · 3 |h−v|, XOR (X shape)
 *       gradient() carries x in r and y in g, so gradient().hv(…) is a shape signal;
 *       follow it with .key() to cut, or .fold() for concentric copies.
 *   <chain>.logic(other, mode)                                   combine
 *       The same operators between two chains, per channel: 0 avg · 1 min AND ·
 *       2 max OR · 3 |a−b| XOR · 4 diff (a−b)/2+½ · 5 mix (see below). Alpha = max.
 *
 * ─── Ramps and motion ───────────────────────────────────────────────────────
 *   ramps(mirror, curve, angle, edge, x, y)                      src
 *       A video synth's ramp generator + angle rotation: r = H, g = V (0 at the left / top),
 *       b = H and V blended at a nominal angle in degrees (0 = H, 90 = V, 180 = 1 − H,
 *       270 = 1 − V, continuous in between: Angles' fixed ratios, filled in).
 *         mirror 1 folds H into a triangle (peak 1 at the centre), mirror 2 folds both
 *         curve   exponent on both ramps (<1 log-like, brightens; >1 exp-like, darkens)
 *         edge    what a ramp does past the frame, as a scroll generator: 0 wrap (sawtooth) ·
 *                 1 mirror (a canvas twice the size) · 2 blank (black)
 *         x, y    phase offsets of the H and V ramps (the scroll position): patch
 *                 hydraToaster.scrolls(…).x / .y here. Use these rather than .scroll(): Hydra's
 *                 scroll*() and repeat*() wrap coordinates with fract() themselves, so the
 *                 mirror and blank edges would never be reached. .scale() and .rotate()
 *                 don't wrap, so the edge modes apply after them.
 *       A drop-in for gradient() in front of .hv(), .polar(), .remap(), .fold(); .b() takes the
 *       angled ramp alone. One difference: the edge mode applies to any coordinate past 0…1,
 *       so for the aspect stretch .scale(1, () => height / width, 1) use gradient(), which
 *       passes it through, or ramps' edge wraps it into blocks.
 *   hydraToaster.scrolls(mode, speed, depth) → { x, y }               JS helper
 *       A scroll generator's motion paths as per-frame functions, for any float argument:
 *       ramps(0, 1, 45, 1, m.x, m.y), .fold(8, m.x), .rotate(m.x). speed in cycles per second
 *       (a number or () => …), depth = amplitude (default 0.5). x and y are centred on 0.
 *         'H' 'V' 'HV'  linear drift (sawtooth from −depth to +depth)
 *         'O'   orbit: cosine / sine, x scaled by height/width so it's round on screen
 *         'PP'  bounce: triangle in x, sine in y (the "DVD logo")
 *         'C'   a square path with slow-out / slow-in at each corner (slewed trapezoid)
 *         'J'   polar: an orbit whose radius breathes (a rosette)
 *         'R'   random, smoothly interpolated · 'RH' random, held (sample and hold)
 *
 * ─── Coordinates as signals ─────────────────────────────────────────────────
 *   <chain>.remap(coords, amount)                                combineCoord
 *       Reads the chain at the *absolute* position given by the coords chain's (r, g):
 *       st' = mix(st, coords.rg, amount). The modular patch from processed ramps into a shape
 *       generator's H/V inputs. gradient() carries (x, y), so remap(gradient()) is the
 *       identity, and any colour function applied to it becomes a coordinate warp:
 *       src(s0).remap(gradient().fold(1)) mirrors into 2×2 tiles, .remap(gradient().polar())
 *       unwraps into polar coordinates. Built-in modulate() adds an offset instead;
 *       remap equals .modulate(coords.sub(gradient()), amount).
 *   <chain>.polar(dir, cx, cy)                                   color
 *       Converts a ramp pair carried in (r, g) between cartesian and polar (a coordinate mapper; scrolls mode J):
 *         dir 0: (x, y) → (radius, angle): r = 2·|p − c| (1 at mid-edge), g = angle/2π + ½
 *         dir 1: (radius, angle) → (x, y), the inverse
 *       b and alpha pass through. As on analog video hardware, a non-square frame makes circles
 *       ellipses; for true circles, scale x first: gradient().scale(1, () => height / width, 1).
 *       Angle runs clockwise on screen (Hydra's y points down) and wraps at 9 o'clock.
 *
 * ─── Colour ──────────────────────────────────────────────────────────────────
 *   <chain>.ribbons(lo, hi, rot, soft)                           color
 *       The Ribbons 3-bit digitizer with the Octal sequencer's rotation. Luma between lo and
 *       hi is cut into 8 bands; the band index, rotated by rot (mod 8), is written out as
 *       bits: R = fours, G = twos, B = ones, the "instant colour bar effect". Alpha is the
 *       window key (1 inside lo…hi). soft 0 gives hard bands; up to 1 blends each band
 *       into the next. A .fold() before it multiplies the bands.
 *   <chain>.toYIQ()  /  <chain>.fromYIQ()                        color
 *       NTSC YIQ, as in a video colour processor: (Y, I + ½, Q + ½) in r, g, b, unipolar so it survives an
 *       8-bit buffer. Process luma and chroma separately in between: .r() is luma alone;
 *       .toYIQ().fold(3).fromYIQ() folds all three. fromYIQ is the exact inverse.
 *   <chain>.iq(turn, sat, di, dq)                                color
 *       Rotates chroma by `turn` (in turns), scales it by sat, and offsets it by (di, dq),
 *       keeping luma Y exact. Unlike hue() (HSV), a hue cycle doesn't change brightness.
 *   <chain>.chromaKey(i0, q0, size, fringe)                      color
 *       A polar chroma keyer: a soft square window around (i0, q0) in the IQ plane; selected colours
 *       get alpha 0, so bg.layer(fg.chromaKey()) is a green screen. Defaults target pure
 *       green (−0.274, −0.523); size is the window's half-width and fringe its soft edge.
 *       rgb passes through, and alpha is multiplied. I and Q scale with brightness, so aim the
 *       key at the real screen colour: .chromaKey(...hydraToaster.iqOf(0.1, 0.75, 0.15), 0.1, 0.05).
 *   hydraToaster.iqOf(r, g, b) → [i, q]                              JS helper
 *       The chroma of an RGB colour (0–1), for chromaKey's (i0, q0) or iq's (di, dq).
 *
 * ─── More colour, compositing, bits, scrambling, line feedback ───────────────
 *   <chain>.lumaHue(hue, spread, sat, colorize)                  color
 *       A luma-to-hue colorizer: chroma turns by hue + spread·(luma − ½) turns, so each
 *       brightness level gets its own hue; luma (YIQ) is kept exactly. spread 1 = one turn
 *       from black to white. colorize 1 replaces the chroma first with a fixed one of size
 *       Y·(1 − Y), so a grey picture becomes a luma rainbow while black and white stay put.
 *       Extends .iq (a uniform turn): spread 0 is .iq(hue, sat).
 *   <chain>.compose(B, mode, key)                                combine
 *       The Porter-Duff compositor. A = this chain, B = the argument. key 1 (default) keys
 *       each side by its own luma, as a video keyer does; key 0 uses alpha (after .key(),
 *       .chromaKey(), .ribbons()). Modes: 0 clear · 1 A · 2 B · 3 A over B · 4 B over A
 *       · 5 A in B · 6 B in A · 7 A out B · 8 B out A · 9 A atop B · 10 B atop A · 11 xor.
 *       Inputs are straight colour; the output is premultiplied (the composite over black),
 *       alpha = coverage. Hard alpha keys recompose cleanly (feedback, nesting); luma keys
 *       re-key by brightness each time, so a luma-keyed loop darkens fast.
 *       Hydra's layer() ≈ mode 3 and mask() ≈ mode 5; the other modes were missing.
 *   <chain>.bits(order, op, mask)                                color
 *       A 3-bit digitizer per channel (8 levels) with the bits reordered: order 0–5 picks one
 *       of the six orders of (b2 b1 b0): 0 as is · 1 b2 b0 b1 · 2 b1 b2 b0 · 3 b1 b0 b2
 *       · 4 b0 b2 b1 · 5 reversed. Then op 0 none · 1 AND · 2 OR · 3 XOR with the 3-bit mask,
 *       and back to 0–1 (level/7). A ramp becomes reshuffled stairs; XOR 7 inverts.
 *       Alpha passes. Unlike .ribbons (bits → R, G, B) this keeps each channel's staircase.
 *   <chain>.alu(B, op)                                           combine
 *       A 3-bit ALU per channel between two chains: 0 ADD · 1 SUB (mod 8) · 2 AND · 3 OR
 *       · 4 XOR · 5 NAND · 6 NOR · 7 XNOR. Two oscs at right angles XORed = a plaid.
 *   <chain>.wrapShift(shift, logic)                              color
 *       A comparator with a ramp shifter. logic 0: fract(x − shift) per channel, the one
 *       wrap-around value operator (on a ramp it scrolls the ramp but keeps its gradient;
 *       elsewhere it is a wrapping waveshaper). logic 2: the raw comparators step(shift, x).
 *       logic 1: comparators combined across channels: R = AND, G = OR, B = XOR.
 *   <chain>.wrapShiftBy(cv, shift, depth, logic)                 combine
 *       Same, with the threshold displaced per pixel: shift + depth·(luma(cv) − ½).
 *   <chain>.lineScramble(mode, depth, decode, seed, lines)       coord
 *       Pay-TV line scrambling: each of `lines` scan lines gets a hashed offset h.
 *         mode 0 cut-and-rotate x' = fract(x + depth·h − decode) · 1 sawtooth shear (h = line/lines)
 *         mode 2 line delay: x' = x − (k·depth − decode), k ∈ {0, 1, 2} (lines move right)
 *       Lines whose offset equals decode snap back. seed picks the pattern; an integer that
 *       changes per frame is a rolling key: () => Math.floor(time * 25). As for any coord
 *       function, .rotate() after it in the chain turns the scan lines themselves.
 *   <chain>.lineScrambleColor(mode, hue, invert, seed, lines)    color
 *       The colour half, hashing the same lines: chroma turns by hue × the line's offset (k
 *       for mode 2: a mistuned delay's hue error), and invert n > 0 inverts alternate bands
 *       of 2^(n−1) lines. Pair it with lineScramble using the same mode, seed and lines.
 *   <chain>.waveshape(mode, gain)                                color
 *       Waveshapers for 0–1 signals, per channel: 0 sine (S-curve) · 1 antisine 2t − sine
 *       · 2 exponential t² · 3 logarithmic 2t − t² · 4 trapezoid (slope gain, flat tops)
 *       · 5 antitrapezoid 2t − trapezoid (folds once gain > 2) · 6 asymmetric fold
 *       · 7 curve t^gain. Best after .fold() or a mirrored ramp.
 *   howlround(tex, zoom, decay, inject, drift, shift, taps, lines)    src (reads an output)
 *       Line-to-line feedback inside one frame: each scan line adds a magnified (zoom),
 *       decayed, hue-turned (drift turns per line) and shifted copy of the line above, so
 *       images fan out down the screen. Computed as the sum over the last taps lines (≤ 64)
 *       at a pitch of 1/lines. Above the frame is black. Read its own output (howlround(o0)
 *       → o0) for frame and line feedback together. inject·(1 − decay^taps)/(1 − decay)
 *       is the total gain: keep it near 1–2.
 *   scanEnhance(tex, enhance, ring, bias, smear, blowout, width, taps)    src (reads an output)
 *       An overdriven video enhancer along the scan line. LP = causal low-pass as in
 *       scanFilter (width, taps); peaking x + ring·(x − LP); smear mixes toward LP; drive
 *       ×2^(6·enhance) around grey, with bias; a tanh soft clip that fades in with drive
 *       (enhance 0 is linear); highlights above 1 − blowout trail off to the right.
 *       In a feedback loop keep (1 + ring)·(1 − new-input share) < 1.
 *   <chain>.procBy(cv, contrast, bright, hue, sat)               combine
 *       A proc amp with per-pixel control voltages: m = luma(cv) − ½, and each argument is a
 *       depth: gain 1 + 2·contrast·m, offset bright·m, chroma turn hue·m turns, saturation
 *       1 + 2·sat·m. Luma-exact (YIQ). A picture into its own contrast = solarization.
 *   meshWarp(tex, disp, amount, res)                             src (reads two outputs)
 *       A vertex-mesh warp: disp's (r, g) − ½ is read only at the vertices of a res × res mesh
 *       and interpolated between them, so the warp is piecewise linear with visible facets.
 *       Reads of tex wrap like src(). src(tex).modulate(disp.pixelate(res, res), amount)
 *       is the stepped, stock-Hydra version.
 *   hydraToaster.accum(rate, wrap) → () => v                        JS helper
 *       An integrator for any float argument: v += rate·dt once per frame (however many
 *       arguments call it), wrapped to [0, wrap) (wrap 0 = unbounded). rate is a number or
 *       () => …, per second. () => time * speed() jumps when speed changes; this doesn't.
 *   .logic modes 4 and 5: 4 = biased difference (a − b)/2 + ½ · 5 = fixed mixes:
 *       R (avg + diff + min)/3, G (avg + min + xor)/3, B (avg + diff + xor)/3.
 *
 * ─── Per-pixel twins, chroma-plane shapes, dither, delays, fold cascades ─────
 *   <chain>.lumaHueBy(cv, depth, spread, sat)                    combine
 *       lumaHue with the hue set per pixel by the cv chain's luma: chroma turns by
 *       depth·(luma(cv) − ½) + spread·(Y − ½) turns (a hue angle taken from any signal).
 *       spread 0 is a pure CV-driven hue turn; luma is kept exactly. A grey picture has no
 *       chroma to turn: colorize it first with .lumaHue(0, 0, 1, 1).
 *   <chain>.chromaKeyBy(cv, depth, size, fringe)                 combine
 *       chromaKey with the key colour set per pixel: (i0, q0) = depth·(cv.rg − ½), so a wipe
 *       or a shape sweeps the keyed colour across the frame. depth 1 reads cv.rg the way
 *       .toYIQ() writes I + ½, Q + ½: a fixed colour is solid(i0 + .5, q0 + .5)
 *       (hydraToaster.iqOf). Saturated greens and magentas (|q| > ½) need depth > 1. Same IQ
 *       plane and soft square window as chromaKey; the hardware window's shape (square,
 *       diamond, round) and colourspace are an open question in the research notes.
 *   .hv(mode, curve, pair) pair 1: after .toYIQ(), g and b carry (I + ½, Q + ½), so
 *       .toYIQ().hv(mode, curve, 1) evaluates the shape on the chroma plane: a chroma key
 *       of any of hv's shapes (0 = neutral grey, 1 = the most saturated colours).
 *   <chain>.dither(levels, size, mode)                           color
 *       Ordered (Bayer) dither: each channel is quantised to `levels` levels (2 = one bit,
 *       8 colours), with the rounding threshold taken from a Bayer matrix tiled in screen
 *       pixels (gl_FragCoord), so flat areas become fixed crosshatch patterns rather than
 *       bands. size = the matrix cell in pixels (1 = finest; match a .pixelate() before it).
 *       mode 0 4×4 matrix (17 tones per step) · 1 8×8 (65 tones) · 2 2×2 (5, coarse
 *       crosshatch). Alpha passes through. Inside a feedback loop a fixed threshold can't
 *       decay a pixel below its level, so the loop freezes: dither after the loop instead.
 *   phaser(tex, yPhase, iPhase, qPhase, yDisp, iDisp, qDisp, flip)   src (reads an output)
 *       A per-channel horizontal delay line in YIQ: Y, I and Q each pass through their own
 *       delay, phase + disp·value, where value is that channel's own value at the pixel
 *       (Y, I + ½, Q + ½: unipolar, as a 10-bit video channel). Phases and disps are in frame
 *       widths; every delay moves its channel to the right. flip is a 3-bit mask that inverts a
 *       channel before its delay line (4 = Y → 1 − Y, 2 = I → −I, 1 = Q → −Q); the delay
 *       is still computed from the uninverted value. Reads wrap like src(). 4 reads.
 *       Fade towards black or white: .blend(solid(0, 0, 0), a) / .blend(solid(1, 1, 1), a)
 *       (chroma fades to neutral either way). Example: phaser(o1, 0, 0.03, 0.03, 0, 0.08, 0.08).
 *   <chain>.foldChain(freq, phase, route, stages)                color
 *       A cascade of `stages` (1–6) doublers T(x) = 1 − |1 − 2·fract(x)| after an input gain
 *       freq, with phase added or subtracted before each stage. route picks the routing, one
 *       base-3 digit per stage, stage 1 the lowest: 0 off · 1 +phase · 2 −phase, so 0…3^stages − 1
 *       (243 routings for 5 stages). route 1 (phase into stage 1 only) equals
 *       .fold(freq·2^(stages−1), phase·2^(stages−1)); every other routing is one fold can't
 *       express: rings that scroll at different rates, or split and rejoin. e.g. route 3 =
 *       stage 2 only, 121 = +phase everywhere, 2 + 3 = 5 = −stage 1 +stage 2. Per channel;
 *       alpha passes. 5 stages is the classic doubler bank; the 6-stage variant rests on a
 *       manual that isn't published yet, so treat stage 6 as a guess.
 *   <chain>.foldMix(B, stages, mode, centre)                     combine
 *       A rectifier → mixer cascade: `stages` (1–6) full-wave rectifiers with the B chain mixed
 *       in after each one but the last: x = R(A); repeat x = R(M(x, B)). mode 0 avg (x + B)/2
 *       · 1 add x + B · 2 sub x − B. Every fold boundary moves with the B picture, where
 *       foldChain's phase moves them all at once. R(x) = |1 − 2·fract(x − centre + ½)| is 0 at
 *       centre and 1 half a unit away, periodic, so add/sub sums fold back into 0–1. The
 *       hardware's rectifier centre (0.5 or 0) and its over-range behaviour are unknown:
 *       centre 0.5 (default) folds like .fold, centre 0 is a plain |x| near zero.
 *
 * Everything except timeHistory / .timeMap / .chrono is plain setFunction GLSL and works in any Hydra
 * embed. Those need the regl instance (window.hydraSynth.regl in the editor, or o0.regl).
 *
 * Load in the editor (served by jsDelivr from a tagged GitHub release):
 *   await loadScript('https://cdn.jsdelivr.net/gh/echophon/hydra-toaster@v0.6.0/hydra-toaster.js')
 * loadScript resolves even when the URL fails to load, so check that
 * `hydraToaster.version` exists afterwards.
 */
;(() => {
  const NAME = 'hydra-toaster'
  const VERSION = '0.6.0'
  const fail = (msg) => { throw new Error(`${NAME}: ${msg}`) }

  // ─── environment ──────────────────────────────────────────────────────────
  const G = window
  if (typeof G.setFunction !== 'function' || typeof G.osc !== 'function') {
    fail('Hydra globals not found (setFunction/osc). Load this inside the Hydra editor or a makeGlobal embed.')
  }
  const H = G.hydraSynth || G._hydra || null
  const out0 = (H && H.o && H.o[0]) || G.o0            // default textures for sampler inputs
  const out1 = (H && H.o && H.o[1]) || G.o1
  const regl = (H && H.regl) || (out0 && out0.regl) || null
  const proto = Object.getPrototypeOf(G.osc())
  // Re-loading: undo the previous instance's output hook first (hydra-scan's too, if it was loaded).
  if (G.hydraScanimate && typeof G.hydraScanimate.timeHistory?.stop === 'function') {
    try { G.hydraScanimate.timeHistory.stop() } catch (e) { /* ignore */ }
  }

  // ─── hydra_grid metadata ──────────────────────────────────────────────────
  // hydra_grid (Hydra on a monome grid) reads an optional `grid` key: on an input,
  // { min, max, curve } for its fader; on a function, { order } for the parameters it shows
  // first. Hydra ignores the key, so nothing changes anywhere else. GRID holds the ranges by
  // function, [min, max] or [min, max, 'log'] per input; FIRST the order, for functions with
  // more than four numbers. The setFunction below adds both to every definition in this file.
  const PI = Math.PI
  const PERSP_RANGES = { rx: [-PI, PI], ry: [-PI, PI], rz: [-PI, PI], dist: [0.5, 10, 'log'], x: [-1, 1], y: [-1, 1], s: [0.1, 4, 'log'] }
  const CUBE_RANGES = { face: [0, 5], ...PERSP_RANGES, depth: [0.1, 2] }
  const LIGHT = { spot: [0.001, 0.02, 'log'], glow: [0, 2], gain: [-1, 4], expo: [0, 0.02], strobe: [1, 16], cx: [0, 1], cy: [0, 1] }
  const WHITNEY = { n: [8, 1024, 'log'], ratio: [0, 1], radius: [0, 0.5], td: [0, 4], ...LIGHT }
  const ARABESQUE = { n: [8, 1024, 'log'], ratio: [0, 1], radius: [0, 0.5], span: [1, 8], mx: [-1, 1], my: [-1, 1], ...LIGHT }
  const BY = { depth: [-0.02, 0.02] }
  const SLIT = { near: [0.001, 0.1, 'log'], far: [0.5, 20, 'log'], travel: [0, 4], phase: [0, 1], expo: [0, 2], smear: [0, 4], taps: [1, 32] }
  const POLAR = { cx: [0, 1], cy: [0, 1], r0: [0, 1], r1: [0, 1], turns: [-4, 4] }
  const KICK = [-0.2, 0.2]
  const MAPS = { steps: [0, 8], luma: [0, 1] }
  const LINES = [24, 625, 'log']
  const GRID = {
    // Part 1: editors and switchers
    matte: { t: [0, 1], soft: [0.001, 0.3, 'log'], invert: [0, 1], steps: [0, 16] },
    mirror: { x: [0, 1], y: [0, 1], h: [-1, 1], v: [-1, 1] },
    wipe: { t: [0, 1], shape: [0, 17], soft: [0.001, 0.3, 'log'], angle: [-PI, PI], rep: [1, 8], cx: [0, 1], cy: [0, 1], border: [0, 0.1], br: [0, 1], bg: [0, 1], bb: [0, 1] },
    wipePattern: { shape: [0, 17], angle: [-PI, PI], rep: [1, 8], cx: [0, 1], cy: [0, 1] },
    nam: { mode: [0, 1], soft: [0, 0.5] },
    cellOrder: { nx: [1, 32], ny: [1, 24], order: [0, 6], sub: [0, 1], seed: [0, 100] },
    persp: PERSP_RANGES,
    perspMatte: { ...PERSP_RANGES, side: [0, 2] },
    cubeFace: CUBE_RANGES,
    cubeMatte: { ...CUBE_RANGES, face: [-1, 5] },
    slats: { t: [0, 1], n: [1, 32], dir: [0, 1], mode: [0, 3] },
    pageTurn: { t: [0, 1], angle: [-PI, PI], radius: [0.01, 0.5, 'log'], back: [0, 1] },
    mosaic: { nx: [1, 128, 'log'], ny: [1, 96, 'log'], taps: [1, 8] },
    lumaLut: { row: [0, 1], filter: [0, 1], poster: [0, 16], bw: [0, 1], blur: [0, 1], comp: [0, 1] },
    wrapSphere: { radius: [0.05, 1], spin: [-PI, PI], tilt: [-PI / 2, PI / 2], light: [0, 1], cx: [0, 1], cy: [0, 1], rep: [1, 8] },
    wrapSurface: { shape: [0, 9], size: [0.05, 1], amt: [0, 1], rx: [-PI, PI], ry: [-PI, PI], rz: [-PI, PI], phase: [0, 1], rep: [1, 8], light: [0, 1], dist: [0.5, 10, 'log'] },
    composite: { cycles: [20, 400, 'log'], mode: [0, 2], smear: [1, 3], lines: [60, 600, 'log'], crawl: [0, 1], tint: [-PI, PI], sat: [0, 2] },
    recurse: { k: [0, 1], adapt: [0, 32], mode: [0, 1] },
    keyTrail: { clip: [0, 1], soft: [0, 0.3], mode: [0, 1] },
    tileStore: { n: [1, 8], idx: [-1, 63] },
    // Part 2: scan processors
    scanBeam: { lines: [10, 400, 'log'], size: [0, 1.5], amp: [0, 0.5], kx: [0, 8], bx: [0, 0.5], ky: [0, 8], beam: [0.25, 4, 'log'], gain: [0, 4] },
    ruttEtra: { lines: [10, 300, 'log'], depth: [0, 0.5], width: [0.25, 4, 'log'], intensity: [0, 4], bright: [0, 0.5] },
    band: { th: [0, 1], soft: [0, 0.3], r: [0, 1], g: [0, 1], b: [0, 1] },
    stargate: { h: [0.001, 0.2, 'log'], Hs: [0.1, 2], ...SLIT, vertical: [0, 1], fan: [0, 1], even: [0, 1], rays: [0, 200] },
    timeTunnel: { R: [0.001, 0.2, 'log'], ...SLIT, twist: [-2, 2], spin: [-0.5, 0.5], even: [0, 1], rays: [0, 200] },
    pathStreak: { K: [1, 128, 'log'], zoom: [-2, 2], rotate: [-1, 1], panX: [-0.5, 0.5], panY: [-0.5, 0.5], fade: [0, 1], strobe: [0, 16], cx: [0, 1], cy: [0, 1] },
    strip: { px: [0, 8], angle: [0, 1], pos: [0, 1], width: [0, 16] },
    whitney: WHITNEY, whitneyData: WHITNEY, whitneyBy: { ...WHITNEY, ...BY },
    arabesque: ARABESQUE, arabesqueData: ARABESQUE, arabesqueBy: { ...ARABESQUE, ...BY },
    oscillon: {
      fx: [0, 10], fy: [0, 10], phase: [0, 2 * PI], rot: [-PI, PI], size: [0, 1.5], damp: [0, 1], turns: [1, 32, 'log'],
      fx2: [0, 10], fy2: [0, 10], px2: [0, 2 * PI], py2: [0, 2 * PI], py: [0, 2 * PI],
      shape: [0, 3], modf: [0, 10], am: [0, 1], fm: [0, 4], circ: [0, 1], drive: [0, 4], expo: [0, 1], wheel: [0, 1],
      n: [16, 2048, 'log'], beam: [0.5, 8, 'log'], dwell: [0, 1], gain: [0, 4], cx: [0, 1], cy: [0, 1],
    },
    phosphor: { k: [0, 8], r: [0, 1], g: [0, 1], b: [0, 1] },
    halo: { radius: [0.005, 0.1, 'log'], amount: [0, 1], taps: [1, 32] },
    spin: { angle: [-PI, PI], zoom: [0.5, 2, 'log'], cx: [0, 1], cy: [0, 1] },
    monitor: { focus: [0, 0.01], taps: [1, 16], bezel: [0, 0.05] },
    vidicon: { lag: [0, 1], leak: [0, 0.5], sigma: [0.0005, 0.02, 'log'], dither: [0, 1] },
    tube: { gamma: [0.25, 4, 'log'], knee: [0, 1], contrast: [0, 4], bright: [-0.5, 0.5], invert: [0, 1] },
    grain: { amount: [0, 0.1], seed: [0, 100], mono: [0, 1] },
    diffuse: { D: [-0.1, 0.25] },
    logistic: { r: [2.5, 4], ...MAPS },
    logisticBy: { r0: [2.5, 4], r1: [2.5, 4], ...MAPS },
    circleMap: { K: [0, 4], omega: [0, 1], ...MAPS, wave: [0, 1] },
    circleMapBy: { K0: [0, 4], K1: [0, 4], w0: [0, 1], w1: [0, 1], ...MAPS, wave: [0, 1] },
    columnHist: { K: [8, 128, 'log'], sigma: [0.001, 0.02, 'log'], gain: [0, 16], mode: [0, 3], grat: [0, 1] },
    unwrap: POLAR, wrap: POLAR,
    crosstalk: { rg: KICK, rb: KICK, gr: KICK, gb: KICK, br: KICK, bg: KICK },
    // Part 3: modular operators
    fold: { freq: [0.5, 32, 'log'], phase: [0, 1], spread: [0, 1] },
    foldBy: { depth: [-1, 1], freq: [0.5, 32, 'log'], fm: [-1, 1], spread: [0, 1] },
    resetOsc: { freq: [1, 200, 'log'], th: [0, 1], taps: [1, 64], shape: [0, 3], gate: [0, 1] },
    scanFilter: { width: [0.001, 0.2, 'log'], depth: [-2, 4], edge: [0, 3], dry: [0, 1], taps: [1, 32], vertical: [0, 1] },
    key: { th: [0, 1], gain: [1, 64, 'log'], outline: [0, 1] },
    keyBy: { th: [0, 1], gain: [1, 64, 'log'], depth: [-1, 1], outline: [0, 1] },
    hv: { mode: [0, 3], curve: [0.25, 4, 'log'], pair: [0, 2] },
    logic: { mode: [0, 5] },
    ramps: { mirror: [0, 2], curve: [0.25, 4, 'log'], angle: [0, 360], edge: [0, 2], x: [-1, 1], y: [-1, 1] },
    remap: { amount: [0, 1] },
    polar: { dir: [0, 1], cx: [0, 1], cy: [0, 1] },
    ribbons: { lo: [0, 1], hi: [0, 1], rot: [0, 8], soft: [0, 1] },
    iq: { turn: [-0.5, 0.5], sat: [0, 3], di: [-0.5, 0.5], dq: [-0.5, 0.5] },
    chromaKey: { i0: [-0.6, 0.6], q0: [-0.6, 0.6], size: [0, 0.5], fringe: [0, 0.3] },
    lumaHue: { hue: [0, 1], spread: [-2, 2], sat: [0, 3], colorize: [0, 1] },
    compose: { mode: [0, 11], key: [0, 1] },
    bits: { order: [0, 5], op: [0, 3], mask: [0, 7] },
    alu: { op: [0, 7] },
    wrapShift: { shift: [0, 1], logic: [0, 2] },
    wrapShiftBy: { shift: [0, 1], depth: [-1, 1], logic: [0, 2] },
    lineScramble: { mode: [0, 2], depth: [0, 1], decode: [0, 2], seed: [0, 100], lines: LINES },
    lineScrambleColor: { mode: [0, 2], hue: [0, 1], invert: [0, 8], seed: [0, 100], lines: LINES },
    waveshape: { mode: [0, 7], gain: [0.25, 16, 'log'] },
    howlround: { zoom: [0.8, 1.25], decay: [0, 1], inject: [0, 1], drift: [-0.1, 0.1], shift: [-0.05, 0.05], taps: [1, 64], lines: LINES },
    scanEnhance: { enhance: [0, 1], ring: [0, 4], bias: [-0.5, 0.5], smear: [0, 1], blowout: [0, 1], width: [0.001, 0.1, 'log'], taps: [1, 32] },
    procBy: { contrast: [-2, 2], bright: [-1, 1], hue: [-1, 1], sat: [-2, 2] },
    meshWarp: { amount: [0, 1], res: [2, 64, 'log'] },
    lumaHueBy: { depth: [-2, 2], spread: [-2, 2], sat: [0, 3] },
    chromaKeyBy: { depth: [0, 2], size: [0, 0.5], fringe: [0, 0.3] },
    dither: { levels: [2, 16], size: [1, 8], mode: [0, 2] },
    phaser: { yPhase: [0, 0.1], iPhase: [0, 0.1], qPhase: [0, 0.1], yDisp: [0, 0.2], iDisp: [0, 0.2], qDisp: [0, 0.2], flip: [0, 7] },
    foldChain: { freq: [0.5, 8, 'log'], phase: [0, 1], route: [0, 242], stages: [1, 6] },
    foldMix: { stages: [1, 6], mode: [0, 2], centre: [0, 1] },
  }
  const MOVE_FIRST = ['rx', 'ry', 'rz', 's']
  const FIRST = {
    persp: MOVE_FIRST, perspMatte: MOVE_FIRST, cubeFace: MOVE_FIRST, cubeMatte: MOVE_FIRST,
    wrapSurface: ['rx', 'ry', 'phase', 'amt'],
    lumaLut: ['row', 'poster', 'bw', 'blur'],
    composite: ['cycles', 'mode', 'tint', 'sat'],
    stargate: ['phase', 'h', 'travel', 'smear'],
    timeTunnel: ['phase', 'twist', 'spin', 'R'],
    pathStreak: ['zoom', 'rotate', 'panX', 'panY'],
    whitney: ['ratio', 'radius', 'td', 'glow'], whitneyData: ['ratio', 'radius', 'td', 'glow'],
    whitneyBy: ['ratio', 'depth', 'radius', 'td'],
    arabesque: ['ratio', 'radius', 'span', 'glow'], arabesqueData: ['ratio', 'radius', 'span', 'glow'],
    arabesqueBy: ['ratio', 'depth', 'radius', 'span'],
    phaser: ['iPhase', 'qPhase', 'iDisp', 'qDisp'],
  }
  const setFunction = (def) => {
    const g = GRID[def.name] || {}, first = FIRST[def.name]
    const inputs = (def.inputs || []).map((i) => {
      const r = g[i.name]
      return r ? { ...i, grid: { min: r[0], max: r[1], curve: r[2] || 'lin' } } : i
    })
    return G.setFunction({ ...def, inputs, ...(first && { grid: { order: first } }) })
  }
  // NB (hydra-synth 1.4): function-valued *defaults* in setFunction are pasted into the GLSL as text
  // and break compilation, so every default is a plain number (or an output for sampler2D inputs).
  // Only function *arguments* become dynamic uniforms, so wrapper methods pass dynamic values explicitly.
  // Every src()/sampler argument gets its own texture unit, so many-tap effects are GLSL loops over
  // ONE sampler rather than chained src() calls.

  // ─── shared GLSL ──────────────────────────────────────────────────────────
  const LUMA = 'vec3(0.299, 0.587, 0.114)'
  // Two YIQ matrices. The Toaster's own (lut2.a, rounded), for .lumaLut and composite, which reproduce it …
  const TOASTER_YIQ = `const vec3 TY = ${LUMA}, TI = vec3(0.596, -0.275, -0.321), TQ = vec3(0.212, -0.523, 0.311);`
  const FROM_TOASTER_YIQ = (Y, I, Q) =>
    `vec3(${Y} + 0.956 * ${I} + 0.621 * ${Q}, ${Y} - 0.272 * ${I} - 0.647 * ${Q}, ${Y} - 1.106 * ${I} + 1.703 * ${Q})`
  // … and NTSC with its exact inverse, so .toYIQ().fromYIQ() is the identity, for everything else.
  const NTSC_I = 'vec3(0.596, -0.274, -0.322)', NTSC_Q = 'vec3(0.211, -0.523, 0.312)'
  const TO_IQ = `
      vec3 c = _c0.rgb;
      float Y = dot(c, ${LUMA});
      vec2 iq = vec2(dot(c, ${NTSC_I}), dot(c, ${NTSC_Q}));`
  const FROM_IQ = (Y, I, Q) =>
    `vec3(${Y} + 0.956171 * ${I} + 0.621433 * ${Q}, ${Y} - 0.272689 * ${I} - 0.646813 * ${Q}, ${Y} - 1.103744 * ${I} + 1.700623 * ${Q})`
  // Rotation R = Rz·Ry·Rx from rx, ry, rz: its first two columns, U (picture right) and V (picture down)
  const ROT_UV = `
      float c1 = cos(rx), s1 = sin(rx), c2 = cos(ry), s2 = sin(ry), c3 = cos(rz), s3 = sin(rz);
      vec3 U = vec3(c3 * c2, s3 * c2, -s2);
      vec3 V = vec3(c3 * s2 * s1 - s3 * c1, s3 * s2 * s1 + c3 * c1, c2 * s1);`
  // Lighting of a solid with normal n, from the upper left: light 0 flat → 1 shaded
  const SHADE = (n) => `
      vec3 L = normalize(vec3(-0.5, -0.6, -0.65));
      float shade = mix(1.0, 0.2 + 0.9 * max(dot(${n}, L), 0.0), clamp(light, 0.0, 1.0));`
  // An oscillator's waveforms, all 0 at phase ph = 0: shape 0 sine · 1 triangle · 2 saw · 3 square
  const WAVEFORM = `
      float w = shape < 0.5 ? 0.5 - 0.5 * cos(6.2831853 * ph)
              : shape < 1.5 ? 1.0 - abs(1.0 - 2.0 * ph)
              : shape < 2.5 ? ph
              : step(0.5, ph);`
  // Causal low-pass along the beam (an exponential of time constant `width`, over 3·width): sums the
  // earlier samples along dir into acc / ws, x0 being this pixel. each = extra GLSL per sample sm.
  const CAUSAL_LP = (dir, each = '') => `
      float K = clamp(floor(taps), 1.0, 32.0);
      float wd = max(width, 1e-4);
      float d = max(3.0 * wd / K, 1.0 / resolution.x);
      vec4 x0 = texture2D(tex, _st);
      vec3 acc = x0.rgb;
      float ws = 1.0;
      for (int k = 1; k <= 32; k++) {
        if (float(k) > K) break;
        vec2 p = _st + ${dir} * d * float(k);
        vec3 sm = (p.x < 0.0 || p.y < 0.0) ? vec3(0.0) : texture2D(tex, p).rgb;   // blanking is black
        float w = exp(-float(k) * d / wd);
        acc += w * sm;
        ws += w;${each}
      }`
  // Bilinear read of tex at pixel position q (outputs are nearest-sampled), into vec3 out. wrap = GLSL
  // that wraps the texel centres b0, b1. Needs vec2 texel = 1.0 / resolution.
  const BILINEAR = (out, tex, q, wrap = '') => `
        vec2 f = fract(${q}), b0 = (floor(${q}) + 0.5) * texel, b1 = b0 + texel;${wrap}
        vec3 ${out} = mix(mix(texture2D(${tex}, b0).rgb, texture2D(${tex}, vec2(b1.x, b0.y)).rgb, f.x),
                      mix(texture2D(${tex}, vec2(b0.x, b1.y)).rgb, texture2D(${tex}, b1).rgb, f.x), f.y);`

  // ─── shared JS: argument helpers ──────────────────────────────────────────
  const now = () => (typeof G.time === 'number' ? G.time : performance.now() / 1000)
  const fract = (x) => x - Math.floor(x)
  const mod = (n, d) => ((n % d) + d) % d
  // Where a Hydra array ([a, b, c].fast(2).smooth()) is now: steps i → j, k of the way (0…1). The same
  // sums as Hydra's own array arguments, so both change on the same frame.
  const arrayAt = (arr, { time, bpm } = G) => {
    const smooth = arr._smooth || 0
    const x = time * (arr._speed || 1) * (bpm / 60) + (arr._offset || 0) - smooth / 2
    const i = Math.floor(mod(x, arr.length)), t = smooth ? Math.min(mod(x, 1) / smooth, 1) : 0
    return { i, j: (i + 1) % arr.length, k: arr._ease ? arr._ease(t) : t }
  }
  // Hydra calls function arguments once per frame; resolve one (or an array) to a number.
  const val = (v) => {
    if (typeof v === 'function') return v({ time: G.time, bpm: G.bpm })
    if (!Array.isArray(v)) return Number(v)
    const { i, j, k } = arrayAt(v)
    return v[i] + (v[j] - v[i]) * k
  }
  const ease = (u) => u * u * (3 - 2 * u)
  // step(dt) runs once per new frame time, however many arguments call the returned function.
  // dt is capped at maxDt seconds (a tab stall).
  const perFrame = (step, maxDt = Infinity) => {
    let last = null, out = 0
    return () => {
      const t = now()
      if (t !== last) { out = step(last === null ? 0 : Math.min(maxDt, Math.max(0, t - last))); last = t }
      return out
    }
  }

  // ═══ Part 1: editors and switchers ═════════════════════════════════════════

  // ─── matte ────────────────────────────────────────────────────────────────
  setFunction({
    name: 'matte',
    type: 'combine',
    inputs: [
      { type: 'float', name: 't', default: 0.5 },
      { type: 'float', name: 'soft', default: 0.05 },
      { type: 'float', name: 'invert', default: 0 },
      { type: 'float', name: 'steps', default: 0 },
    ],
    glsl: `
      float p = clamp(dot(_c1.rgb, ${LUMA}), 0.0, 1.0);
      if (invert > 0.5) p = 1.0 - p;
      float w = max(soft, 1e-4);
      float tt = t * (1.0 + 2.0 * w) - w;             // range extension: clean at t = 0 and 1
      float k = clamp((tt - p) / w + 0.5, 0.0, 1.0);
      if (steps > 1.5) k = floor(k * (steps - 1.0) + 0.5) / (steps - 1.0);
      return vec4(_c0.rgb, _c0.a * k);`,
  })

  // ─── mirror (Fairlight CVI) ───────────────────────────────────────────────
  setFunction({
    name: 'mirror',
    type: 'coord',
    inputs: [
      { type: 'float', name: 'x', default: 0.5 },
      { type: 'float', name: 'y', default: 0.5 },
      { type: 'float', name: 'h', default: 1 },
      { type: 'float', name: 'v', default: 0 },
    ],
    glsl: `
      vec2 st = _st;
      if (h > 0.5) st.x = x - abs(st.x - x);
      else if (h < -0.5) st.x = x + abs(st.x - x);
      if (v > 0.5) st.y = y - abs(st.y - y);
      else if (v < -0.5) st.y = y + abs(st.y - y);
      return st;`,
  })

  // ─── wipe / wipePattern (Grass Valley wipe solid) ─────────────────────────
  // Shared body: from screen position `st` to the normalised pattern `pn` (0 … 1, the time each
  // pixel switches). Each shape is a gauge function (the scale at which the shape's outline reaches
  // this pixel), so its level sets are scaled copies of the shape: unions are min, intersections max.
  // Sweep and fan are angles about (cx, cy), measured from the direction towards the screen centre,
  // so their cut always points off-screen.
  const WIPE_IN = [
    { type: 'float', name: 'shape', default: 0 },
    { type: 'float', name: 'angle', default: 0 },
    { type: 'float', name: 'rep', default: 1 },
    { type: 'float', name: 'cx', default: 0.5 },
    { type: 'float', name: 'cy', default: 0.5 },
  ]
  const WIPE_SOLID = `
      float ar = resolution.x / resolution.y;
      float ca = cos(angle), sa = sin(angle);
      vec2 c = vec2(cx, cy);
      bool rp = rep > 1.0;
      bool ang = shape > 15.5;                          // sweep, fan: angular, normalised without the pivot
      vec2 dc = (vec2(0.5) - c) * vec2(ar, 1.0);
      dc = vec2(ca * dc.x + sa * dc.y, -sa * dc.x + ca * dc.y);
      vec2 dr = (rp || dot(dc, dc) < 1e-6) ? vec2(0.0, 1.0) : normalize(dc);
      float vmin = 1e9, vmax = -1e9, v = 0.0;
      for (int i = 0; i < 10; i++) {
        vec2 p;
        if (i == 9) {                                   // this pixel
          p = (st - c) * vec2(ar, 1.0);
          p = vec2(ca * p.x + sa * p.y, -sa * p.x + ca * p.y);
          if (rp) p = fract(p * rep + 0.5) - 0.5;
        } else {                                        // nine normalisation points (US 5,283,652)
          vec2 q = i == 0 ? (rp ? vec2(0.5) : clamp(c, 0.0, 1.0)) : i == 1 ? vec2(0.0, 0.0)
                 : i == 2 ? vec2(1.0, 0.0) : i == 3 ? vec2(0.0, 1.0) : i == 4 ? vec2(1.0, 1.0)
                 : i == 5 ? vec2(0.5, 0.0) : i == 6 ? vec2(0.5, 1.0) : i == 7 ? vec2(0.0, 0.5) : vec2(1.0, 0.5);
          if (rp) p = q - 0.5;                          // one cell, local -0.5 … 0.5
          else { p = (q - c) * vec2(ar, 1.0); p = vec2(ca * p.x + sa * p.y, -sa * p.x + ca * p.y); }
        }
        if (dot(p, p) < 1e-12) p.x = 1e-6;              // atan(0, 0) is undefined in GLSL (NaN poisons min/max)
        vec2 a = abs(p);
        vec2 u = vec2(p.x, -p.y);                       // y up, for the shapes with a top and bottom
        float w;
        if (shape < 0.5)       w = p.x;                                   // bar
        else if (shape < 1.5)  w = max(a.x, a.y);                         // box
        else if (shape < 2.5)  w = a.x + a.y;                             // diamond
        else if (shape < 3.5)  w = length(p);                             // circle
        else if (shape < 4.5)  w = fract(atan(p.x, -p.y) / 6.2831853);   // clock: 12 o'clock, clockwise
        else if (shape < 5.5)  w = length(p) * (1.0 - 0.45 * cos(5.0 * atan(p.x, -p.y)));  // star
        else if (shape < 6.5)  w = min(a.x, a.y);                         // cross
        else if (shape < 7.5)  w = a.x;                                   // barn door
        else if (shape < 8.5)  w = p.y + a.x;                             // vee
        else if (shape < 11.5) {                                          // triangle, pentagon, hexagon
          float r = 6.2831853 / (shape < 9.5 ? 3.0 : shape < 10.5 ? 5.0 : 6.0);
          float an = atan(p.x, -p.y);                                     // a vertex at 12 o'clock
          w = length(p) * cos(an - (floor(an / r) + 0.5) * r);
        } else if (shape < 12.5) {                                        // heart: diamond ∪ two discs
          float pp = dot(u, u);                                           // origin 0.1 above the diamond centre
          float gd = max((abs(u.x) + u.y) / 0.9, (abs(u.x) - u.y) / 1.1);
          float b1 = dot(u, vec2(0.5, 0.4)), b2 = dot(u, vec2(-0.5, 0.4));
          float g1 = (-b1 + sqrt(b1 * b1 + 0.09 * pp)) / 0.09;           // disc gauge: r² − |c|² = 0.09
          float g2 = (-b2 + sqrt(b2 * b2 + 0.09 * pp)) / 0.09;
          w = min(gd, min(g1, g2));
        } else if (shape < 13.5) {                                        // keyhole: disc ∪ trapezoid
          float b = 0.3 * u.y;
          float gc = (-b + sqrt(b * b + 0.0325 * dot(u, u))) / 0.0325;
          float gt = max(max(u.y / 0.3, -u.y / 0.7), (abs(u.x) + 0.2 * u.y) / 0.18);
          w = min(gc, gt);
        } else if (shape < 14.5) {                                        // eye: two discs intersected
          w = (0.6 * a.y + sqrt(0.36 * p.y * p.y + 0.64 * dot(p, p))) / 0.64;
        } else if (shape < 15.5) {                                        // rounded box (superellipse)
          vec2 a2 = a * a;
          w = sqrt(sqrt(dot(a2, a2)));
        } else {                                                          // 16 sweep · 17 fan
          w = atan(dr.x * p.y - dr.y * p.x, dot(dr, p));
          if (shape > 16.5) w = abs(w);
        }
        if (i == 9) v = w;
        else if (!(ang && dot(p, p) < 1e-10)) { vmin = min(vmin, w); vmax = max(vmax, w); }
      }
      float pn = (shape > 3.5 && shape < 4.5) ? v : clamp((v - vmin) / max(vmax - vmin, 1e-4), 0.0, 1.0);`
  setFunction({
    name: 'wipe',
    type: 'combine',
    inputs: [
      { type: 'float', name: 't', default: 0.5 },
      WIPE_IN[0],
      { type: 'float', name: 'soft', default: 0.02 },
      WIPE_IN[1], WIPE_IN[2], WIPE_IN[3], WIPE_IN[4],
      { type: 'float', name: 'border', default: 0 },
      { type: 'float', name: 'br', default: 1 },
      { type: 'float', name: 'bg', default: 1 },
      { type: 'float', name: 'bb', default: 1 },
    ],
    glsl: `
      vec2 st = gl_FragCoord.xy / resolution.xy;          // combines get no _st; this equals it (y 0 at top)` + WIPE_SOLID + `
      float w = max(soft, 1e-4);
      float bw = max(border, 0.0);
      float tt = t * (1.0 + 2.0 * w + bw) - w;          // range extension incl. the border band
      float kB = clamp((tt - bw - pn) / w + 0.5, 0.0, 1.0);
      float kE = clamp((tt - pn) / w + 0.5, 0.0, 1.0) * step(1e-5, bw);
      vec3 o = mix(_c0.rgb, vec3(br, bg, bb), kE);
      o = mix(o, _c1.rgb, kB);
      return vec4(o, mix(_c0.a, _c1.a, kB));`,
  })
  setFunction({
    name: 'wipePattern',
    type: 'src',
    inputs: WIPE_IN,
    glsl: `
      vec2 st = _st;` + WIPE_SOLID + `
      return vec4(vec3(pn), 1.0);`,
  })

  // ─── nam (non-additive mix) ───────────────────────────────────────────────
  setFunction({
    name: 'nam',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'mode', default: 0 },
      { type: 'float', name: 'soft', default: 0 },
    ],
    glsl: `
      float la = dot(_c0.rgb, ${LUMA}), lb = dot(_c1.rgb, ${LUMA});
      float d = mode < 0.5 ? lb - la : la - lb;
      float k = soft > 0.0 ? smoothstep(-soft, soft, d) : step(0.0, d);
      return mix(_c0, _c1, k);`,
  })

  // ─── cellOrder (matrix / random-block wipe patterns) ──────────────────────
  setFunction({
    name: 'cellOrder',
    type: 'src',
    inputs: [
      { type: 'float', name: 'nx', default: 8 },
      { type: 'float', name: 'ny', default: 6 },
      { type: 'float', name: 'order', default: 0 },
      { type: 'float', name: 'sub', default: 1 },
      { type: 'float', name: 'seed', default: 0 },
    ],
    glsl: `
      vec2 g = max(floor(vec2(nx, ny)), 1.0);
      vec2 cell = min(floor(_st * g), g - 1.0);
      vec2 loc = fract(_st * g);
      float N = g.x * g.y, idx = 0.0, along = loc.x;
      if (order < 0.5) {                                // random
        idx = floor(fract(sin(dot(cell + seed * vec2(17.13, 3.71), vec2(12.9898, 78.233))) * 43758.5453) * N);
        along = 0.5;
      } else if (order < 1.5) {                         // snake (boustrophedon)
        bool odd = mod(cell.y, 2.0) > 0.5;
        idx = cell.y * g.x + (odd ? g.x - 1.0 - cell.x : cell.x);
        along = odd ? 1.0 - loc.x : loc.x;
      } else if (order < 2.5) {                         // raster
        idx = cell.y * g.x + cell.x;
      } else if (order < 3.5) {                         // diagonal: one step per cell diagonal
        N = g.x + g.y - 1.0;
        idx = cell.x + cell.y;
        along = 0.5 * (loc.x + loc.y);
      } else if (order > 4.5 && order < 5.5) {          // waterfall (SMPTE 350): columns fall in turn,
        N = 2.0 * (g.x - 1.0) + g.y;                    // each two rows behind the one to its left
        idx = 2.0 * cell.x + cell.y;
        along = loc.y;
      } else if (order > 5.5) {                         // column snake: down, up, down …
        bool odd = mod(cell.x, 2.0) > 0.5;
        idx = cell.x * g.y + (odd ? g.y - 1.0 - cell.y : cell.y);
        along = odd ? 1.0 - loc.y : loc.y;
      } else {                                          // clockwise spiral inward
        float r = min(min(cell.x, cell.y), min(g.x - 1.0 - cell.x, g.y - 1.0 - cell.y));
        float w = g.x - 2.0 * r, h = g.y - 2.0 * r;
        float lx = cell.x - r, ly = cell.y - r, pos;
        if (ly < 0.5)          { pos = lx;                                  along = loc.x; }
        else if (lx > w - 1.5) { pos = (w - 1.0) + ly;                      along = loc.y; }
        else if (ly > h - 1.5) { pos = 2.0 * (w - 1.0) + (h - 1.0) - lx;    along = 1.0 - loc.x; }
        else                   { pos = 2.0 * (w - 1.0) + 2.0 * (h - 1.0) - ly; along = 1.0 - loc.y; }
        idx = (N - w * h) + pos;
      }
      float v = (idx + (sub > 0.5 ? along : 0.5)) / N;
      return vec4(vec3(v), 1.0);`,
  })

  // ─── persp / perspMatte (3-D plane DVE) ───────────────────────────────────
  const PERSP_IN = [
    { type: 'float', name: 'rx', default: 0 },
    { type: 'float', name: 'ry', default: 0 },
    { type: 'float', name: 'rz', default: 0 },
    { type: 'float', name: 'dist', default: 2 },
    { type: 'float', name: 'x', default: 0 },
    { type: 'float', name: 'y', default: 0 },
    { type: 'float', name: 's', default: 1 },
  ]
  // Eye at the origin, screen at z = dist (in screen heights). The plane starts at z = dist filling
  // the screen, is rotated R = Rz·Ry·Rx and offset; each pixel's ray is intersected with it.
  const PERSP = `
      float ar = resolution.x / resolution.y;
      float f = max(dist, 0.05);
      vec3 d = vec3((_st - 0.5) * vec2(ar, 1.0), f);${ROT_UV}
      vec3 N = cross(U, V);
      vec3 T = vec3(x * ar, y, f);
      float den = dot(N, d);
      float k = dot(N, T) / (abs(den) < 1e-6 ? 1e-6 : den);
      vec3 hp = k * d - T;
      vec2 uv = vec2(dot(U, hp) / ar, dot(V, hp)) / max(s, 1e-3);`
  setFunction({
    name: 'persp',
    type: 'coord',
    inputs: PERSP_IN,
    glsl: PERSP + `
      return k > 0.0 ? uv + 0.5 : vec2(-10.0);`,
  })
  setFunction({
    name: 'perspMatte',
    type: 'src',
    inputs: PERSP_IN.concat([{ type: 'float', name: 'side', default: 0 }]),
    glsl: PERSP + `
      float inside = (k > 0.0 && abs(uv.x) <= 0.5 && abs(uv.y) <= 0.5) ? 1.0 : 0.0;
      float front = den > 0.0 ? 1.0 : 0.0;
      float m = side < 0.5 ? inside * front : side < 1.5 ? inside * (1.0 - front) : inside;
      return vec4(vec3(m), 1.0);`,
  })

  // ─── slats (segmented DVE moves) ──────────────────────────────────────────
  setFunction({
    name: 'slats',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'vec4', name: 'bg', default: 0 },
      { type: 'float', name: 't', default: 0.5 },
      { type: 'float', name: 'n', default: 6 },
      { type: 'float', name: 'dir', default: 0 },
      { type: 'float', name: 'mode', default: 0 },
    ],
    glsl: `
      float a = dir < 0.5 ? _st.x : _st.y, b = dir < 0.5 ? _st.y : _st.x;
      float nn = max(floor(n), 1.0), cell = floor(a * nn), l = fract(a * nn);
      float tt = clamp(t, 0.0, 1.0), sp = -1.0;
      if (mode < 0.5)      { if (l < 1.0 - tt) sp = l / max(1.0 - tt, 1e-4); }
      else if (mode < 1.5) { if (l < 1.0 - tt) sp = l + tt; }
      else if (mode < 2.5) { float h = 0.5 * tt; if (l < 0.5 - h) sp = l + h; else if (l > 0.5 + h) sp = l - h; }
      else                 { if (abs(l - 0.5) < 0.5 * (1.0 - tt)) sp = 0.5 + (l - 0.5) / max(1.0 - tt, 1e-4); }
      if (sp < 0.0) return bg;
      float sa = (cell + sp) / nn;
      return texture2D(tex, dir < 0.5 ? vec2(sa, b) : vec2(b, sa));`,
  })

  // ─── pageTurn (cylinder page turn) ────────────────────────────────────────
  setFunction({
    name: 'pageTurn',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'vec4', name: 'under', default: 0 },
      { type: 'float', name: 't', default: 0.5 },
      { type: 'float', name: 'angle', default: 0.6 },
      { type: 'float', name: 'radius', default: 0.08 },
      { type: 'float', name: 'back', default: 0 },
    ],
    glsl: `
      float ar = resolution.x / resolution.y, PI = 3.14159265;
      vec2 p = vec2(_st.x * ar, _st.y), n = vec2(cos(angle), sin(angle));
      float e = 0.5 * (ar * abs(n.x) + abs(n.y)), r = max(radius, 1e-3);
      float pos = mix(e, -e - (PI + 4.0) * r, clamp(t, 0.0, 1.0));   // ends with the shadow off-screen too
      float sd = dot(p - vec2(0.5 * ar, 0.5), n) - pos;     // distance past the fold line
      float uf = sd < 0.0 ? sd : (sd <= r ? r * asin(sd / r) : 1e9);
      float ub = sd < 0.0 ? PI * r - sd : (sd <= r ? r * (PI - asin(sd / r)) : 1e9);
      vec2 qf = p + n * (uf - sd), qb = p + n * (ub - sd);
      vec2 sf = vec2(qf.x / ar, qf.y), sb = vec2(qb.x / ar, qb.y);
      bool inB = ub < 1e8 && sb.x >= 0.0 && sb.x <= 1.0 && sb.y >= 0.0 && sb.y <= 1.0;
      bool inF = uf < 1e8 && sf.x >= 0.0 && sf.x <= 1.0 && sf.y >= 0.0 && sf.y <= 1.0;
      if (inB) {                                            // the curled-over back lies on top
        vec3 bc = back > 0.5 ? mix(texture2D(tex, sb).rgb, vec3(0.9), 0.35) : vec3(0.88);
        return vec4(bc * (sd >= 0.0 ? 0.7 + 0.3 * sd / r : 1.0), 1.0);
      }
      if (inF) return vec4(texture2D(tex, sf).rgb * (sd > 0.0 ? 1.0 - 0.4 * sd / r : 1.0), 1.0);
      vec4 u = under;
      u.rgb *= 1.0 - 0.5 * exp(-max(sd - r, 0.0) / (0.5 * r));  // contact shadow beside the curl
      return u;`,
  })

  // ─── mosaic (tile-averaged) ───────────────────────────────────────────────
  setFunction({
    name: 'mosaic',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'nx', default: 32 },
      { type: 'float', name: 'ny', default: 24 },
      { type: 'float', name: 'taps', default: 4 },
    ],
    glsl: `
      vec2 g = max(vec2(nx, ny), 1.0), cell = floor(_st * g);
      float T = clamp(floor(taps), 1.0, 8.0);
      vec4 acc = vec4(0.0);
      for (int i = 0; i < 8; i++) for (int j = 0; j < 8; j++)
        if (float(i) < T && float(j) < T)
          acc += texture2D(tex, (cell + (vec2(float(i), float(j)) + 0.5) / T) / g);
      return acc / (T * T);`,
  })

  // ─── lumaLut (ChromaF/X) ──────────────────────────────────────────────────
  // Open Video Toaster source (research note 04 §A): B&W feeds the LUT a luma-only picture; Color
  // feeds it the composite signal, four samples per subcarrier cycle (Y − I, Y − Q, Y + I, Y + Q),
  // each indexing the same table. Decoding those gives chroma' ≈ table chroma + (slope of the
  // table's luma) × input chroma, so a negative table also flips the hue. YIQ with the Toaster's
  // matrix (lut2.a RGBYIQ). Out-of-range indices clamp (LUT_DupEdges); Hydra's outputs would wrap.
  const LUT_READ = (k, sv) => `
      vec3 m${k} = texture2D(table, vec2(${sv}, r)).rgb;
      if (blur > 0.5) m${k} = (m${k} + texture2D(table, vec2(clamp(${sv} - bx, 0.0, 0.999), r)).rgb
                                    + texture2D(table, vec2(clamp(${sv} + bx, 0.0, 0.999), r)).rgb) / 3.0;
      vec3 t${k} = vec3(dot(m${k}, TY), dot(m${k}, TI), dot(m${k}, TQ));`
  setFunction({
    name: 'lumaLut',
    type: 'color',
    inputs: [
      { type: 'sampler2D', name: 'table', default: out0 },
      { type: 'float', name: 'row', default: 0 },
      { type: 'float', name: 'filter', default: 0 },
      { type: 'float', name: 'poster', default: 0 },
      { type: 'float', name: 'bw', default: 1 },
      { type: 'float', name: 'blur', default: 0 },
      { type: 'float', name: 'comp', default: 0 },
    ],
    glsl: `
      ${TOASTER_YIQ}
      vec3 c = clamp(_c0.rgb, 0.0, 1.0);
      float Y = dot(c, TY);
      vec2 IQ = bw > 0.5 ? vec2(0.0) : vec2(dot(c, TI), dot(c, TQ));
      float sy = gl_FragCoord.y / resolution.y;          // = _st.y (0 at the top), measured
      float r = filter > 0.5 ? fract(sy + row) : clamp(row, 0.0, 0.999);
      vec4 s = Y + vec4(-IQ.x, -IQ.y, IQ.x, IQ.y);       // the four phase samples (all Y in B&W)
      if (poster > 1.5) s = (min(floor(s * poster), poster - 1.0) + 0.5) / poster;   // band centres (lut8.a)
      if (comp > 0.5) s = (19.5 + 64.5 * s) / 96.0;      // the Toaster's 96-column composite axis
      s = clamp(s, 0.0, 0.999);
      float bx = 1.0 / 96.0;                             // Blurred: one 3-tap pass along the strip` +
      LUT_READ(0, 's.x') + `
      if (bw > 0.5) return vec4(m0, _c0.a);` + LUT_READ(1, 's.y') + LUT_READ(2, 's.z') + LUT_READ(3, 's.w') + `
      vec4 o = vec4(t0.x - t0.y, t1.x - t1.z, t2.x + t2.y, t3.x + t3.z);
      float Yo = 0.25 * (o.x + o.y + o.z + o.w), Io = 0.5 * (o.z - o.x), Qo = 0.5 * (o.w - o.y);
      vec3 rgb = ${FROM_TOASTER_YIQ('Yo', 'Io', 'Qo')};
      return vec4(clamp(rgb, 0.0, 1.0), _c0.a);`,
  })

  // ─── cubeFace / cubeMatte (Toaster Cube) ──────────────────────────────────
  const CUBE_IN = [
    { type: 'float', name: 'face', default: 0 },
    { type: 'float', name: 'rx', default: 0 },
    { type: 'float', name: 'ry', default: 0 },
    { type: 'float', name: 'rz', default: 0 },
    { type: 'float', name: 'dist', default: 2 },
    { type: 'float', name: 'x', default: 0 },
    { type: 'float', name: 'y', default: 0 },
    { type: 'float', name: 's', default: 1 },
    { type: 'float', name: 'depth', default: 1 },
  ]
  // Box W × H × D (W = aspect·s, H = s, D = depth·W) centred at (x·aspect, y, dist + D/2), so face 0
  // sits on the screen plane at rest. For face i: outward normal n, picture-down axis v, right axis
  // u = cross(n, v) (an upright, unmirrored picture seen from outside). The ray hits the face's plane
  // at λ; the face is visible where the ray meets it from outside (dot(n, d) < 0) inside its rectangle.
  const CUBE = `
      float ar = resolution.x / resolution.y;
      float f = max(dist, 0.05), Wd = ar * max(s, 1e-3), Hd = max(s, 1e-3), Dd = max(depth, 1e-3) * Wd;
      vec3 d = vec3((_st - 0.5) * vec2(ar, 1.0), f);${ROT_UV}
      mat3 R = mat3(U, V, cross(U, V));
      vec3 C = vec3(x * ar, y, f + 0.5 * Dd);
      float cov = 0.0, hit = 0.0;
      vec2 uv = vec2(-10.0);
      for (int i = 0; i < 6; i++) {
        float fi = float(i);
        vec3 n = i == 0 ? vec3(0.0, 0.0, -1.0) : i == 1 ? vec3(1.0, 0.0, 0.0) : i == 2 ? vec3(0.0, 0.0, 1.0)
               : i == 3 ? vec3(-1.0, 0.0, 0.0) : i == 4 ? vec3(0.0, -1.0, 0.0) : vec3(0.0, 1.0, 0.0);
        vec3 v = i == 4 ? vec3(0.0, 0.0, -1.0) : i == 5 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
        vec3 u = cross(n, v);
        float hn = i == 0 || i == 2 ? 0.5 * Dd : i == 1 || i == 3 ? 0.5 * Wd : 0.5 * Hd;
        float eu = i == 1 || i == 3 ? Dd : Wd;
        float ev = i == 4 || i == 5 ? Dd : Hd;
        vec3 nw = R * n, uw = R * u, vw = R * v, P0 = C + nw * hn;
        float den = dot(nw, d);
        if (den < -1e-6) {
          float lam = dot(nw, P0) / den;
          vec3 h = lam * d - P0;
          vec2 q = vec2(dot(uw, h) / eu, dot(vw, h) / ev);
          if (lam > 0.0 && abs(q.x) <= 0.5 && abs(q.y) <= 0.5) {
            cov = 1.0;
            if (abs(fi - face) < 0.5) { hit = 1.0; uv = q + 0.5; }
          }
        }
      }`
  setFunction({
    name: 'cubeFace',
    type: 'coord',
    inputs: CUBE_IN,
    glsl: CUBE + `
      return uv;`,
  })
  setFunction({
    name: 'cubeMatte',
    type: 'src',
    inputs: CUBE_IN,
    glsl: CUBE + `
      float m = face < -0.5 ? cov : hit;
      return vec4(vec3(m), 1.0);`,
  })

  // ─── wrapSphere (Mirage-style globe) ──────────────────────────────────────
  setFunction({
    name: 'wrapSphere',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'vec4', name: 'bg', default: 0 },
      { type: 'float', name: 'radius', default: 0.4 },
      { type: 'float', name: 'spin', default: 0 },
      { type: 'float', name: 'tilt', default: 0 },
      { type: 'float', name: 'light', default: 0.6 },
      { type: 'float', name: 'cx', default: 0.5 },
      { type: 'float', name: 'cy', default: 0.5 },
      { type: 'float', name: 'rep', default: 1 },
    ],
    glsl: `
      float ar = resolution.x / resolution.y, rad = max(radius, 1e-3);
      vec2 d = (_st - vec2(cx, cy)) * vec2(ar, 1.0) / rad;
      float rr = dot(d, d);
      if (rr >= 1.0) return bg;
      float edge = clamp((1.0 - sqrt(rr)) * resolution.y * rad / 1.5, 0.0, 1.0);   // anti-aliased rim
      vec3 n = vec3(d, -sqrt(1.0 - rr));                 // the viewer looks along +z; y is down
      float ct = cos(tilt), st = sin(tilt), cs = cos(spin), ss = sin(spin);
      vec3 q = vec3(n.x, ct * n.y - st * n.z, st * n.y + ct * n.z);   // undo the tilt (about x)
      q = vec3(cs * q.x + ss * q.z, q.y, -ss * q.x + cs * q.z);       // undo the spin (about y)
      float u = fract(atan(q.x, -q.z) / 6.2831853 * max(floor(rep), 1.0) + 0.5);
      float v = asin(clamp(q.y, -1.0, 1.0)) / 3.14159265 + 0.5;${SHADE('n')}
      return mix(bg, vec4(texture2D(tex, vec2(u, v)).rgb * shade, 1.0), edge);`,
  })

  // ─── wrapSurface (Mirage-style analytic shapes) ──────────────────────────
  // Quantel US 5,103,217 splats each surface point forward and keeps the nearest (a Z-buffer): a
  // scatter. A fragment shader can only gather, so each pixel casts a ray instead and steps along
  // it by the shape's distance function (sphere tracing). The first hit is the nearest surface, so
  // the hidden parts of a torus or a spiky ball drop out as they did behind the Mirage's Z compare.
  // Camera as persp: eye at the origin, the shape centred at z = dist, rotated R = Rz·Ry·Rx.
  // Object space: x right, y down, z away from the viewer. All sizes in screen heights.
  //
  // Shapes are numbered; a fractional shape morphs between neighbours (the Mirage's shape-to-shape
  // morphs, which forward splatting made a mesh problem). Each shape gets a tent weight
  // max(0, 1 − |shape − k|) and the distance is their weighted sum: a blend of distance bounds is
  // still a bound, so the march stays safe, and each shape is written once per call site, not twice.
  // The picture crossfades between the two shapes' maps, since their texture coordinates don't meet.
  //
  // The scroll (7) rolls the sheet up from its right edge towards the viewer, on an Archimedean
  // spiral r(φ) = Ro − b·φ (gap 2πb a turn) round a core Ri. A rolled length L takes
  // Φ = (√(Ri² + 2bL) − Ri) / b radians, so Ro = Ri + bΦ, all in closed form. In the (x, z) plane
  // the flat part runs from the left edge to xc, where the spiral leaves it at a tangent.
  const SCROLL = (o, p) => `
        float ${o}d, ${o}s;
        {
          vec2 xz = (${p}).xz;
          float df = length(vec2(xz.x - clamp(xz.x, -0.5 * scW, scXc), xz.y));          // the flat part
          vec2 rel = vec2(xz.x - scXc, xz.y + scRo);
          float rho = length(rel), a0 = mod(atan(rel.x, rel.y), 6.2831853);
          float kk = clamp(floor((scRo - scB * a0 - rho) / (6.2831853 * scB) + 0.5), 0.0, max(floor((scPhi - a0) / 6.2831853), 0.0));
          float ph = a0 + 6.2831853 * kk;                                               // the nearest turn
          float ds = ph <= scPhi ? abs(rho - (scRo - scB * ph)) : 1e9;
          float de = length(rel - (scRo - scB * scPhi) * vec2(sin(scPhi), cos(scPhi)));   // the inner edge
          if (de < ds) { ds = de; ph = scPhi; }
          ${o}d = min(df, ds);
          ${o}s = df <= ds ? xz.x + 0.5 * scW : scLf + scRo * ph - 0.5 * scB * ph * ph;   // arc length from the left edge
        }`
  const SURF_SHAPES = [
    { // 0 cylinder, axis y
      d: `d = max(length(sp.xz) - rad, abs(sp.y) - hh);`,
      uv: `vec2(fract(au * R1 + phase), clamp(qb.y / (2.0 * hh) + 0.5, 0.0, 1.0))`,
      bound: `rad + hh`,
    },
    { // 1 cone, apex up (−y)
      d: `float cr = rad * (hh + sp.y) / (2.0 * hh);
          d = max((length(sp.xz) - cr) * coneK, abs(sp.y) - hh);`,
      uv: `vec2(fract(au * R1 + phase), clamp(qb.y / (2.0 * hh) + 0.5, 0.0, 1.0))`,
      bound: `rad + hh`,
    },
    { // 2 torus round y
      d: `d = length(vec2(length(sp.xz) - rad, sp.y)) - hh;`,
      uv: `vec2(fract(au * R1 + phase), fract(atan(qb.y, length(qb.xz) - rad) / 6.2831853 + 0.5))`,
      bound: `rad + hh`,
    },
    { // 3 spiky sphere
      d: `float sl = max(length(sp), 1e-5);
          float su = atan(sp.x, -sp.z), sv = acos(clamp(sp.y / sl, -1.0, 1.0));
          float sk = pow(abs(sin(4.0 * su) * sin(4.0 * sv)), 6.0);
          d = (sl - rad - hh * sk) * 0.45;`,
      uv: `vec2(fract(au * R1 + phase), acos(clamp(qb.y / max(length(qb), 1e-5), -1.0, 1.0)) / 3.14159265)`,
      bound: `rad + hh`,
    },
    { // 4 waving sheet
      d: `float sw = hh * sin(6.2831853 * (sp.x / (2.0 * rad * ar) * rep + phase));
          d = max(abs(sp.z - sw) * 0.5 - sh4, max(abs(sp.x) - rad * ar, abs(sp.y) - rad));`,
      uv: `vec2(qb.x / (2.0 * rad * ar) + 0.5, qb.y / (2.0 * rad) + 0.5)`,
      bound: `rad * sqrt(ar * ar + 1.0) + hh`,
    },
    { // 5 sphere: size wide, amt tall (an ellipsoid; equal = a ball). iq's bound for ellipsoids.
      d: `vec3 er = vec3(rad, hh, rad);
          float k0 = length(sp / er), k1 = length(sp / (er * er));
          d = k0 * (k0 - 1.0) / max(k1, 1e-6);`,
      uv: `vec2(fract(au * R1 + phase), acos(clamp(qb.y / hh / max(length(qb / vec3(rad, hh, rad)), 1e-5), -1.0, 1.0)) / 3.14159265)`,
      bound: `max(rad, hh)`,
    },
    { // 6 ripple pond: the sheet with rings running out from the centre (phase moves them out).
      //   The distance is scaled by the wave's steepest slope, so tall, tight rings stay safe.
      d: `float pr = length(sp.xy) / rad;
          float pw = hh * sin(6.2831853 * (pr * rep - phase));
          float pk = inversesqrt(1.0 + pow(hh * 6.2831853 * rep / rad, 2.0));
          d = max(abs(sp.z - pw) * pk - sh6, max(abs(sp.x) - rad * ar, abs(sp.y) - rad));`,
      uv: `vec2(qb.x / (2.0 * rad * ar) + 0.5, qb.y / (2.0 * rad) + 0.5)`,
      bound: `rad * sqrt(ar * ar + 1.0) + hh`,
    },
    { // 7 scroll: amt 0 flat → 1 rolled up; rep rolls it tighter
      d: `${SCROLL('r', 'sp')}
          d = max(rd - sh7, abs(sp.y) - rad);`,
      uv: null, // below: needs the arc length
      bound: `rad * sqrt(ar * ar + 1.0) + 2.0 * scRo`,
    },
    { // 8 superellipsoid: |x|^p + |y|^p + |z|^p = size^p, p = 2^(4·amt): amt 0 diamond, .25 ball,
      //   1 nearly a cube. Below p = 2 the p-norm grows up to √3 × faster than distance: scaled.
      d: `float ep = exp2(4.0 * clamp(amt, 0.0, 1.0));
          vec3 ea = abs(sp);
          float em = max(max(ea.x, ea.y), max(ea.z, 1e-6));
          float en = em * pow(pow(ea.x / em, ep) + pow(ea.y / em, ep) + pow(ea.z / em, ep), 1.0 / ep);
          d = (en - rad) * (ep < 2.0 ? 0.577 : 1.0);`,
      uv: `vec2(fract(au * R1 + phase), acos(clamp(qb.y / max(length(qb), 1e-5), -1.0, 1.0)) / 3.14159265)`,
      bound: `rad * 1.7321`,
    },
    { // 9 star prism: a cylinder (as tall as wide) whose section has rep lobes (rep 1: five),
      //   amt deep (1 = to the centre). Scaled by the lobes' steepest slope.
      d: `float lo = rep < 1.5 ? 5.0 : floor(rep), la = clamp(amt, 0.0, 1.0);
          float lr = rad * (1.0 - la * 0.5 * (1.0 - cos(lo * atan(sp.x, -sp.z))));
          float lk = inversesqrt(1.0 + pow(0.5 * la * lo / max(1.0 - la, 0.1), 2.0));
          d = max((length(sp.xz) - lr) * lk, abs(sp.y) - rad);`,
      uv: `vec2(fract(au + phase), clamp(qb.y / (2.0 * rad) + 0.5, 0.0, 1.0))`,
      bound: `rad * 1.4143`,
    },
  ]
  const SURF_N = SURF_SHAPES.length
  const SURF_SDF = (out, p) => `
      float ${out} = 0.0;
      {
        vec3 sp = ${p};
        float d;` + SURF_SHAPES.map((s, k) => `
        if (sw${k} > 0.0) {
          ${s.d}
          ${out} += sw${k} * d;
        }`).join('') + `
      }`
  // the texture coordinates of shape k (a float expression), into out
  const SURF_UV = (out, k) => `
      vec2 ${out};
      ` + SURF_SHAPES.map((s, i) => {
    const when = i === SURF_N - 1 ? 'else' : `${i ? 'else ' : ''}if (${k} < ${i}.5)`
    return `${when} ${s.uv ? `${out} = ${s.uv};` : `{${SCROLL('u', 'qb')}
        ${out} = vec2(us / scW, qb.y / (2.0 * rad) + 0.5);
      }`}`
  }).join('\n      ')
  setFunction({
    name: 'wrapSurface',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'vec4', name: 'bg', default: 0 },
      { type: 'float', name: 'shape', default: 0 },
      { type: 'float', name: 'size', default: 0.3 },
      { type: 'float', name: 'amt', default: 0.3 },
      { type: 'float', name: 'rx', default: 0.3 },
      { type: 'float', name: 'ry', default: 0 },
      { type: 'float', name: 'rz', default: 0 },
      { type: 'float', name: 'phase', default: 0 },
      { type: 'float', name: 'rep', default: 1 },
      { type: 'float', name: 'light', default: 0.6 },
      { type: 'float', name: 'dist', default: 2 },
    ],
    glsl: `
      float ar = resolution.x / resolution.y, f = max(dist, 0.3);
      float rad = max(size, 1e-3), hh = max(amt, 1e-3);
      float coneK = 2.0 * hh / sqrt(4.0 * hh * hh + rad * rad);
      float sc = clamp(shape, 0.0, ${SURF_N - 1}.0);` + SURF_SHAPES.map((_, k) => `
      float sw${k} = max(0.0, 1.0 - abs(sc - ${k}.0));`).join('') + `
      // a sheet's half-thickness: 0.002 on its own, a slab as it morphs away, since two thin shells
      // blended only meet where they cross (a dust of points), while overlapping solids blend
      float sh4 = 0.002 + 0.12 * (1.0 - sw4), sh6 = 0.002 + 0.12 * (1.0 - sw6), sh7 = 0.002 + 0.12 * (1.0 - sw7);
      float scW = 2.0 * rad * ar, scLr = clamp(amt, 0.0, 1.0) * scW, scLf = scW - scLr, scXc = scLf - 0.5 * scW;
      float scB = rad * 0.08 / max(rep, 1.0) / 6.2831853, scRi = rad * 0.05;
      float scPhi = (sqrt(scRi * scRi + 2.0 * scB * scLr) - scRi) / scB, scRo = scRi + scB * scPhi;
      vec3 dn = normalize(vec3((_st - 0.5) * vec2(ar, 1.0), f));${ROT_UV}
      vec3 W = cross(U, V);
      vec3 C = vec3(0.0, 0.0, f);
      float B = 0.0;                                    // bounding sphere: the largest of the shapes in play` + SURF_SHAPES.map((s, k) => `
      if (sw${k} > 0.0) B = max(B, ${s.bound} + 0.02);`).join('') + `
      float bb = dot(dn, C), disc = bb * bb - dot(C, C) + B * B;
      if (disc <= 0.0) return bg;
      float t = max(bb - sqrt(disc), 0.0), t1 = bb + sqrt(disc);
      float px = 1.5 / (resolution.y * f);              // one pixel's width per unit of ray length
      float best = 1e9, hit = 0.0;
      vec3 q = vec3(0.0), qb = vec3(0.0);
      for (int i = 0; i < 80; i++) {
        vec3 wp = t * dn - C;
        q = vec3(dot(U, wp), dot(V, wp), dot(W, wp));` + SURF_SDF('dd', 'q') + `
        float rel = dd / (t * px);
        if (rel < best) { best = rel; qb = q; }
        if (dd < 2e-4 * t) { hit = 1.0; qb = q; break; }
        t += dd;
        if (t > t1) break;
      }
      float cov = hit > 0.5 ? 1.0 : 1.0 - clamp(best, 0.0, 1.0);    // anti-aliased silhouette
      if (cov <= 0.0) return bg;
      vec2 e = vec2(1e-3, -1e-3);` + SURF_SDF('n0', 'qb + e.xyy') + SURF_SDF('n1', 'qb + e.yyx') +
      SURF_SDF('n2', 'qb + e.yxy') + SURF_SDF('n3', 'qb + e.xxx') + `
      vec3 no = normalize(e.xyy * n0 + e.yyx * n1 + e.yxy * n2 + e.xxx * n3);
      vec3 nw = U * no.x + V * no.y + W * no.z;
      if (dot(nw, dn) > 0.0) nw = -nw;                  // two-sided (the sheets, the cone's inside)
      float R1 = max(floor(rep), 1.0);
      float au = atan(qb.x, -qb.z) / 6.2831853 + 0.5;
      float kA = floor(sc), fr = sc - kA, kB = min(kA + 1.0, ${SURF_N - 1}.0);` + SURF_UV('uv', 'kA') + `
      vec3 col = texture2D(tex, uv).rgb;
      if (fr > 0.0) {                                   // morphing: crossfade the two shapes' maps` + SURF_UV('uv2', 'kB') + `
        col = mix(col, texture2D(tex, uv2).rgb, fr);
      }${SHADE('nw')}
      return mix(bg, vec4(col * shade, 1.0), cov);`,
  })

  // ─── composite (NTSC composite encode / decode) ──────────────────────────
  // The Toaster sampled composite video at 4 × the colour subcarrier (research note 04 §A).
  // Encode: c = Y + I cos θ + Q sin θ, θ = 2π·cycles·x + φ, with φ flipping by π every line (227.5
  // cycles a line) and every frame (dot crawl). Decode as a TV does: chroma by synchronous
  // demodulation, averaged over a whole number of cycles (8 taps over 1–3 cycles cancel the 2θ
  // product exactly); luma by a notch (the average over one cycle), raw, or a one-line comb.
  // Toaster YIQ matrix (lut2.a).
  const COMP_C = (out, x, y) => `
      float ${out};
      {
        vec3 cc = texture2D(tex, vec2(${x}, ${y})).rgb;
        float th = 6.2831853 * cycles * (${x}) + ph + (${y} < yl - 1e-6 ? 3.14159265 : 0.0);
        ${out} = dot(cc, TY) + dot(cc, TI) * cos(th) + dot(cc, TQ) * sin(th);
      }`
  let compTaps = ''
  for (let k = 0; k < 8; k++) {
    compTaps += `
      {
        float xk = xc + (${(k + 0.5) / 8} - 0.5) * M / cycles;` + COMP_C('ck', 'xk', 'yl') + `
        if (mode > 1.5) {` + COMP_C('cp', 'xk', 'yp') + `
          ck = 0.5 * (ck - cp);
        }
        float tk = 6.2831853 * cycles * xk + ph + tint;
        Id += ck * cos(tk); Qd += ck * sin(tk);
      }`
  }
  let lumaTaps = ''
  for (let k = 0; k < 4; k++) {
    lumaTaps += `
        {
          float xk = xc + (${(k + 0.5) / 4} - 0.5) / cycles;` + COMP_C('lk', 'xk', 'yl') + `
          Yd += 0.25 * lk;
        }`
  }
  setFunction({
    name: 'composite',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'cycles', default: 190 },
      { type: 'float', name: 'mode', default: 0 },
      { type: 'float', name: 'smear', default: 1 },
      { type: 'float', name: 'lines', default: 240 },
      { type: 'float', name: 'crawl', default: 1 },
      { type: 'float', name: 'tint', default: 0 },
      { type: 'float', name: 'sat', default: 1 },
    ],
    glsl: `
      ${TOASTER_YIQ}
      float nl = max(floor(lines), 2.0);
      float L = floor(_st.y * nl);
      float yl = (L + 0.5) / nl, yp = (L - 0.5) / nl;   // this line and the one above
      float xc = _st.x;
      float frame = floor(time * 29.97);
      float ph = 3.14159265 * (mod(L, 2.0) + mod(frame, 2.0) * step(0.5, crawl));
      float M = clamp(floor(smear + 0.5), 1.0, 3.0);
      float Id = 0.0, Qd = 0.0, Yd = 0.0;` + compTaps + `
      Id *= 0.25 * sat; Qd *= 0.25 * sat;
      if (mode < 0.5) {` + lumaTaps + `
      } else {` + COMP_C('c0', 'xc', 'yl') + `
        Yd = c0;
        if (mode > 1.5) {` + COMP_C('c1', 'xc', 'yp') + `
          Yd = 0.5 * (c0 + c1);
        }
      }
      vec3 rgb = ${FROM_TOASTER_YIQ('Yd', 'Id', 'Qd')};
      return vec4(clamp(rgb, 0.0, 1.0), 1.0);`,
  })

  // ─── recurse (Quantel motion-adaptive recursive framestore) ────────────────
  // US 4,163,249: F_n = K11(Δ)·V_n + K12(Δ)·F_{n−1}, the coefficients shifting with Δ = |V − F|.
  // keep = K12. Each step moves at least 1/255 towards the live picture, so 8-bit outputs still
  // settle (a plain mix stalls when (1 − keep)·Δ rounds to zero).
  setFunction({
    name: 'recurse',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'k', default: 0.875 },
      { type: 'float', name: 'adapt', default: 4 },
      { type: 'float', name: 'mode', default: 0 },
    ],
    glsl: `
      vec3 d = _c0.rgb - _c1.rgb;                       // live − stored
      float m = clamp(max(max(abs(d.r), abs(d.g)), abs(d.b)) * max(adapt, 0.0), 0.0, 1.0);
      float keep = clamp(k, 0.0, 1.0) * (mode < 0.5 ? 1.0 - m : m);
      vec3 st = d * (1.0 - keep);
      st = sign(d) * max(abs(st), min(abs(d), vec3(1.0 / 255.0)));
      return vec4(_c1.rgb + st, 1.0);`,
  })

  // ─── keyTrail (Toaster Trail on WHT / BLK) ────────────────────────────────
  // Research note 04 §C: a luma-keyed write into the framestore with no clear (LKEC.1 / LKEC.2):
  // F_n = key(live) ? live : F_{n−1}. A straight mix, so soft edges don't darken frame after frame.
  setFunction({
    name: 'keyTrail',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'clip', default: 0.5 },
      { type: 'float', name: 'soft', default: 0.05 },
      { type: 'float', name: 'mode', default: 0 },
    ],
    glsl: `
      float l = dot(_c0.rgb, ${LUMA});
      float w = max(soft, 1e-4);
      float k = smoothstep(clip - w, clip + w, l);
      if (mode > 0.5) k = 1.0 - k;                      // Trail on BLK: the dark parts are written
      return vec4(mix(_c1.rgb, _c0.rgb, k), 1.0);`,
  })

  // ─── tileStore (Panasonic WJ-MX50 Multi) ─────────────────────────────────
  setFunction({
    name: 'tileStore',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'vec4', name: 'prev', default: 0 },
      { type: 'float', name: 'n', default: 2 },
      { type: 'float', name: 'idx', default: 0 },
    ],
    glsl: `
      float g = max(floor(n), 1.0);
      vec2 cell = min(floor(_st * g), g - 1.0);
      float id = cell.y * g + cell.x;                   // row by row from the top left
      if (idx > -0.5 && abs(id - floor(idx + 0.5)) < 0.5) return texture2D(tex, fract(_st * g));
      return prev;`,
  })

  // ─── JS parameter helpers: glide (CVI Glide) and gate (Strobe / Burst / Shatter / beat) ─────
  const glide = (target, rate = 0.5) => {
    let p = null
    return perFrame((dt) => {
      const x = val(target), rr = val(rate)
      if (p === null || !(rr > 0)) p = x
      else { const r = rr * dt; p += Math.max(-r, Math.min(r, x - p)) }
      return p
    })
  }
  const gate = (mode = 'strobe', a, b) => {
    if (!['strobe', 'burst', 'shatter', 'beat'].includes(mode)) fail(`gate: unknown mode '${mode}' (strobe, burst, shatter, beat)`)
    let n = -1, prev = 0
    return perFrame(() => {
      n++
      if (mode === 'strobe') return n % Math.max(1, Math.round(a ?? 4)) === 0 ? 1 : 0
      if (mode === 'burst') { const on = Math.max(1, Math.round(a ?? 4)), off = Math.max(0, Math.round(b ?? 8)); return n % (on + off) < on ? 1 : 0 }
      if (mode === 'shatter') return Math.floor(n * (a ?? 1)) % 2
      if (mode === 'beat') {
        const fft = G.a && G.a.fft, x = fft ? Number(fft[b ?? 0]) || 0 : 0, th = a ?? 0.5
        const up = x > th && prev <= th ? 1 : 0
        prev = x
        return up
      }
      return 0
    })
  }

  // tbar: the Toaster's Auto button. Durations in fields at 59.94 Hz are NT-Toaster's measured
  // Medium speeds for Switcher 2.0; a number is a duration in seconds.
  const TBAR_FIELDS = { wipe: 49, push: 54, fade: 64, trj: 88, fire: 113, shatter: 158, cube: 213, spin: 372, sheep: 670 }
  const tbar = (dur = 'wipe', opts = {}) => {
    if (typeof dur === 'string' && !(dur in TBAR_FIELDS)) fail(`tbar: unknown duration '${dur}' (${Object.keys(TBAR_FIELDS).join(', ')} or seconds)`)
    const { curve = 's', mode = 'pingpong', hold = 1, go } = opts
    if (!['pingpong', 'loop', 'once'].includes(mode)) fail(`tbar: unknown mode '${mode}' (pingpong, loop, once)`)
    if (!['s', 'linear'].includes(curve)) fail(`tbar: unknown curve '${curve}' (s, linear)`)
    const secs = () => (typeof dur === 'string' ? TBAR_FIELDS[dur] / 59.94 : Math.max(1e-3, val(dur)))
    let x = 0, dir = 1, wait = 0, moving = !go, prevGo = 0, reset = false
    return perFrame((dt) => {
      if (go) {                                         // Auto on demand: each rising edge runs to the other end
        const g = val(go) ? 1 : 0
        if (g && !prevGo && !moving && wait <= 0) { moving = true; dir = x < 0.5 ? 1 : -1 }
        prevGo = g
      }
      if (wait > 0) {                                   // holding at an end
        wait -= dt
        if (wait <= 0 && reset) { x = 0; reset = false }
      } else if (moving) {
        x += dir * dt / secs()
        if (dir > 0 ? x >= 1 : x <= 0) {
          x = Math.min(1, Math.max(0, x))
          wait = Math.max(0, val(hold))
          if (go) moving = false
          else if (mode === 'once') moving = false
          else if (mode === 'loop') { reset = true; if (wait <= 0) { x = 0; reset = false } }
          else dir = -dir
        }
      }
      return curve === 's' ? ease(x) : x
    })
  }

  // counter: steps 0, 1, … n − 1 each frame trigger() is truthy (a gate), then wraps, or with
  // { once: true } stops at −1 (tileStore writes nothing: the WJ-MX50's ONCE). Between triggers it
  // holds (a live tile that freezes when the count moves on); { pulse: true } is −1 except on
  // trigger frames (one still per trigger).
  const counter = (trigger, n = 4, opts = {}) => {
    const { once = false, pulse = false } = opts
    let i = -1
    return perFrame(() => {
      const N = Math.max(1, Math.round(val(n)))
      const hit = !!val(trigger)
      if (hit) {
        if (once && i >= N - 1) i = -2
        else if (i > -2) i = (i + 1) % N
      }
      return i < 0 || (pulse && !hit) ? -1 : i
    })
  }

  // ─── chroma: ChromaF/X tables from built-ins (research note 04 §B) ───────────────────────────
  // A table is x = level (0 → 1), y = row (top → bottom). Strips vary along x only; the vertical
  // tools turn a strip into a table exactly as LUT4.a renders them. The 53 presets are not in the
  // released source (they were data files), so the presets are reconstructions from the manual's
  // names and the tool algorithms. Every builder returns a fresh, unrendered chain.
  const gx = () => G.gradient(0).r()                    // x as grey (speed 0: a still table)
  const gy = () => G.gradient(0).g()                    // y as grey
  const rgb = (c) => G.solid(c[0], c[1], c[2], 1)
  const strip = {
    normal: () => gx(),
    negative: () => gx().invert(),
    // spread(c0, c1, …): even stops; two stops are an exact linear RGB ramp (LUT_Spread), more are
    // joined with smoothstep segments (built-ins have no clamp)
    spread: (...cs) => {
      if (cs.length < 2) fail('chroma.strip.spread needs at least two colours')
      if (cs.length === 2) return rgb(cs[0]).add(gx().color(cs[1][0] - cs[0][0], cs[1][1] - cs[0][1], cs[1][2] - cs[0][2]))
      const w = 1 / (cs.length - 1)
      let ch = rgb(cs[0])
      for (let i = 1; i < cs.length; i++) {
        const d = [0, 1, 2].map((k) => cs[i][k] - cs[i - 1][k])
        ch = ch.add(gx().thresh((i - 0.5) * w, w / 2).color(d[0], d[1], d[2]))
      }
      return ch
    },
    spectrum: (n = 1) => G.osc(6.2832 * n, 0, 2.1),     // hue round n times (sinusoidal, not HSI)
    snow: (cols = 96) => G.osc(Math.PI * cols, 0, 0).thresh(0.5, 0),   // 1-column black/white bars
    poster: (S, n = 8) => S.pixelate(n, 4096),          // hold each band's centre, like LUT_DoQuantize
  }
  // Vertical tools (InterPos 0–6). Coord functions apply last-written-first; scroll* wrap (fract).
  const tool = {
    vspread: (top, bot) => top.mult(gy().invert()).add(bot.mult(gy())),                  // 0
    vspectrum: (n = 1, dir = 1) => tool.shift(strip.spectrum(n), dir),                   // 1 (approx.)
    shift: (S, dir = 1) => S.repeat(1, 1).modulateScrollX(gy(), dir),                    // 2/3: fract(x ± y)
    // 4/5: the strip then its mirror, at x ± 2y. modulateScrollX returns fract(st), so x is halved
    // first: fract(x/2 ± y), doubled, folded at 1.
    nuke: (S, dir = 1) => S.mirror(1, 0.5, 1, 0).scale(0.5, 1, 2, 0, 0).modulateScrollX(gy(), dir).scale(2, 1, 0.5, 0, 0),
    vposter: (S, steps = 6) => {                                                          // 6: 96 → 2 bands down
      const N = [96, 48, 32, 24, 19, 16, 13, 12, 10, 9, 8, 6, 4, 2]
      const k = Math.max(2, Math.min(14, Math.round(steps)))
      let ch = strip.poster(S(), N[0])
      for (let i = 1; i < k; i++) {
        const n = N[Math.round(i * 13 / (k - 1))], edge = i / k
        ch = ch.mult(gy().thresh(edge, 0).invert()).add(strip.poster(S(), n).mult(gy().thresh(edge, 0)))
      }
      return ch
    },
  }
  const fold2 = () => gx().mirror(1, 0.5, 1, 0).scale(0.5, 1, 2, 0, 0).repeat(1, 1).scale(0.5, 1, 2, 0, 0)   // two folds
  const solarize = () => gx().mirror(0.5, 0.5, 1, 0).color(2, 2, 2)
  const band = (lo, hi) => gx().thresh(lo, 0).sub(gx().thresh(hi, 0))
  const snowIn = (lo, hi) => gx().mult(band(lo, hi).invert()).add(strip.snow(48).mult(band(lo, hi)))
  const K = [0, 0, 0], W = [1, 1, 1]
  const PRESETS = {
    normal: () => strip.normal(),
    negative: () => strip.negative(),
    contrast: () => gx().contrast(2),
    brightness: () => gx().brightness(0.3),
    sepiatone: () => strip.spread(K, [0.45, 0.27, 0.1], [1, 0.93, 0.78]),
    marsfilter: () => tool.vspread(strip.spread(K, [0.65, 0.15, 0.05], [1, 0.65, 0.35]), strip.normal()),
    oceanfilter: () => tool.vspread(strip.spread([0, 0, 0.1], [0, 0.35, 0.55], [0.7, 1, 1]), strip.normal()),
    sunsetfilter: () => tool.vspread(strip.spread([0.1, 0, 0.2], [0.9, 0.3, 0.1], [1, 0.9, 0.45]), strip.normal()),
    solarfilter: () => tool.vspread(strip.spread(K, [1, 0.45, 0], [1, 1, 0.6]), strip.normal()),
    huefilter: () => strip.spectrum(),
    huebands: () => strip.poster(strip.spectrum(), 6),
    posterize: () => strip.poster(gx(), 8),
    lightposter: () => strip.poster(gx(), 12),
    heavyposter: () => strip.poster(gx(), 4),
    bwposter: () => strip.poster(gx(), 2),
    redposter: () => strip.poster(strip.spread(K, [1, 0.1, 0.05]), 4),
    solarize: () => solarize(),
    nuke: () => tool.nuke(gx()),
    nukesolar: () => tool.nuke(solarize()),
    crazynuke: () => tool.nuke(strip.spectrum()),
    fadetoneg: () => tool.vspread(strip.normal(), strip.negative()),
    fadepostneg: () => tool.vspread(strip.normal(), strip.poster(strip.negative(), 4)),
    chrome: () => fold2().color(0.9, 0.95, 1),
    gold: () => fold2().color(1, 0.8, 0.35),
    redchrome: () => fold2().color(1, 0.3, 0.25),
    fire: () => tool.shift(strip.spread(K, [0.8, 0.05, 0], [1, 0.75, 0], W)),
    snowmids: () => snowIn(0.35, 0.65),
    snowlights: () => snowIn(0.65, 1.01),
    snowdarks: () => snowIn(-0.01, 0.35),
    zebrastripe: () => strip.snow(16),
    stripefilter: () => tool.vspread(strip.snow(16), strip.normal()),
    greenneon: () => strip.snow(12).color(0, 1, 0.3),
    colorbands: () => strip.poster(strip.spectrum(2), 12),
    rainbostripe: () => strip.spectrum().mult(strip.snow(24)),
    rainbobands: () => strip.poster(strip.spectrum(), 8),
    softrainbow: () => strip.spectrum().saturate(0.55).brightness(0.1),
  }
  const key = (name) => String(name).toLowerCase().replace(/[^a-z]/g, '')
  // { authentic: true } lays the strip out on the Toaster's 96-column axis (use with lumaLut comp 1)
  const NAMES = Object.keys(PRESETS)                             // a preset's index is its place here: add new ones at the end
  const presetName = (p) => {
    const name = typeof p === 'number' ? NAMES[mod(Math.floor(p), NAMES.length)] : key(p)
    if (!PRESETS[name]) fail(`chroma: unknown preset '${p}' (${NAMES.map((n, i) => `${i} ${n}`).join(', ')})`)
    return name
  }
  // An array of presets: every table is in the chain, and blend() picks one, or two while it is smoothing.
  // Blending table n in by w(n) / (w(0) + … + w(n)) leaves each table with its own weight w.
  const sequence = (arr) => {
    if (!arr.length) fail('chroma: the array of presets is empty')
    const names = arr.map(presetName), used = [...new Set(names)]
    const weight = (n, { i, j, k }) => (names[i] === used[n] ? 1 - k : 0) + (names[j] === used[n] ? k : 0)
    return used.slice(1).reduce((ch, name, m) => ch.blend(PRESETS[name](), (props) => {
      const at = arrayAt(arr, props), w = weight(m + 1, at)
      let sum = 0
      for (let n = 0; n <= m + 1; n++) sum += weight(n, at)
      return w === 0 ? 0 : w / sum
    }), PRESETS[used[0]]())
  }
  const chroma = (preset = 'normal', opts = {}) => {
    if (typeof preset === 'function') fail('chroma: use a name, an index or an array of them, e.g. chroma([25, 23].fast(0.5))')
    const ch = Array.isArray(preset) ? sequence(preset) : PRESETS[presetName(preset)]()
    if (!opts.authentic) return ch
    const k = 64.5 / 96, o = (19.5 / 96) / (1 - k)                 // x' = (x − 19.5/96) / k
    return ch.scale(1, k, 1, o, 0)
  }
  chroma.list = NAMES
  chroma.strip = strip
  chroma.tool = tool

  // ═══ Part 2: scan processors ═══════════════════════════════════════════════

  // ── scan processing ──────────────────────────────────────────────────────
  setFunction({
    name: 'scanBeam',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'lines', default: 140 },
      { type: 'float', name: 'size', default: 0.8 },
      { type: 'float', name: 'amp', default: 0.05 },
      { type: 'float', name: 'kx', default: 1.5 },
      { type: 'float', name: 'bx', default: 0.0 },
      { type: 'float', name: 'ky', default: 1.0 },
      { type: 'float', name: 'beam', default: 1.0 },
      { type: 'float', name: 'gain', default: 1.0 },
    ],
    glsl: `
      float TAU = 6.2831853;
      float dy = 1.0 / lines;
      float sz = max(size, 1e-3);
      float sig = beam / resolution.y;
      float vlo = (_st.y - 0.5 - abs(amp) - 3.0*sig) / sz + 0.5;
      float vhi = (_st.y - 0.5 + abs(amp) + 3.0*sig) / sz + 0.5;
      float j0 = max(floor(vlo / dy), 0.0);
      float j1 = min(ceil(vhi / dy), lines - 1.0);
      float acc = 0.0;
      for (int i = 0; i < 400; i++) {
        float j = j0 + float(i);
        if (j > j1) break;
        float v = (j + 0.5) * dy;
        float xo = bx * sin(TAU * ky * v + time * 0.7);
        float u = (_st.x - 0.5 - xo) / sz + 0.5;
        if (u < 0.0 || u > 1.0) continue;
        float ph = TAU * kx * u + time * 1.3;
        float yb = 0.5 + (v - 0.5) * sz + amp * sin(ph);
        float slope = amp * TAU * kx * cos(ph) / sz;
        float d = (_st.y - yb) / sqrt(1.0 + slope * slope);
        float z = dot(texture2D(tex, vec2(u, v)).rgb, ${LUMA});
        acc += z * exp(-0.5 * d * d / (sig * sig));
      }
      return vec4(vec3(acc * gain), 1.0);
    `,
  })

  setFunction({
    name: 'ruttEtra',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'lines', default: 90 },
      { type: 'float', name: 'depth', default: 0.15 },
      { type: 'float', name: 'width', default: 1.2 },
      { type: 'float', name: 'intensity', default: 1.2 },
      { type: 'float', name: 'bright', default: 0.05 },
    ],
    glsl: `
      float dy = 1.0 / lines;
      vec2 px = 1.0 / resolution;
      float base = (floor(_st.y / dy) + 0.5) * dy;
      float acc = 0.0;
      for (int i = -1; i < 128; i++) {
        float yi = base - float(i) * dy;
        if (yi < 0.0 || float(i) > depth / dy + 1.0) break;
        float l0 = dot(texture2D(tex, vec2(_st.x, yi)).rgb, ${LUMA});
        float l1 = dot(texture2D(tex, vec2(_st.x + px.x, yi)).rgb, ${LUMA});
        float s = depth * (l1 - l0) / px.x;
        float n = sqrt(1.0 + s * s);
        float d = abs(_st.y - (yi + depth * l0)) / n;
        acc += (intensity * l0 + bright) * smoothstep(width * px.y, 0.0, d) / n;
      }
      return vec4(vec3(acc), 1.0);
    `,
  })

  setFunction({
    name: 'band',
    type: 'color',
    inputs: [
      { type: 'float', name: 'th', default: 0.2 },
      { type: 'float', name: 'soft', default: 0.05 },
      { type: 'float', name: 'r', default: 1 },
      { type: 'float', name: 'g', default: 1 },
      { type: 'float', name: 'b', default: 1 },
    ],
    glsl: `
      float l = dot(_c0.rgb, ${LUMA});
      return vec4(r, g, b, smoothstep(th - soft, th + soft, l));
    `,
  })

  const DEFAULT_LEVELS = [
    [0.08, 0.05, 0.10, 0.00, 0.60],
    [0.30, 0.08, 0.00, 0.50, 1.00],
    [0.55, 0.08, 0.20, 1.00, 0.60],
    [0.80, 0.08, 1.00, 0.90, 0.20],
    [1.20, 0.10, 1.00, 1.00, 1.00],
  ]
  // Single pass: one colour function per level count, so the source is evaluated once
  // (the layered form cloned the whole chain per level). Same result as
  // solid(bg).layer(X.band(lv0)).layer(X.band(lv1))…: each level mixes its colour in by its band.
  const colorizeFns = new Set()
  const colorizeFn = (n) => {
    const name = `_scaniColorize${n}`
    if (colorizeFns.has(name)) return name
    const inputs = [['bgr', 0.02], ['bgg', 0], ['bgb', 0.12]].map(([nm, d]) => ({ type: 'float', name: nm, default: d }))
    let body = `float l = dot(_c0.rgb, ${LUMA});\n      vec3 c = vec3(bgr, bgg, bgb);\n`
    for (let i = 0; i < n; i++) {
      for (const [k, d] of [['th', 0.5], ['sf', 0.05], ['r', 1], ['g', 1], ['b', 1]]) inputs.push({ type: 'float', name: k + i, default: d })
      body += `      c = mix(c, vec3(r${i}, g${i}, b${i}), smoothstep(th${i} - sf${i}, th${i} + sf${i}, l));\n`
    }
    body += '      return vec4(c, 1.0);'
    G.setFunction({ name, type: 'color', inputs, glsl: body })
    colorizeFns.add(name)
    return name
  }
  proto.colorize = function (levels = DEFAULT_LEVELS, bg = [0.02, 0.0, 0.12]) {
    if (!Array.isArray(levels) || !levels.length) fail('colorize: levels must be a non-empty array of [th, soft, r, g, b]')
    const args = [bg[0], bg[1], bg[2]]
    for (const lv of levels) {
      if (!Array.isArray(lv) || lv.length < 2) fail('colorize: each level is [th, soft, r?, g?, b?]')
      args.push(lv[0], lv[1], lv[2] ?? 1, lv[3] ?? 1, lv[4] ?? 1)
    }
    return this[colorizeFn(levels.length)](...args)
  }

  // ── optical slit-scan & streak ───────────────────────────────────────────
  // Two ways to make a corridor out of an ordinary picture, shared by stargate and timeTunnel.
  // even: depth D → position along the art. 0 is the true camera (linear in D, so 1/x on the screen:
  // most of the frame shows the last tenth of the art); 1 is logarithmic, which spreads the art evenly.
  // It gives tau, and fu, one pixel's footprint along the art.
  const SLIT_DEPTH = `
      float ev = clamp(even, 0.0, 1.0), Ln = max(log(far / max(near, 1e-5)), 1e-3);
      float tau = mix(clamp((far - D) / span, 0.0, 1.0), clamp(log(far / D) / Ln, 0.0, 1.0), ev);
      float fu = min(abs(travel) * fD * mix(1.0 / span, 1.0 / (D * Ln), ev) + smear, 1.0);`
  // rays: cuts the art into that many rows of light, each slid along the track by its own amount and
  // broken into segments, like backlit slit-scan artwork. Moves u, and gives lit, the row's light at (u, v).
  const SLIT_RAYS = (u, v) => `
        float lit = 1.0;
        if (rays >= 1.0) {
          float nr = floor(rays), row = mod(floor(${v} * nr), nr), pos = fract(${v} * nr) - 0.5;
          float h1 = fract(sin(row * 12.9898 + 4.1) * 43758.547), h2 = fract(sin(row * 78.233 + 1.7) * 24634.635);
          float seg = fract(${u} * (2.0 + floor(3.0 * h2)) + h1) - 0.5;
          lit = 2.2 * h2 * smoothstep(0.5, 0.15, abs(pos)) * smoothstep(0.12 + 0.3 * h1, 0.06 + 0.3 * h1, abs(seg));
          ${u} = fract(${u} + h1);
        }`
  const SLIT_INPUTS = [
    { type: 'float', name: 'even', default: 0.0 },
    { type: 'float', name: 'rays', default: 0.0 },
  ]
  setFunction({
    name: 'stargate',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'art', default: out0 },
      { type: 'float', name: 'h', default: 0.02 },
      { type: 'float', name: 'Hs', default: 0.8 },
      { type: 'float', name: 'near', default: 0.008 },
      { type: 'float', name: 'far', default: 3.0 },
      { type: 'float', name: 'travel', default: 1.0 },
      { type: 'float', name: 'phase', default: 0.0 },
      { type: 'float', name: 'expo', default: 0.6 },
      { type: 'float', name: 'vertical', default: 0.0 },
      { type: 'float', name: 'smear', default: 0.0 },
      { type: 'float', name: 'taps', default: 8.0 },
      { type: 'float', name: 'fan', default: 1.0 },
      ...SLIT_INPUTS,
    ],
    // Each screen pixel sees the art through the slit over a stretch of the track. That
    // stretch is computed analytically and integrated with `taps` stratified samples, so
    // the vanishing point averages into a glow instead of aliasing. Hydra outputs use
    // nearest magnification, so each sample is bilinear-filtered by hand.
    glsl: `
      vec2 p = _st - 0.5;
      p.x *= resolution.x / resolution.y;
      p = mix(p, p.yx, vertical);
      float px = 1.0 / resolution.y;
      float side = sign(p.x);
      float xi = max(abs(p.x), 1e-5);
      float D = h / xi;
      float yg = p.y * D;
      float span = max(far - near, 1e-5);
      // one pixel's footprint in depth, along the track (u) and across the wall (v)
      float fD = D / xi * px;${SLIT_DEPTH}
      float fyg = (D + abs(yg) / xi) * px;
      // fan 0: art rows spaced evenly in ray slope (a flat wall of height Hs)
      // fan 1: spaced evenly in ray angle, so the rays fill the frame top to bottom
      float r = max(length(p), 1e-5);
      float fv = mix(fyg / (2.0 * Hs), px / (3.1415927 * r), fan);
      // wall height and the near/far ends, antialiased over one pixel
      float m = mix(smoothstep(Hs + fyg, Hs - fyg, abs(yg)), 1.0, fan)
              * smoothstep(far + fD, far - fD, D)
              * smoothstep(near - fD, near + fD, D);
      float a = fract(travel * tau - phase);   // phase ↑ = flying forward
      float v0 = mix(yg / (2.0 * Hs), atan(p.y, xi) / 3.1415927, fan) + 0.5;
      vec2 texel = 1.0 / resolution;
      // about one tap per texel of footprint: magnified areas need just one filtered read
      float n = clamp(min(ceil(fu * resolution.x), floor(taps)), 1.0, 32.0);
      vec3 acc = vec3(0.0);
      for (int i = 0; i < 32; i++) {
        float k = float(i);
        if (k >= n) break;
        float s = (k + 0.5) / n - 0.5;
        float t = fract(k * 0.618034 + 0.5) - 0.5;
        float u = fract(a + s * fu);
        u = side > 0.0 ? u : fract(0.37 - u);
        float v = v0 + t * fv;${SLIT_RAYS('u', 'v')}
        vec2 q = vec2(u, v) * resolution - 0.5;${BILINEAR('sm', 'art', 'q', `
        b0.x = fract(b0.x); b1.x = fract(b1.x);`)}
        acc += sm * lit;
      }
      vec3 c = acc / n;
      c = side > 0.0 ? c : c.gbr;
      float w = mix(1.0, D / far, expo) * 1.6;
      return vec4(c * m * w, 1.0);
    `,
  })

  // Cylindrical slit-scan tunnel (Doctor Who, 1973): the same exposure as stargate, with
  // the slit swept around a circle. Art y wraps around the circumference; twist is
  // logarithmic in depth, so the spiral is spread evenly across the screen.
  setFunction({
    name: 'timeTunnel',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'art', default: out0 },
      { type: 'float', name: 'R', default: 0.02 },
      { type: 'float', name: 'near', default: 0.008 },
      { type: 'float', name: 'far', default: 3.0 },
      { type: 'float', name: 'travel', default: 1.0 },
      { type: 'float', name: 'phase', default: 0.0 },
      { type: 'float', name: 'expo', default: 0.6 },
      { type: 'float', name: 'twist', default: 0.0 },
      { type: 'float', name: 'spin', default: 0.0 },
      { type: 'float', name: 'smear', default: 0.0 },
      { type: 'float', name: 'taps', default: 8.0 },
      ...SLIT_INPUTS,
    ],
    glsl: `
      float TAU = 6.2831853;
      vec2 p = _st - 0.5;
      p.x *= resolution.x / resolution.y;
      float px = 1.0 / resolution.y;
      float r = max(length(p), 1e-5);
      float D = R / r;
      float span = max(far - near, 1e-5);
      float fD = D / r * px;${SLIT_DEPTH}
      float fv = min(px / (TAU * r) + abs(twist) * px / r, 1.0);
      float m = smoothstep(far + fD, far - fD, D) * smoothstep(near - fD, near + fD, D);
      float a = fract(travel * tau - phase);
      float v0 = atan(p.y, p.x) / TAU + twist * log(D / R) + spin;
      vec2 texel = 1.0 / resolution;
      float n = clamp(min(ceil(fu * resolution.x), floor(taps)), 1.0, 32.0);
      vec3 acc = vec3(0.0);
      for (int i = 0; i < 32; i++) {
        float k = float(i);
        if (k >= n) break;
        float s = (k + 0.5) / n - 0.5;
        float t = fract(k * 0.618034 + 0.5) - 0.5;
        float u = fract(a + s * fu), v = fract(v0 + t * fv);${SLIT_RAYS('u', 'v')}
        vec2 q = vec2(u, v) * resolution - 0.5;${BILINEAR('sm', 'art', 'q', `
        b0 = fract(b0); b1 = fract(b1);`)}
        acc += sm * lit;
      }
      float w = mix(1.0, D / far, expo) * 1.6;
      return vec4(acc / n * m * w, 1.0);
    `,
  })

  // Camera move during an open shutter (research/scan/notes/11 §3): zoom, rotation and pan about c.
  // Each pixel averages the art along its path q(u) = c + s(u)·R(2π·rotate·u)·(p − c) − pan·u,
  // with log-uniform zoom s(u) = (1 + zoom)^u (even spacing along rays). Taps adapt to the
  // streak length at that pixel (≈ 1 per pixel, up to K), so rotation arcs stay gap-free at the
  // rim and stay cheap near the centre. strobe ≥ 1 takes only that many evenly spaced exposures
  // (Marey's moving plate: discrete copies along the path).
  setFunction({
    name: 'pathStreak',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'K', default: 64 },
      { type: 'float', name: 'zoom', default: -0.4 },
      { type: 'float', name: 'rotate', default: 0.0 },
      { type: 'float', name: 'panX', default: 0.0 },
      { type: 'float', name: 'panY', default: 0.0 },
      { type: 'float', name: 'fade', default: 0.85 },
      { type: 'float', name: 'strobe', default: 0.0 },
      { type: 'float', name: 'cx', default: 0.5 },
      { type: 'float', name: 'cy', default: 0.5 },
    ],
    glsl: `
      vec2 asp = vec2(resolution.x / resolution.y, 1.0);
      vec2 c = vec2(cx, cy);
      vec2 d0 = (_st - c) * asp;                                 // square units
      float ls = log(max(1.0 + zoom, 0.01));                    // σ over the exposure
      float w = 6.2831853 * rotate;                             // ω over the exposure
      vec2 pan = vec2(panX, panY) * asp;
      float len = length(d0) * max(1.0, exp(ls)) * sqrt(ls * ls + w * w) + length(pan);
      float n = strobe >= 1.0 ? floor(strobe) : clamp(ceil(len * resolution.y), 2.0, floor(K));
      n = clamp(n, 1.0, 128.0);
      vec4 acc = vec4(0.0);
      for (int i = 0; i < 128; i++) {
        float k = float(i);
        if (k >= n) break;
        float u = k / max(n - 1.0, 1.0);
        float a = w * u;
        float ca = cos(a), sa = sin(a);
        vec2 d = exp(ls * u) * vec2(ca * d0.x - sa * d0.y, sa * d0.x + ca * d0.y) - pan * u;
        vec2 q = c + d / asp;
        float inside = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);
        acc += texture2D(tex, q) * (1.0 - fade * u) * inside;
      }
      return acc / n;
    `,
  })

  // Strip camera / scanning slit (research/scan/notes/11): write a band of the present into the past.
  // Colour function, so the band is this chain's colour at that pixel: an upstream scroll picks
  // which column is recorded. prev is read shifted px pixels along `angle` (turns; 0 = the old
  // picture moves left), then the band [c − w, c] across the frame along `angle` is replaced, c
  // set by pos (1 = leading edge, where the shift leaves a gap). Integer px on an axis is
  // lossless; other angles resample each frame and soften with age.
  setFunction({
    name: 'strip',
    type: 'color',
    inputs: [
      { type: 'sampler2D', name: 'prev', default: out0 },
      { type: 'float', name: 'px', default: 1.0 },
      { type: 'float', name: 'angle', default: 0.0 },
      { type: 'float', name: 'pos', default: 1.0 },
      { type: 'float', name: 'width', default: 0.0 },
    ],
    glsl: `
      vec2 st = gl_FragCoord.xy / resolution;
      float a = 6.2831853 * angle;
      vec2 d = vec2(cos(a), sin(a));
      vec4 old = texture2D(prev, st + d * px / resolution);
      float s = dot(gl_FragCoord.xy - 0.5 * resolution, d);          // pixels along d
      float e = 0.5 * dot(abs(d), resolution);                        // half extent along d
      float w = width > 0.0 ? width : max(px, 1.0);
      float c = mix(-e + w, e, clamp(pos, 0.0, 1.0));
      float inBand = step(c - w, s) * (1.0 - step(c, s));
      return mix(old, _c0, inBand);
    `,
  })

  // ── Whitney differential dynamics (research/scan/notes/06) ────────────────────
  // Point i of n moves at i× the base rate: its phase is fract(ratio·i). At ratio = p/q
  // the points fall into q classes (q spokes/rows/copies); near it they curl into spirals.
  // All four share: spot = Gaussian σ (height units), glow = 3σ halo, gain = film-curve
  // exposure (1 − e^(−gain·light)), and an exposure window: `strobe` samples spread over
  // `expo` of ratio behind the current one (Whitney's open shutter / strobed cam machine).
  const WHITNEY_SPOT = `
        vec2 d = p - q; float r2 = d.x * d.x + d.y * d.y;
        float wk = exp(-r2 * k1) + glow * 0.25 * exp(-r2 * k2);
        acc += wk; accI += wk * i; accP += wk * fract(s * i);`
  const WHITNEY_HEAD = `
      float TAU = 6.2831853;
      vec2 p = _st - vec2(cx, cy);
      p.x *= resolution.x / resolution.y;
      float sig = max(spot, 1e-4);
      float reach = sig * (glow > 0.0 ? 9.0 : 3.5);
      float k1 = 0.5 / (sig * sig), k2 = k1 / 9.0;
      float M = clamp(floor(strobe), 1.0, 16.0);
      float acc = 0.0, accI = 0.0, accP = 0.0;   // light; light-weighted index and phase (…Data)`
  // gain > 0: the film curve 1 − e^(−gain·light). gain ≤ 0: linear light, scaled by −gain (by 1 at 0),
  // to sum voices before one display curve (.phosphor) or to feed .persist / .afterglow true light.
  const WHITNEY_LIGHT = `
      float L = gain > 0.0 ? 1.0 - exp(-gain * acc) : (gain < 0.0 ? -gain : 1.0) * acc;`
  const WHITNEY_TAIL = WHITNEY_LIGHT + `
      return vec4(vec3(L), 1.0);`
  // …Data: r = light (as above), g = light-weighted mean index i/N of the points lighting the pixel,
  // b = their light-weighted mean phase fract(ratio·i) (the residue class Whitney coloured by).
  const WHITNEY_DATA_TAIL = WHITNEY_LIGHT + `
      float wa = max(acc, 1e-8);
      return vec4(L, accI / (wa * N), accP / wa, 1.0);`
  const whitneyStrobe = (body, ratioExpr = 'ratio') => `
      for (int m = 0; m < 16; m++) {
        float fm = float(m);
        if (fm >= M) break;
        float s = fract(${ratioExpr} - expo * fm / max(M - 1.0, 1.0));
        ${body}
      }`
  const whitneyCommon = [
    { type: 'float', name: 'spot', default: 0.004 },
    { type: 'float', name: 'glow', default: 0.5 },
    { type: 'float', name: 'gain', default: 1.5 },
    { type: 'float', name: 'expo', default: 0.0 },
    { type: 'float', name: 'strobe', default: 1.0 },
    { type: 'float', name: 'cx', default: 0.5 },
    { type: 'float', name: 'cy', default: 0.5 },
  ]
  // Registers a Whitney source and its per-pixel twin <name>By(cv, n, ratio, depth, …rest), whose
  // ratio is ratio + depth·cv.r: every pixel runs the figure at its own moment of the cycle.
  // glsl(HEAD, R) builds the shader from the shared head and the ratio expression R.
  // Also registers <name>Data(…same arguments) → light, index, phase in r, g, b.
  const defWhitney = ({ name, inputs, glsl }) => {
    setFunction({ name, type: 'src', inputs, glsl: glsl(WHITNEY_HEAD, 'ratio') })
    setFunction({ name: name + 'Data', type: 'src', inputs, glsl: glsl(WHITNEY_HEAD, 'ratio', WHITNEY_DATA_TAIL) })
    const [nIn, rIn, ...rest] = inputs
    setFunction({
      name: name + 'By',
      type: 'src',
      inputs: [{ type: 'vec4', name: 'cv', default: 0 }, nIn, rIn, { type: 'float', name: 'depth', default: 0.002 }, ...rest],
      glsl: glsl(WHITNEY_HEAD + `
      float rp = ratio + depth * cv.r;`, 'rp'),
    })
  }

  // Digital Harmony ch. XII "COLUMNBC": point i at angle 2π·td·ratio·i, radius radius·i/n.
  // Radius is monotone in i, so each pixel only visits the points whose ring it is near.
  defWhitney({
    name: 'whitney',
    inputs: [
      { type: 'float', name: 'n', default: 360 },
      { type: 'float', name: 'ratio', default: 0.0 },
      { type: 'float', name: 'radius', default: 0.45 },
      { type: 'float', name: 'td', default: 1.0 },
      ...whitneyCommon,
    ],
    glsl: (HEAD, R, TAIL = WHITNEY_TAIL) => HEAD + `
      float N = clamp(floor(n), 1.0, 100000.0);
      float dr = radius / N;
      float i0 = floor(length(p) / dr + 0.5);
      float W = min(ceil(reach / dr), 96.0);
      ` + whitneyStrobe(`
        float ts = fract(td * s);
        for (int j = 0; j < 193; j++) {
          float fj = float(j);
          if (fj > 2.0 * W) break;
          float i = i0 - W + fj;
          if (i < 1.0 || i > N) continue;
          float a = TAU * fract(ts * i);
          vec2 q = (dr * i) * vec2(cos(a), sin(a));` + WHITNEY_SPOT + `
        }`, R) + TAIL,
  })

  // Arabesque (1975) root action: n points on a circle, point i pushed right by i·ratio of the
  // field width span·radius, wrapping at its edge. mx/my = Whitney's polarity switch (+1 → −1).
  // Point i's height −my·radius·cos(2πi/n) does not depend on ratio, so each pixel solves for the
  // points that can reach its row: cos θ in a window of 2·reach/(my·radius), two index arcs
  // (θ and 2π − θ) from acos. ≈ 2·(reach/radius)^½·n/π points at the poles, far fewer mid-height.
  defWhitney({
    name: 'arabesque',
    inputs: [
      { type: 'float', name: 'n', default: 360 },
      { type: 'float', name: 'ratio', default: 0.0 },
      { type: 'float', name: 'radius', default: 0.3 },
      { type: 'float', name: 'span', default: 3.0 },
      { type: 'float', name: 'mx', default: 1.0 },
      { type: 'float', name: 'my', default: 1.0 },
      ...whitneyCommon,
    ],
    glsl: (HEAD, R, TAIL = WHITNEY_TAIL) => HEAD + `
      float N = clamp(floor(n), 1.0, 1024.0);
      float R = max(span * radius, 1e-4);
      float A = my * radius;                                   // y_i = −A·cos(2πi/N)
      float lo = -1.0, hi = 1.0, live = 1.0;
      if (abs(A) > 1e-6) {
        float c0 = (-p.y - reach) / A, c1 = (-p.y + reach) / A;
        lo = min(c0, c1); hi = max(c0, c1);
        if (lo > 1.0 || hi < -1.0) live = 0.0;
      } else if (abs(p.y) >= reach) live = 0.0;
      float t0 = acos(clamp(hi, -1.0, 1.0)), t1 = acos(clamp(lo, -1.0, 1.0));   // θ ∈ [t0, t1] ⊂ [0, π]
      float qn = N / TAU;
      float a0 = max(1.0, floor(t0 * qn) - 1.0), a1 = min(N, ceil(t1 * qn) + 1.0);
      float b0 = max(max(1.0, floor(N - t1 * qn) - 1.0), a1 + 1.0), b1 = min(N, ceil(N - t0 * qn) + 1.0);
      float la = live * max(a1 - a0 + 1.0, 0.0), lb = live * max(b1 - b0 + 1.0, 0.0);
      ` + whitneyStrobe(`
        for (int k = 0; k < 1024; k++) {
          float fk = float(k);
          if (fk >= la + lb) break;
          float i = fk < la ? a0 + fk : b0 + fk - la;
          float th = TAU * i / N;
          float y = -A * cos(th);
          if (abs(p.y - y) < reach) {
            float x = mx * (mod(radius * sin(th) + R * fract(s * i) + 0.5 * R, R) - 0.5 * R);
            vec2 q = vec2(x, y);` + WHITNEY_SPOT + `
          }
        }`, R) + TAIL,
  })

  // kick(every, hold): 1 for the first `hold` seconds (and again at the start of every `every`
  // seconds when every > 0), else 0. A pure function of time, so every uniform in a frame sees the
  // same value. Hydra's first evaluation may never reach the screen, so the default hold (0.1 s)
  // spans a few frames. Seed a loop with blend, which holds the seed exactly while k = 1:
  //   src(o0).logistic(3.5).blend(gradient(0).g(), k).out(o0)
  const kick = (every = 0, hold = 0.1) => {
    let t0 = null
    return () => {
      if (t0 === null) t0 = time
      const ph = every > 0 ? (time - t0) % every : time - t0
      return ph < hold ? 1 : 0
    }
  }

  // step(rate, warm): a clock for feedback loops. 1 on one frame every 1/rate seconds, else 0,
  // and 1 on every frame for the first `warm` seconds (to let a lattice settle fast). Gate a
  // loop's update with blend, which returns the old frame exactly while s = 0:
  //   const s = hydraToaster.step(5)
  //   src(o0).blend(src(o0).logistic(3.5), s).out(o0)          // 5 map steps a second
  // One map step per 60 Hz frame is too fast to see: a 2-cycle flashes at 30 Hz.
  const step = (rate = 5, warm = 0) => {
    let t0 = null, lastN = null
    return perFrame(() => {
      const t = now()
      if (t0 === null) t0 = t
      const n = Math.floor((t - t0) * rate), v = t - t0 < warm || n !== lastN ? 1 : 0
      lastN = n
      return v
    })
  }

  // Tonic gravity (scan note 06 §5.1): a ratio that runs at `rate` cycles/s but slows near every
  // fraction p/q with q ≤ Q, so resonances hold long enough to read. pull 0 = linear,
  // 1 = momentary stop at each node. Never reverses. Use as whitney(360, tonic(1/90)).
  const tonic = (rate = 1 / 60, Q = 6, pull = 0.9, offset = 0) => () => {
    const x = (G.time || 0) * rate + offset
    const base = Math.floor(x)
    const f = x - base
    let best = 0
    let bd = f
    for (let q = 1; q <= Q; q++) {
      const pq = Math.round(f * q) / q
      if (Math.abs(f - pq) < Math.abs(bd)) { bd = f - pq; best = pq }
    }
    const w = 1 / (6 * Q * Q)
    return base + best + bd * (1 - pull * Math.exp(-(bd / w) * (bd / w)))
  }

  // ── Oscillograph beam (Laposky, Bute, harmonograph; research/scan/notes/07 §3) ──
  // The beam follows a path r(t). Each straight segment q0→q1 contributes the exact
  // integral of a moving Gaussian: g(across)·[Φ(along/σ) − Φ((along−ℓ)/σ)]/ℓ, so
  // brightness per unit length ∝ time spent there (1/speed) and joints add up exactly.
  // BEAM_SEG(F) expects p (pixel), q0, q1, sig, is2 = 1/σ², reach, needLs; it culls by the
  // segment's bounding box (grown by √2·reach, which holds the kernel's whole support), adds
  // ℓ to Ls when light mode needs the exact mean length, and accumulates colour F into
  // eL (light: K) and eI (ink: K·ℓ).
  const BEAM_SEG = (F) => `
          if (needLs) Ls += length(q1 - q0);
          vec2 blo = min(q0, q1) - 1.415 * reach, bhi = max(q0, q1) + 1.415 * reach;
          if (p.x > blo.x && p.x < bhi.x && p.y > blo.y && p.y < bhi.y) {
            vec2 dq = q1 - q0;
            float l = length(dq);
            vec2 u = l > 1e-7 ? dq / l : vec2(1.0, 0.0);
            vec2 rr = p - q0;
            float al = dot(rr, u), ac = rr.x * u.y - rr.y * u.x;
            if (abs(ac) < reach && al > -reach && al < l + reach) {
              float gx = exp(-0.5 * ac * ac * is2);
              float K;
              if (l > 0.25 * sig) {
                vec2 z = vec2(al, al - l) * (0.70710678 / sig);
                vec2 sz = sign(z), az = abs(z);
                vec2 w = 1.0 + (0.278393 + (0.230389 + (0.000972 + 0.078108 * az) * az) * az) * az;
                w *= w;
                vec2 ef = sz - sz / (w * w);                 // erf, Abramowitz–Stegun-type fit
                K = gx * 0.5 * (ef.x - ef.y) / l;
              } else {
                K = gx * exp(-0.5 * al * al * is2) * (0.39894228 / sig);   // stationary spot
              }
              eL += K * ${F}; eI += K * l * ${F};
            }
          }`
  const BEAM_HEAD = `
      vec2 p = _st - vec2(cx, cy);
      p.x *= resolution.x / resolution.y;
      float sig = max(beam, 0.3) / resolution.y;
      float is2 = 1.0 / (sig * sig);
      float reach = 4.0 * sig;
      float Ls = 0.0;`
  // light: (mean segment length)·ΣK → 1 on a line at constant speed, >1 where the beam slows.
  // ink: ΣK·ℓ → 1 everywhere along the line (a pen deposits per unit length).
  const ROT = (z, w) => `${z} = vec2(${z}.x * ${w}.x - ${z}.y * ${w}.y, ${z}.x * ${w}.y + ${z}.y * ${w}.x);`
  const ROTOR = (a) => `vec2(cos(${a}), sin(${a}))`
  // shape 0 is a pure sine: skip the other three waveforms (a uniform branch, so it costs nothing).
  const WAVE = (x, out) => `
          float ${out};
          { float f = fract(${x});
            if (shape == 0.0) ${out} = sin(6.2831853 * f);
            else {
              float sn = sin(6.2831853 * f);
              float tr = 1.0 - 4.0 * abs(fract(f + 0.25) - 0.5);
              float sw = 2.0 * fract(f + 0.5) - 1.0;
              float sq = f < 0.5 ? 1.0 : -1.0;
              float sh = clamp(shape, 0.0, 3.0);
              ${out} = sh < 1.0 ? mix(sn, tr, sh) : sh < 2.0 ? mix(tr, sw, sh - 1.0) : mix(sw, sq, sh - 2.0);
            } }`

  // One beam source for Lissajous figures, harmonographs and Laposky's oscillons.
  //   x = env·½(wave(fx·u + phase/2π) + wave(fx2·u + px2/2π)),  y likewise with fy, py, fy2, py2
  //   (the ½ only when that axis has a second pendulum, fx2/fy2 ≠ 0), env = e^(−damp·u),
  //   u ∈ [0, turns·(1 + 3·expo)] periods, drawn as n segments, amplitude ½·size, rotated by rot.
  // With shape 0 and fm 0 every term is a linear-phase sine (AM, the polar sweep, drive, expo and
  // the wheel included), stepped with complex rotators: no trig per segment, so oscillon(3, 2) is
  // as cheap as a plain Lissajous. Other shapes or FM build each sample from waveforms. With damping the envelope only shrinks, so a pixel stops as soon as the
  // figure is inside it, and light mode uses the closed-form mean segment length.
  // Laposky's vocabulary (general path): shape morphs the waves 0 sine → 1 triangle → 2 saw →
  // 3 square; a modulator at modf (cycles per period) gives AM depth `am` and FM `fm` (cycles);
  // circ blends XY with a polar sweep; drive is tanh distortion; expo widens the exposure over a
  // drifting phase (0 = one sharp period … 1 = a translucent sheet); wheel > 0 puts his rotating
  // R/B/G filter wheel between tube and camera (pass its rotation as a function).
  setFunction({
    name: 'oscillon',
    type: 'src',
    inputs: [
      { type: 'float', name: 'fx', default: 3.0 },
      { type: 'float', name: 'fy', default: 2.0 },
      { type: 'float', name: 'phase', default: 0.0 },
      { type: 'float', name: 'rot', default: 0.0 },
      { type: 'float', name: 'size', default: 0.9 },
      { type: 'float', name: 'damp', default: 0.0 },
      { type: 'float', name: 'turns', default: 1.0 },
      { type: 'float', name: 'fx2', default: 0.0 },
      { type: 'float', name: 'fy2', default: 0.0 },
      { type: 'float', name: 'px2', default: 0.0 },
      { type: 'float', name: 'py2', default: 0.0 },
      { type: 'float', name: 'py', default: 0.0 },
      { type: 'float', name: 'shape', default: 0.0 },
      { type: 'float', name: 'modf', default: 0.0 },
      { type: 'float', name: 'am', default: 0.0 },
      { type: 'float', name: 'fm', default: 0.0 },
      { type: 'float', name: 'circ', default: 0.0 },
      { type: 'float', name: 'drive', default: 0.0 },
      { type: 'float', name: 'expo', default: 0.0 },
      { type: 'float', name: 'wheel', default: 0.0 },
      { type: 'float', name: 'n', default: 256 },
      { type: 'float', name: 'beam', default: 1.5 },
      { type: 'float', name: 'dwell', default: 1.0 },
      { type: 'float', name: 'gain', default: 0.6 },
      { type: 'float', name: 'cx', default: 0.5 },
      { type: 'float', name: 'cy', default: 0.5 },
    ],
    glsl: BEAM_HEAD + `
      float TAU = 6.2831853;
      float N = clamp(floor(n), 2.0, 2048.0);
      float T = max(turns, 0.0) * (1.0 + 3.0 * expo);   // exposure length in periods
      float du = T / N;
      float A = 0.5 * size;
      float B = 1.42 * abs(A) * (1.0 + abs(am));        // |q| bound before damping
      if (length(p) > B + reach) return vec4(0.0, 0.0, 0.0, 1.0);
      p = vec2(cos(rot) * p.x + sin(rot) * p.y, -sin(rot) * p.x + cos(rot) * p.y);
      float hx = fx2 != 0.0 ? 1.0 : 0.0, hy = fy2 != 0.0 ? 1.0 : 0.0;   // second pendulum on?
      vec2 kxy = vec2(1.0 / (1.0 + hx), 1.0 / (1.0 + hy));
      bool fade = damp > 0.0;
      bool needLs = dwell > 0.0 && !fade;
      float rho = length(p) - reach;
      vec3 eL = vec3(0.0), eI = vec3(0.0);
      float dn = drive > 1e-3 ? 1.0 / ((1.0 - exp(-2.0 * drive)) / (1.0 + exp(-2.0 * drive))) : 1.0;
      float hubAng = atan(p.y + 0.8, p.x + 1.1) / TAU;   // wheel hub off-screen, bottom left
      if (shape == 0.0 && fm == 0.0) {
        // Every term is a sine with a linear phase, so step each one with a complex rotator: x (whose
        // phase also drifts by 0.15·expo per period), its second pendulum, y, y's second pendulum and
        // the AM modulator. The polar sweep's angle is x's own, so its direction is z1 itself.
        vec2 w1 = ${ROTOR('TAU * (fx + 0.15 * expo) * du')}, w2 = ${ROTOR('TAU * fx2 * du')};
        vec2 w3 = ${ROTOR('TAU * fy * du')}, w4 = ${ROTOR('TAU * fy2 * du')}, wm = ${ROTOR('TAU * modf * du')};
        vec2 z1 = ${ROTOR('phase')}, z2 = ${ROTOR('px2')}, z3 = ${ROTOR('py')}, z4 = ${ROTOR('py2')}, zm = vec2(1.0, 0.0);
        float decay = exp(-damp * du), env = 1.0;
        vec2 q0 = vec2(0.0);
        for (int k = 0; k <= 2048; k++) {
          if (float(k) > N) break;
          if (k > 0) {
            ${ROT('z1', 'w1')} ${ROT('z2', 'w2')} ${ROT('z3', 'w3')} ${ROT('z4', 'w4')} ${ROT('zm', 'wm')}
            env *= decay;
            if (fade && B * env < rho) break;            // the figure is now inside this pixel
          }
          float wy = kxy.y * (z3.y + hy * z4.y), g = 1.0 + am * zm.y;
          vec2 q1 = vec2(kxy.x * (z1.y + hx * z2.y), wy) * g;
          if (circ != 0.0) q1 = mix(q1, (0.6 + 0.4 * wy * g) * z1, circ);
          q1 *= env;
          if (drive > 1e-3) {
            vec2 e2 = exp(-2.0 * drive * abs(q1));
            q1 = sign(q1) * (1.0 - e2) / (1.0 + e2) * dn;
          }
          q1 *= A;
          if (k > 0) {
            vec3 F = vec3(1.0);
            if (wheel > 0.0) {
              float sct = mod(floor(fract(hubAng - wheel - 0.02 * expo * du * float(k)) * 12.0), 3.0);
              F = sct < 0.5 ? vec3(1.0, 0.15, 0.1) : sct < 1.5 ? vec3(0.15, 0.3, 1.0) : vec3(0.1, 1.0, 0.25);
            }` + BEAM_SEG('F') + `
          }
          q0 = q1;
        }
      } else {                                           // non-sine shapes or FM: per-sample waveforms
        vec2 q0 = vec2(0.0);
        vec2 wm = ${ROTOR('TAU * modf * du')}, zm = vec2(1.0, 0.0);   // modulator: a linear-phase sine
        float decay = exp(-damp * du), env = 1.0;
        for (int k = 0; k <= 2048; k++) {
          float fk = float(k);
          if (fk > N) break;
          float uu = du * fk;                            // time in periods
          if (k > 0) { env *= decay; ${ROT('zm', 'wm')} }
          if (fade && k > 0 && B * env < rho) break;
          float ph = phase / TAU + 0.15 * expo * uu;     // phase drifts during the exposure (cycles)
          float m = zm.y;
          ` + WAVE('fx * uu + ph + fm * m', 'wx') + WAVE('fy * uu + py / TAU + fm * m', 'wy') + `
          if (hx > 0.0) {` + WAVE('fx2 * uu + px2 / TAU + fm * m', 'wx2') + `
            wx = 0.5 * (wx + wx2); }
          if (hy > 0.0) {` + WAVE('fy2 * uu + py2 / TAU + fm * m', 'wy2') + `
            wy = 0.5 * (wy + wy2); }
          vec2 q1 = vec2(wx, wy) * (1.0 + am * m);
          if (circ != 0.0) {
            float ang = TAU * (fx * uu + ph);
            q1 = mix(q1, (0.6 + 0.4 * wy * (1.0 + am * m)) * vec2(cos(ang), sin(ang)), circ);
          }
          q1 *= env;
          if (drive > 1e-3) {
            vec2 e2 = exp(-2.0 * drive * abs(q1));
            q1 = sign(q1) * (1.0 - e2) / (1.0 + e2) * dn;
          }
          q1 *= A;
          if (k > 0) {
            vec3 F = vec3(1.0);
            if (wheel > 0.0) {
              float sct = mod(floor(fract(hubAng - wheel - 0.02 * expo * uu) * 12.0), 3.0);
              F = sct < 0.5 ? vec3(1.0, 0.15, 0.1) : sct < 1.5 ? vec3(0.15, 0.3, 1.0) : vec3(0.1, 1.0, 0.25);
            }` + BEAM_SEG('F') + `
          }
          q0 = q1;
        }
      }
      // light: (mean segment length)·ΣK → 1 on a line at constant speed, > 1 where the beam slows;
      // exact (Ls/N) without damping, else RMS speed × mean envelope. ink: ΣK·ℓ → 1 along the line.
      float dk = damp * T;
      float lbar = fade ? du * A * TAU * sqrt(0.5 * (kxy.x * kxy.x * (fx * fx + hx * fx2 * fx2) + kxy.y * kxy.y * (fy * fy + hy * fy2 * fy2)))
                          * (dk > 1e-4 ? (1.0 - exp(-dk)) / dk : 1.0)
                        : Ls / N;
      return vec4(mix(eI, eL * lbar, dwell) * gain, 1.0);`,
  })

  // Phosphor / film display curve for linear beam exposure: 1 − e^(−k·E·tint).
  // Unequal tints make overexposed cores burn white with coloured halos.
  // P1 green (default) .25 1 .35 · P11 blue .3 .5 1 · P4 white 1 1 1 · amber 1 .55 .15
  setFunction({
    name: 'phosphor',
    type: 'color',
    inputs: [
      { type: 'float', name: 'k', default: 1.0 },
      { type: 'float', name: 'r', default: 0.25 },
      { type: 'float', name: 'g', default: 1.0 },
      { type: 'float', name: 'b', default: 0.35 },
    ],
    glsl: `return vec4(1.0 - exp(-k * _c0.rgb * vec3(r, g, b)), 1.0);`,
  })

  // ── Phosphor persistence (research/scan/notes/08 §2, §6) ──────────────────────
  // Feedback decay that reaches black in 8 bits: ±½-LSB noise before the store makes the
  // stored value unbiased (stochastic rounding), so trails keep fading in expectation
  // instead of freezing where one frame's loss is under half a step.
  const DITHER = `
      vec2 hc = gl_FragCoord.xy + mod(time * 60.0, 64.0) * 5.588238;
      float h = fract(52.9829189 * fract(dot(hc, vec2(0.06711056, 0.00583715))));   // interleaved gradient noise`
  setFunction({
    name: '_scaniPersist',
    type: 'color',
    inputs: [
      { type: 'sampler2D', name: 'prev', default: out0 },
      { type: 'float', name: 'kr', default: 0.9 },
      { type: 'float', name: 'kg', default: 0.9 },
      { type: 'float', name: 'kb', default: 0.9 },
      { type: 'float', name: 'floorv', default: 0.0 },
      { type: 'float', name: 'dither', default: 1.0 },
    ],
    glsl: `
      vec3 pv = texture2D(prev, gl_FragCoord.xy / resolution.xy).rgb;
      vec3 d = pv * vec3(kr, kg, kb) - floorv / 255.0 + _c0.rgb;` + DITHER + `
      return vec4(max(d + dither * (h - 0.5) / 255.0, 0.0), 1.0);`,
  })
  // Power-law (hyperbolic) phosphor, h(t) = (1 + t/τ)^(−n), stepped exactly from the stored
  // value: I' = I·(1 + (Δt/τ)·I^(1/n))^(−n). Dim pixels fade relatively slower (long skirts).
  setFunction({
    name: '_scaniHyper',
    type: 'color',
    inputs: [
      { type: 'sampler2D', name: 'prev', default: out0 },
      { type: 'float', name: 'tauR', default: 0.0015 },
      { type: 'float', name: 'tauG', default: 0.0015 },
      { type: 'float', name: 'tauB', default: 0.0015 },
      { type: 'float', name: 'nR', default: 1.0 },
      { type: 'float', name: 'nG', default: 1.0 },
      { type: 'float', name: 'nB', default: 1.0 },
      { type: 'float', name: 'dither', default: 1.0 },
      { type: 'float', name: 'enc', default: 1.0 },
      { type: 'float', name: 'dt', default: 0.0167 },
    ],
    glsl: `
      float e = max(enc, 0.1);
      vec3 nn = max(vec3(nR, nG, nB), 0.05), tt = max(vec3(tauR, tauG, tauB), 1e-5);
      vec3 I = pow(texture2D(prev, gl_FragCoord.xy / resolution.xy).rgb, vec3(e));   // decode
      // One state per spot: the step uses the brightest channel, so a coloured trail keeps its
      // hue (per-channel intensities would make dim channels linger). Per-channel τ and n still
      // let layers decay at their own rate (the P7 cascade: blue flash, yellow-green tail).
      float S = max(I.r, max(I.g, I.b));
      I = I * pow(1.0 + (dt / tt) * pow(vec3(S), 1.0 / nn), -nn) + _c0.rgb;
      vec3 q = pow(I, vec3(1.0 / e));                                                  // encode` + DITHER + `
      return vec4(max(q + dither * (h - 0.5) / 255.0, 0.0), 1.0);`,
  })

  // CRT halation (scan note 08 §2.6): light trapped by total internal reflection in the faceplate
  // returns to the phosphor at r ≥ r_c = 2t/√(n²−1) (≈ 1.79·t for glass, n = 1.5): a bright
  // spot, a dark moat, then a soft ring falling as (1 + (r/2t)²)^(−2). Taps cover r_c … 3·r_c
  // (stratified radius, golden-angle spiral, rotated per pixel and frame) and are weighted by
  // ring area × profile, so `amount` is the fraction of light that goes into the halo.
  setFunction({
    name: 'halo',
    type: 'color',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'radius', default: 0.03 },
      { type: 'float', name: 'amount', default: 0.5 },
      { type: 'float', name: 'taps', default: 16 },
    ],
    glsl: `
      vec2 st = gl_FragCoord.xy / resolution.xy;
      vec2 asp = vec2(resolution.y / resolution.x, 1.0);` + DITHER + `
      float twoT = radius * 1.118;                         // 2t = r_c·√(n²−1), n = 1.5
      float T = clamp(floor(taps), 1.0, 32.0);
      vec3 acc = vec3(0.0);
      float ws = 0.0;
      for (int i = 0; i < 32; i++) {
        float fi = float(i);
        if (fi >= T) break;
        float f = (fi + h) / T;
        float r = radius * (1.0 + 2.0 * f);
        float a = 2.3999632 * fi + 6.2831853 * h;
        float x = r / twoT;
        float w = r / ((1.0 + x * x) * (1.0 + x * x));
        vec2 q = st + r * vec2(cos(a), sin(a)) * asp;
        float inside = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);
        acc += w * inside * texture2D(tex, q).rgb;
        ws += w;
      }
      return vec4(_c0.rgb + amount * acc / ws, _c0.a);`,
  })

  // ── Camera–monitor feedback (Crutchfield 1984, research/scan/notes/12) ──────────
  // .spin: an aspect-correct similarity about (cx, cy). Built-in rotate() works in 0–1 units,
  // so on a wide canvas every rotated figure (and every feedback pass) is squashed into an
  // ellipse; spin rotates in screen-square units. zoom > 1 magnifies, like scale().
  setFunction({
    name: 'spin',
    type: 'coord',
    inputs: [
      { type: 'float', name: 'angle', default: 0.0 },
      { type: 'float', name: 'zoom', default: 1.0 },
      { type: 'float', name: 'cx', default: 0.5 },
      { type: 'float', name: 'cy', default: 0.5 },
    ],
    glsl: `
      vec2 asp = vec2(resolution.x / resolution.y, 1.0);
      vec2 d = (_st - vec2(cx, cy)) * asp;
      float cs = cos(angle), sn = sin(angle);
      d = mat2(cs, -sn, sn, cs) * d / max(zoom, 1e-4);
      return vec2(cx, cy) + d / asp;`,
  })

  // monitor: the camera's view of the screen in a feedback loop. Reads tex at the incoming
  // coordinate (so .spin/.scale/.modulate/.kaleid upstream are the camera's optics) with
  // bilinear filtering done by hand (outputs are nearest-sampled, which only permutes pixels
  // under rotation), a Gaussian focus σ over `taps` jittered points, and BLACK outside the
  // screen (src() wraps instead), with a soft bezel. This is what bounds Crutchfield's regress.
  setFunction({
    name: 'monitor',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'focus', default: 0.0015 },
      { type: 'float', name: 'taps', default: 8 },
      { type: 'float', name: 'bezel', default: 0.004 },
    ],
    glsl: `
      vec2 texel = 1.0 / resolution.xy;
      float T = clamp(floor(taps), 1.0, 16.0);
      float sg = max(focus, 1e-6);` + DITHER + `
      vec3 acc = vec3(0.0);
      float ws = 0.0;
      for (int k = 0; k < 16; k++) {
        float fk = float(k);
        if (fk >= T) break;
        float r = T > 1.5 ? 2.0 * sg * sqrt((fk + h) / T) : 0.0;   // stratified over a 2σ disc
        float a = 2.3999632 * fk + 6.2831853 * h;
        vec2 qq = _st + r * vec2(cos(a) * resolution.y / resolution.x, sin(a));
        float w = exp(-0.5 * r * r / (sg * sg));
        vec2 px = qq * resolution.xy - 0.5;${BILINEAR('c', 'tex', 'px')}
        acc += w * c;
        ws += w;
      }
      float bz = max(bezel, 1e-5);
      vec2 m = smoothstep(vec2(0.0), vec2(bz), _st) * smoothstep(vec2(0.0), vec2(bz), 1.0 - _st);
      return vec4(acc / ws * m.x * m.y, 1.0);`,
  })

  // .vidicon: the camera tube's storage terms (Crutchfield eq. 4) added to the incoming light
  // (the chain): lag·prev + leak·(Gaussian σ blur of prev), stochastically rounded like
  // .persist so trails reach black in 8 bits. Separates decay (lag), diffusion (leak) and
  // gain (upstream .color()), which plain feedback merges. leak 0 = .persist(prev, lag).
  setFunction({
    name: 'vidicon',
    type: 'color',
    inputs: [
      { type: 'sampler2D', name: 'prev', default: out0 },
      { type: 'float', name: 'lag', default: 0.25 },
      { type: 'float', name: 'leak', default: 0.08 },
      { type: 'float', name: 'sigma', default: 0.002 },
      { type: 'float', name: 'dither', default: 1.0 },
    ],
    glsl: `
      vec2 st = gl_FragCoord.xy / resolution.xy;
      vec2 sx = vec2(resolution.y / resolution.x, 1.0) * sigma;   // σ in height units, aspect-correct
      vec3 old = texture2D(prev, st).rgb;
      vec3 g = vec3(0.0);
      float ws = 0.0;
      for (int j = -2; j <= 2; j++) {
        for (int i = -2; i <= 2; i++) {
          vec2 o = vec2(float(i), float(j));                       // 5×5 taps over ±2σ
          float w = exp(-0.5 * dot(o, o));
          g += w * texture2D(prev, st + o * sx).rgb;
          ws += w;
        }
      }
      vec3 v = lag * old + leak * g / ws + _c0.rgb;` + DITHER + `
      return vec4(max(v + dither * (h - 0.5) / 255.0, 0.0), 1.0);`,
  })

  // .tube: the response curve the feedback equations leave out (scan note 12 §6.3): the camera's
  // I^γ, the monitor's contrast (about mid-grey) and brightness, inversion s = −1 about the
  // bias, and a soft ceiling: values above `knee` approach 1 exponentially instead of clipping.
  // The nonlinearity of a loop becomes a control rather than an accident of the 8-bit clamp.
  setFunction({
    name: 'tube',
    type: 'color',
    inputs: [
      { type: 'float', name: 'gamma', default: 0.75 },
      { type: 'float', name: 'knee', default: 0.85 },
      { type: 'float', name: 'contrast', default: 1.0 },
      { type: 'float', name: 'bright', default: 0.0 },
      { type: 'float', name: 'invert', default: 0.0 },
    ],
    glsl: `
      vec3 x = pow(clamp(_c0.rgb, 0.0, 1.0), vec3(max(gamma, 0.01)));
      x = (x - 0.5) * contrast + 0.5 + bright;
      x = mix(x, 1.0 - x, clamp(invert, 0.0, 1.0));
      float kn = clamp(knee, 0.0, 0.999);
      vec3 over = max(x - kn, 0.0);
      x = min(x, vec3(kn)) + (1.0 - kn) * (1.0 - exp(-over / (1.0 - kn)));
      return vec4(max(x, 0.0), _c0.a);`,
  })

  // .grain: zero-mean white noise, standard deviation `amount`, new every pixel and frame
  // (Crutchfield's ≈ 1% floor). In a loop it seeds bursts from a black screen and breaks the
  // exact cycles an 8-bit map can lock into. mono 1 = the same value in r, g, b (luma grain).
  setFunction({
    name: 'grain',
    type: 'color',
    inputs: [
      { type: 'float', name: 'amount', default: 0.01 },
      { type: 'float', name: 'seed', default: 0.0 },
      { type: 'float', name: 'mono', default: 0.0 },
    ],
    glsl: `
      vec2 hc = gl_FragCoord.xy + vec2(mod(time * 60.0, 997.0) * 7.31, seed * 13.7);
      vec3 h3 = fract(vec3(hc.xyx) * vec3(0.1031, 0.1030, 0.0973));          // hash33 (Hoskins), no sin():
      h3 += dot(h3, h3.yxz + 33.33);                                         // independent per channel
      h3 = fract((h3.xxy + h3.yxx) * h3.zyx);
      h3 = mix(h3, vec3(h3.x), clamp(mono, 0.0, 1.0));
      return vec4(_c0.rgb + amount * 3.4641016 * (h3 - 0.5), _c0.a);`,   // uniform on ±√3·amount: σ = amount
  })

  // .lightAlpha: light → coverage, for laying a light figure over a scene. Alpha = the brightest
  // channel L, colour = rgb / L, so bg.layer(fig.lightAlpha()) = bg·(1 − L) + fig: the figure's
  // light lands on the scene and dark parts are see-through. (Light sources here output alpha 1,
  // so plain .layer() would replace the scene with black.) Use it as .layer()'s argument.
  setFunction({
    name: 'lightAlpha',
    type: 'color',
    inputs: [],
    glsl: `
      float L = max(_c0.r, max(_c0.g, _c0.b));
      return vec4(L > 1e-5 ? clamp(_c0.rgb / L, 0.0, 1.0) : vec3(0.0), clamp(L, 0.0, 1.0));`,
  })

  // ── Lattice dynamics (Crutchfield §5 / scan note 12 §6.5–6.8) ─────────────────
  // .diffuse: adds D·∇²tex (5-point Laplacian in pixel units) read at the screen position: the
  // σ∇² term of the feedback equations. Stable for 0 ≤ D ≤ 0.25 per pass; one pass spreads like
  // a Gaussian of variance 2D px² per axis. D < 0 sharpens (anti-diffusion: bound it with a clamp
  // or .tube). Usually tex is the loop's own output: src(o0).….diffuse(o0, 0.1).out(o0).
  setFunction({
    name: 'diffuse',
    type: 'color',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'D', default: 0.1 },
    ],
    glsl: `
      vec2 st = gl_FragCoord.xy / resolution.xy, e = 1.0 / resolution.xy;
      vec3 c = texture2D(tex, st).rgb;
      vec3 lap = texture2D(tex, st + vec2(e.x, 0.0)).rgb + texture2D(tex, st - vec2(e.x, 0.0)).rgb
               + texture2D(tex, st + vec2(0.0, e.y)).rgb + texture2D(tex, st - vec2(0.0, e.y)).rgb - 4.0 * c;
      return vec4(_c0.rgb + D * lap, _c0.a);`,
  })

  // One-step maps of a value x in 0…1, run `steps` times on each channel (a fraction of a step is
  // blended in, so steps can be swept). luma 1 runs the map on the brightness only and puts the change
  // back as Y in YIQ, so the picture keeps its colours. each = GLSL that maps vec3 x to vec3 y;
  // out = GLSL applied to the result.
  const MAP_INPUTS = [
    { type: 'float', name: 'steps', default: 1 },
    { type: 'float', name: 'luma', default: 0 },
  ]
  const MAP_BODY = (first, each, out = '') => `
      float lm = clamp(luma, 0.0, 1.0), Y = dot(_c0.rgb, ${LUMA}), n = clamp(steps, 0.0, 8.0);
      vec3 src = lm > 0.0 ? mix(_c0.rgb, vec3(Y), lm) : _c0.rgb, x = ${first};
      for (int i = 0; i < 8; i++) {
        float k = n - float(i);
        if (k <= 0.0) break;
        vec3 y = ${each};
        x = k >= 1.0 ? y : mix(x, y, k);
      }${out}
      return vec4(lm > 0.0 ? mix(x, _c0.rgb + x - src, lm) : x, _c0.a);`

  // .logistic: the logistic map x' = r·x·(1 − x). Iterated (by steps, or by a feedback loop) it goes
  // through the period-doubling cascade to chaos as r runs 3 → 3.57 → 4. .logisticBy(cv, r0, r1) takes
  // r per pixel, r = mix(r0, r1, cv.r): with a ramp as cv, every column runs its own r and the screen
  // is the parameter axis (a lattice of maps).
  // 8 bits make any orbit eventually periodic: add .grain(0.002) to keep chaos chaotic.
  setFunction({
    name: 'logistic',
    type: 'color',
    inputs: [{ type: 'float', name: 'r', default: 3.7 }, ...MAP_INPUTS],
    glsl: MAP_BODY('clamp(src, 0.0, 1.0)', 'r * x * (1.0 - x)'),
  })
  setFunction({
    name: 'logisticBy',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'r0', default: 2.8 },
      { type: 'float', name: 'r1', default: 4.0 },
      ...MAP_INPUTS,
    ],
    glsl: `
      float rr = mix(r0, r1, _c1.r);` + MAP_BODY('clamp(src, 0.0, 1.0)', 'rr * x * (1.0 - x)'),
  })

  // .circleMap: the sine circle map θ' = θ + Ω − (K/2π)·sin 2πθ (mod 1), the "circle lattice" twin of
  // logistic. K < 1: mode-locking in Arnold tongues around every rational Ω; K > 1: chaos.
  // .circleMapBy(cv, K0, K1, w0, w1): Ω = mix(w0, w1, cv.r) and K = mix(K0, K1, cv.g), so gradient(0)
  // as cv lays out the (Ω, K) plane. wave 1 shows ½ − ½cos 2πθ instead of θ: θ = 0 and 1 are the same
  // phase, so the edge where θ wraps disappears. Keep wave 0 in a loop, which needs θ itself.
  const CIRCLE_BODY = MAP_BODY('src', 'fract(x + W - (KK / 6.2831853) * sin(6.2831853 * x))', `
      if (wave > 0.0) x = mix(x, 0.5 - 0.5 * cos(6.2831853 * x), min(wave, 1.0));`)
  const CIRCLE_INPUTS = [...MAP_INPUTS, { type: 'float', name: 'wave', default: 0 }]
  setFunction({
    name: 'circleMap',
    type: 'color',
    inputs: [
      { type: 'float', name: 'K', default: 1.0 },
      { type: 'float', name: 'omega', default: 0.3 },
      ...CIRCLE_INPUTS,
    ],
    glsl: `
      float KK = K, W = omega;` + CIRCLE_BODY,
  })
  setFunction({
    name: 'circleMapBy',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'K0', default: 0.0 },
      { type: 'float', name: 'K1', default: 1.0 },
      { type: 'float', name: 'w0', default: 0.0 },
      { type: 'float', name: 'w1', default: 1.0 },
      ...CIRCLE_INPUTS,
    ],
    glsl: `
      float W = mix(w0, w1, _c1.r), KK = mix(K0, K1, _c1.g);` + CIRCLE_BODY,
  })

  // columnHist: a histogram of the values in each column of tex, drawn up the column (value 1 at
  // the top): for output pixel (x, y), sum over K rows of tex at x of a Gaussian (σ = sigma) of
  // (luma − (1 − y)). With x as a parameter axis (logisticBy over a ramp) it is a bifurcation
  // diagram: fixed points are single lines, cycles are 2, 4, 8… lines, chaos fills a band.
  // On video it is a waveform monitor: mode 0 luma · 1 r, g, b overlaid · 2 r, g, b side by side (a
  // parade) · 3 the luma trace painted in the picture's own colours. grat = brightness of the scale.
  setFunction({
    name: 'columnHist',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'K', default: 64 },
      { type: 'float', name: 'sigma', default: 0.004 },
      { type: 'float', name: 'gain', default: 4 },
      { type: 'float', name: 'mode', default: 0 },
      { type: 'float', name: 'grat', default: 0 },
    ],
    glsl: `
      float Kc = clamp(floor(K), 1.0, 128.0);
      float v0 = 1.0 - _st.y, sg = max(sigma, 1e-4);
      bool rgb = mode > 0.5 && mode < 2.5, parade = mode > 1.5 && mode < 2.5, paint = mode > 2.5;
      float x3 = _st.x * 3.0;
      float sx = parade ? fract(x3) : _st.x;
      vec3 acc = vec3(0.0), hue = vec3(0.0);
      for (int k = 0; k < 128; k++) {
        float fk = float(k);
        if (fk >= Kc) break;
        vec3 c = texture2D(tex, vec2(sx, (fk + 0.5) / Kc)).rgb;
        vec3 d = ((rgb ? c : vec3(dot(c, ${LUMA}))) - v0) / sg;
        vec3 w = exp(-0.5 * d * d);
        acc += w;
        hue += w * c;
      }
      vec3 o = 1.0 - exp(-acc * gain / Kc);
      if (parade) o = x3 < 1.0 ? o.r * vec3(1.0, 0.2, 0.2) : x3 < 2.0 ? o.g * vec3(0.2, 1.0, 0.2) : o.b * vec3(0.3, 0.45, 1.0);
      if (paint) { vec3 h = hue / max(acc, 1e-5); o *= h / max(max(h.r, max(h.g, h.b)), 0.05); }
      float g4 = abs(fract(v0 * 4.0 + 0.5) - 0.5) * resolution.y / 4.0;       // lines at 0, 25 … 100 %
      return vec4(o + grat * (1.0 - smoothstep(0.5, 1.5, g4)), 1.0);`,
  })

  // .unwrap: polar → rectangular about (cx, cy). Output x is the angle θ = 2π·turns·x (from the +x
  // axis, clockwise as displayed because y = 0 is the top), output y the radius mix(r0, r1, y) in
  // height units; the x offset is divided by the aspect so rings stay round (as .spin). A ring of a
  // rotating loop becomes a row whose content moves sideways: the pseudo-time probes of
  // research/scan/notes/12 §6.7. .wrap is its exact inverse with the same arguments (rows → rings).
  const POLAR_INPUTS = () => [
    { type: 'float', name: 'cx', default: 0.5 },
    { type: 'float', name: 'cy', default: 0.5 },
    { type: 'float', name: 'r0', default: 0.0 },
    { type: 'float', name: 'r1', default: 0.5 },
    { type: 'float', name: 'turns', default: 1.0 },
  ]
  setFunction({
    name: 'unwrap',
    type: 'coord',
    inputs: POLAR_INPUTS(),
    glsl: `
      float th = 6.2831853 * turns * _st.x;
      float r = mix(r0, r1, _st.y);
      return vec2(cx, cy) + r * vec2(cos(th) * resolution.y / resolution.x, sin(th));`,
  })
  setFunction({
    name: 'wrap',
    type: 'coord',
    inputs: POLAR_INPUTS(),
    glsl: `
      vec2 d = (_st - vec2(cx, cy)) * vec2(resolution.x / resolution.y, 1.0);
      float tn = abs(turns) < 1e-4 ? 1e-4 : turns;
      float dr = abs(r1 - r0) < 1e-6 ? 1e-6 : r1 - r0;
      return vec2(fract(atan(d.y, d.x) / 6.2831853) / tn, (length(d) - r0) / dr);`,
  })

  // .crosstalk: the off-diagonal colour coupling of eq. (5) (L̄, L̄′ with a unit diagonal; the decay
  // on the diagonal lives in .color/.vidicon). rg is g's share added to r, and so on. Defaults 0 = identity.
  setFunction({
    name: 'crosstalk',
    type: 'color',
    inputs: [
      { type: 'float', name: 'rg', default: 0.0 },
      { type: 'float', name: 'rb', default: 0.0 },
      { type: 'float', name: 'gr', default: 0.0 },
      { type: 'float', name: 'gb', default: 0.0 },
      { type: 'float', name: 'br', default: 0.0 },
      { type: 'float', name: 'bg', default: 0.0 },
    ],
    glsl: `
      vec3 c = _c0.rgb;
      return vec4(c.r + rg * c.g + rb * c.b, c.g + gr * c.r + gb * c.b, c.b + br * c.r + bg * c.g, _c0.a);`,
  })

  // Frame time from Hydra's clock, shared by every caller in a frame (clamped for tab stalls).
  let dtLast = null
  let dtVal = 1 / 60
  const frameDt = () => {
    const t = G.time || 0
    if (dtLast === null) dtLast = t
    if (t !== dtLast) { dtVal = Math.min(Math.max(t - dtLast, 0), 0.1); dtLast = t }
    return dtVal
  }
  // Keep factor per frame for an exponential phosphor that falls to 10% in T10 seconds.
  const keep = (T10) => () => Math.pow(10, -frameDt() / T10)
  // Decay data from scan note 08 (Tek C-50 manual; IBM US 4,231,892). Colours are by eye.
  // Power-law (tau, n) are fits to one or two published numbers: tune by look.
  const PHOSPHORS = {
    P1: { T10: 0.027, color: [0.3, 1.0, 0.35] },        // green scope, exponential
    P39: { T10: 0.13, color: [0.35, 1.0, 0.3] },        // long green (radar/arcade), 110–150 ms
    P31: { tau: 0.00016, n: 1.3, color: [0.35, 1.0, 0.5] }, // fast green, faint power-law skirt
    // P7 two-layer cascade (scan note 08 §2.4): blue-white flash (B: fast, P31-like) feeding a
    // yellow-green tail (R, G: τ 1.5 ms, n 1). excite = c_blue + η·c_yel with η = 0.5;
    // color is the tail's colour. The head's own R and G linger with the tail (approximation).
    P7: { tau: 0.0015, n: 1.0, tauB: 0.00016, nB: 1.3, color: [0.75, 1.0, 0.25], excite: [0.93, 1.2, 1.13] },
    P4: { T10: 0.06, color: [1.0, 1.0, 1.0] },          // white TV / vector (≤7% at 33 ms, hobbyist figure)
  }

  // <excitation>.persist(prev, kr, kg?, kb?, floor, dither)  →  prev·k + excitation, unbiased in 8 bits
  proto.persist = function (prev = out0, kr = 0.9, kg, kb, floorv = 0, dither = 1) {
    if (kg === undefined) kg = kr
    if (kb === undefined) kb = kg
    return this._scaniPersist(prev, kr, kg, kb, floorv, dither)
  }
  // <excitation>.hyperDecay(prev, tau, n, dither, enc)  →  power-law tail, frame-rate independent.
  // enc > 1 stores light as I^(1/enc) (like gamma) so 8 bits reach far down the faint tail;
  // the output is then that encoded value, i.e. a viewing curve (the eye's adaptation on a radar scope).
  proto.hyperDecay = function (prev = out0, tau = 0.0015, n = 1, dither = 1, enc = 1, tauG, tauB, nG, nB) {
    if (tauG === undefined) tauG = tau
    if (tauB === undefined) tauB = tauG
    if (nG === undefined) nG = n
    if (nB === undefined) nB = nG
    return this._scaniHyper(prev, tau, tauG, tauB, n, nG, nB, dither, enc, frameDt)
  }
  // <excitation>.afterglow(prev, 'P39', dither, tint)  →  persist or hyperDecay with the phosphor's data.
  // tint 1: the phosphor emits its own colour, so the excitation's luma is recoloured by it
  // (a two-layer screen gets head + η·tail colour, and its per-channel decay sorts them in time).
  proto.afterglow = function (prev = out0, type = 'P39', dither = 1, tint = 1) {
    const P = PHOSPHORS[type]
    if (!P) fail(`afterglow: unknown phosphor '${type}' (have ${Object.keys(PHOSPHORS).join(', ')})`)
    const c = P.excite || P.color
    const x = tint ? this.saturate(0).color(c[0], c[1], c[2]) : this
    if (P.T10) return x.persist(prev, keep(P.T10), undefined, undefined, 0, dither)
    return x.hyperDecay(prev, P.tau, P.n, dither, P.enc || 1, P.tau, P.tauB ?? P.tau, P.n, P.nB ?? P.n)
  }

  // ── frame history & time maps ────────────────────────────────────────────
  const state = { atlas: null, K: 0, cols: 1, rows: 1, tw: 1, th: 1, head: 0, frames: 0, output: null, hadOwnTick: false, ownTick: null }
  let copy = null

  function needRegl () {
    if (!regl || typeof regl.framebuffer !== 'function' || !regl.limits) {
      fail('timeHistory needs the regl instance (window.hydraSynth.regl or o0.regl). ' +
        'This hydra-synth build does not expose it — see hydra-synth PR #186.')
    }
    if (!copy) {
      copy = regl({
        vert: `precision highp float; attribute vec2 position; varying vec2 uv;
               void main(){ uv = position; gl_Position = vec4(2.0*position-1.0, 0.0, 1.0); }`,
        frag: `precision highp float; varying vec2 uv; uniform sampler2D s;
               void main(){ gl_FragColor = texture2D(s, uv); }`,
        attributes: { position: [[-2, 0], [0, -2], [2, 2]] },
        count: 3,
        depth: { enable: false },
        uniforms: { s: regl.prop('s') },
        framebuffer: regl.prop('fbo'),
        viewport: regl.prop('vp'),
        scissor: { enable: true, box: regl.prop('vp') },
      })
    }
  }

  function stop () {
    const o = state.output
    if (o) {
      if (state.hadOwnTick) o.tick = state.ownTick
      else delete o.tick
    }
    state.output = null
    state.ownTick = null
    state.hadOwnTick = false
  }

  function record (output = out0, opts = {}) {
    needRegl()
    if (!output || !output.fbos || typeof output.getCurrent !== 'function') {
      fail('record() expects a Hydra output such as o0')
    }
    stop()
    const K = Math.max(3, Math.floor(opts.frames || 64))
    let scale = opts.scale || 0.5
    const ow = output.fbos[0].width || (H && H.width) || 1280
    const oh = output.fbos[0].height || (H && H.height) || 720
    const cols = Math.ceil(Math.sqrt(K))
    const rows = Math.ceil(K / cols)
    const max = regl.limits.maxTextureSize
    // Shrink the tiles (not the frame count) when the atlas would exceed the GPU limit.
    const fit = Math.min(max / (cols * ow), max / (rows * oh))
    if (scale > fit) {
      console.warn(`${NAME}: ${K} frames at ${ow}x${oh}·${scale} exceed MAX_TEXTURE_SIZE ${max}; ` +
        `recording at scale ${fit.toFixed(3)} instead (pass a smaller scale or fewer frames to silence this)`)
      scale = fit
    }
    const tw = Math.max(1, Math.floor(ow * scale))
    const th = Math.max(1, Math.floor(oh * scale))
    if (state.atlas) state.atlas.destroy()
    state.atlas = regl.framebuffer({
      color: regl.texture({ width: cols * tw, height: rows * th, min: 'linear', mag: 'linear' }),
      depthStencil: false,
    })
    Object.assign(state, { K, cols, rows, tw, th, head: 0, frames: 0, output })
    state.hadOwnTick = Object.prototype.hasOwnProperty.call(output, 'tick')
    state.ownTick = state.hadOwnTick ? output.tick : null
    const base = state.ownTick || Object.getPrototypeOf(output).tick
    // Copy the output into the next atlas tile right after it renders each tick.
    output.tick = function (props) {
      base.call(this, props)
      state.head = (state.head + 1) % K
      state.frames = Math.min(state.frames + 1, K)
      const i = state.head
      copy({ s: output.getCurrent(), fbo: state.atlas, vp: { x: (i % cols) * tw, y: Math.floor(i / cols) * th, width: tw, height: th } })
    }
    return { frames: K, atlas: [cols * tw, rows * th], megabytes: +(cols * tw * rows * th * 4 / 1e6).toFixed(1) }
  }

  setFunction({
    name: '_scaniTimeMap',
    type: 'color',
    inputs: [
      { type: 'float', name: 'depth', default: 30 },
      { type: 'sampler2D', name: 'atlas', default: out0 },
      { type: 'float', name: 'head', default: 0 },
      { type: 'float', name: 'K', default: 3 },
      { type: 'float', name: 'cols', default: 1 },
      { type: 'float', name: 'rows', default: 1 },
      { type: 'float', name: 'avail', default: 0 },
      { type: 'float', name: 'tw', default: 1 },
      { type: 'float', name: 'th', default: 1 },
    ],
    glsl: `
      vec2 st = gl_FragCoord.xy / resolution.xy;
      vec2 hp = 0.5 / vec2(tw, th);
      vec2 inset = clamp(st, hp, 1.0 - hp);
      float f = clamp(_c0.r, 0.0, 1.0) * min(min(depth, avail), K - 2.0);
      float f0 = floor(f);
      float a = f - f0;
      float i0 = mod(head - f0 + K, K);
      float i1 = mod(head - f0 - 1.0 + K, K);
      vec2 g = vec2(cols, rows);
      vec4 c0 = texture2D(atlas, (vec2(mod(i0, cols), floor(i0 / cols)) + inset) / g);
      vec4 c1 = texture2D(atlas, (vec2(mod(i1, cols), floor(i1 / cols)) + inset) / g);
      return mix(c0, c1, a);
    `,
  })

  const atlasTex = { getTexture: () => (state.atlas || out0.getTexture()) }
  proto.timeMap = function (depth = 30) {
    if (!state.atlas) console.warn(`${NAME}: .timeMap() before timeHistory.record(...) — showing o0 until recording starts`)
    return this._scaniTimeMap(depth, atlasTex,
      () => state.head, () => Math.max(state.K, 3), () => state.cols, () => state.rows,
      () => Math.max(state.frames - 1, 0), () => state.tw, () => state.th)
  }

  // Chronophotography (research/scan/notes/11 §1): K exposures `every` frames apart from the recorded
  // history, optionally shifted by (dx, dy) per exposure (Marey's moving plate). The chain's RED
  // channel scales the interval per pixel (solid(1) = uniform strobe; any chain = a strobe map).
  // mode 0 plate: the current frame plus only what was BRIGHTER in each past exposure, so a static
  //               background doesn't fog (Marey's dark-ground condition, done as a key)
  // mode 1 mean:  weighted average of the exposures (a box long exposure)
  // mode 2 lighten: per-channel max (light-painting style, never saturates)
  setFunction({
    name: '_scaniChrono',
    type: 'color',
    inputs: [
      { type: 'float', name: 'K', default: 8 },
      { type: 'float', name: 'every', default: 4 },
      { type: 'float', name: 'decay', default: 0.85 },
      { type: 'float', name: 'dx', default: 0 },
      { type: 'float', name: 'dy', default: 0 },
      { type: 'float', name: 'mode', default: 0 },
      { type: 'sampler2D', name: 'atlas', default: out0 },
      { type: 'float', name: 'head', default: 0 },
      { type: 'float', name: 'Kh', default: 3 },
      { type: 'float', name: 'cols', default: 1 },
      { type: 'float', name: 'rows', default: 1 },
      { type: 'float', name: 'avail', default: 0 },
      { type: 'float', name: 'tw', default: 1 },
      { type: 'float', name: 'th', default: 1 },
    ],
    glsl: `
      vec2 st = gl_FragCoord.xy / resolution.xy;
      vec2 hp = 0.5 / vec2(tw, th);
      vec2 g = vec2(cols, rows);
      float lim = min(avail, Kh - 2.0);
      float step_ = max(every, 0.0) * max(_c0.r, 0.0);
      vec3 now = vec3(0.0), acc = vec3(0.0);
      float ws = 0.0, w = 1.0;
      for (int k = 0; k < 32; k++) {
        float fk = float(k);
        if (fk >= K) break;
        float f = fk * step_;
        if (f > lim) break;
        float f0 = floor(f), a = f - f0;
        vec2 q = st - fk * vec2(dx, dy);
        float inside = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);
        vec2 qi = clamp(q, hp, 1.0 - hp);
        float i0 = mod(head - f0 + Kh, Kh), i1 = mod(head - f0 - 1.0 + Kh, Kh);
        vec3 v = mix(texture2D(atlas, (vec2(mod(i0, cols), floor(i0 / cols)) + qi) / g).rgb,
                     texture2D(atlas, (vec2(mod(i1, cols), floor(i1 / cols)) + qi) / g).rgb, a) * inside;
        if (k == 0) now = v;
        if (mode < 0.5) acc += k == 0 ? v : w * max(v - now, 0.0);
        else if (mode < 1.5) acc += w * v;
        else acc = max(acc, w * v);
        ws += w;
        w *= decay;
      }
      if (mode > 0.5 && mode < 1.5) acc /= max(ws, 1e-4);
      return vec4(acc, 1.0);
    `,
  })

  // <chain>.chrono(K, every, decay, dx, dy, mode): needs timeHistory.record(...) first.
  // Reads at the screen position: upstream transforms shape the strobe map, not the lookup.
  proto.chrono = function (K = 8, every = 4, decay = 0.85, dx = 0, dy = 0, mode = 0) {
    if (!state.atlas) console.warn(`${NAME}: .chrono() before timeHistory.record(...) — showing o0 until recording starts`)
    return this._scaniChrono(K, every, decay, dx, dy, mode, atlasTex,
      () => state.head, () => Math.max(state.K, 3), () => state.cols, () => state.rows,
      () => Math.max(state.frames - 1, 0), () => state.tw, () => state.th)
  }

  // ═══ Part 3: modular operators ═════════════════════════════════════════════

  // T(x) = 1 − |1 − 2·fract(x)| applied to vec3 x (shared by fold and foldBy)
  const FOLD_BODY = `
      vec3 x;
      if (spread > 0.5) {
        float l = dot(_c0.rgb, ${LUMA});
        x = l * f * vec3(1.0, 0.5, 0.25) + ph;
      } else {
        x = _c0.rgb * f + ph;
      }
      return vec4(1.0 - abs(1.0 - 2.0 * fract(x)), _c0.a);`

  setFunction({
    name: 'fold',
    type: 'color',
    inputs: [
      { type: 'float', name: 'freq', default: 4 },
      { type: 'float', name: 'phase', default: 0 },
      { type: 'float', name: 'spread', default: 0 },
    ],
    glsl: `
      float f = freq, ph = phase;` + FOLD_BODY,
  })

  setFunction({
    name: 'foldBy',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'depth', default: 0.5 },
      { type: 'float', name: 'freq', default: 4 },
      { type: 'float', name: 'fm', default: 0 },
      { type: 'float', name: 'spread', default: 0 },
    ],
    glsl: `
      float cv = dot(_c1.rgb, ${LUMA});
      float ph = depth * (cv - 0.5);
      float f = freq * (1.0 + fm * (2.0 * cv - 1.0));` + FOLD_BODY,
  })

  // ─── scanOsc ──────────────────────────────────────────────────────────────
  // The src shader takes the free-running crawl as a uniform (crawl, in cycles, already
  // wrapped to [0,1)), so GLSL never multiplies by a growing frame count.
  setFunction({
    name: '_euroScanOsc',
    type: 'src',
    inputs: [
      { type: 'float', name: 'freq', default: 8 },
      { type: 'float', name: 'lines', default: 0 },
      { type: 'float', name: 'lock', default: 0 },
      { type: 'float', name: 'shape', default: 0 },
      { type: 'float', name: 'crawl', default: 0 },
    ],
    glsl: `
      float N = lines > 0.5 ? floor(lines) : resolution.y;
      float L = floor(_st.y * N);                  // scan line index from the top (Hydra's _st.y is 0 at the top)
      float ph;
      if (lock > 0.5 && lock < 1.5) ph = freq * _st.x;
      else {
        // fract(freq·L) first: keeps the integer part out of fp32
        ph = fract(fract(freq) * L) + freq * _st.x;
        if (lock < 0.5) ph += crawl;
      }
      ph = fract(ph);${WAVEFORM}
      return vec4(vec3(w), 1.0);`,
  })

  G.scanOsc = (freq = 8, lines = 0, lock = 0, shape = 0, fps = 60) => {
    // fract(freq·N) is the drift per frame; fract(drift·frame) in float64 stays exact.
    const crawl = () => {
      const f = val(freq), n = val(lines), N = n > 0.5 ? Math.floor(n) : G.height
      return fract(fract(f * N) * Math.floor(val(fps) * G.time))
    }
    return G._euroScanOsc(freq, lines, lock, shape, crawl)
  }

  // ─── resetOsc (oscillator reset by an image) ────────────────────
  setFunction({
    name: 'resetOsc',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'freq', default: 20 },
      { type: 'float', name: 'th', default: 0.5 },
      { type: 'float', name: 'taps', default: 32 },
      { type: 'float', name: 'shape', default: 0 },
      { type: 'float', name: 'gate', default: 0 },
    ],
    glsl: `
      const vec3 LW = ${LUMA};
      float K = clamp(floor(taps), 1.0, 64.0);
      float dx = max(_st.x / K, 1.0 / resolution.x);
      float here = dot(texture2D(tex, _st).rgb, LW);
      float prev = here, dist = _st.x;       // no edge: reset at the line start (H-locked)
      for (int k = 1; k <= 64; k++) {
        if (float(k) > K || float(k) * dx > _st.x + 1e-6) break;
        float x1 = _st.x - float(k) * dx;
        float l = dot(texture2D(tex, vec2(x1, _st.y)).rgb, LW);
        if (l < th && prev >= th) {
          // the crossing is in [x1, x1 + dx]: below th at a, at/above th at b. Bisect.
          float a = x1, b = x1 + dx;
          for (int j = 0; j < 6; j++) {
            float m = 0.5 * (a + b);
            if (dot(texture2D(tex, vec2(m, _st.y)).rgb, LW) < th) a = m; else b = m;
          }
          dist = _st.x - 0.5 * (a + b);
          break;
        }
        prev = l;
      }
      float ph = fract(freq * dist);${WAVEFORM}
      if (gate > 0.5 && here >= th) w = 0.0;
      return vec4(vec3(w), 1.0);`,
  })

  // ─── scanFilter (Contour / Curtain) ───────────────────────────────────────
  setFunction({
    name: 'scanFilter',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'width', default: 0.02 },
      { type: 'float', name: 'depth', default: 1 },
      { type: 'float', name: 'edge', default: 1 },
      { type: 'float', name: 'dry', default: 1 },
      { type: 'float', name: 'taps', default: 12 },
      { type: 'float', name: 'vertical', default: 0 },
    ],
    glsl: `
      // "earlier on the beam": left along the line, or up (Hydra's _st.y is 0 at the top)
      vec2 dir = vertical > 0.5 ? vec2(0.0, -1.0) : vec2(-1.0, 0.0);${CAUSAL_LP('dir')}
      vec3 hp = x0.rgb - acc / ws;
      vec3 e = edge < 0.5 ? hp : edge < 1.5 ? abs(hp) : edge < 2.5 ? max(hp, 0.0) : max(-hp, 0.0);
      return vec4(dry * x0.rgb + depth * e, x0.a);`,
  })

  // ─── key / keyBy ──────────────────────────────────────────────────────────
  const KEY_BODY = `
      float x = dot(_c0.rgb, ${LUMA});
      float kr = 0.5 + gain * (x - t);
      float k = outline > 0.5 ? clamp(1.0 - abs(kr - 1.0), 0.0, 1.0) : clamp(kr, 0.0, 1.0);
      return vec4(k);`

  setFunction({
    name: 'key',
    type: 'color',
    inputs: [
      { type: 'float', name: 'th', default: 0.5 },
      { type: 'float', name: 'gain', default: 8 },
      { type: 'float', name: 'outline', default: 0 },
    ],
    glsl: `
      float t = th;` + KEY_BODY,
  })

  setFunction({
    name: 'keyBy',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'th', default: 0.5 },
      { type: 'float', name: 'gain', default: 8 },
      { type: 'float', name: 'depth', default: 0.5 },
      { type: 'float', name: 'outline', default: 0 },
    ],
    glsl: `
      float t = th + depth * (dot(_c1.rgb, ${LUMA}) - 0.5);` + KEY_BODY,
  })

  // ─── hv / logic (analog logic) ────────────────────────────────────────────────────
  setFunction({
    name: 'hv',
    type: 'color',
    inputs: [
      { type: 'float', name: 'mode', default: 0 },
      { type: 'float', name: 'curve', default: 1 },
      { type: 'float', name: 'pair', default: 0 },
    ],
    glsl: `
      vec2 s = pair < 0.5 ? _c0.rg : pair < 1.5 ? _c0.gb : _c0.rb;
      vec2 p = pow(abs(2.0 * s - 1.0), vec2(max(curve, 0.01)));
      float o = mode < 0.5 ? 0.5 * (p.x + p.y)
              : mode < 1.5 ? min(p.x, p.y)
              : mode < 2.5 ? max(p.x, p.y)
              : abs(p.x - p.y);
      return vec4(vec3(o), 1.0);`,
  })

  setFunction({
    name: 'logic',
    type: 'combine',
    inputs: [{ type: 'float', name: 'mode', default: 1 }],
    glsl: `
      vec3 a = _c0.rgb, b = _c1.rgb;
      vec3 avg = 0.5 * (a + b), mn = min(a, b), xr = abs(a - b), df = 0.5 * (a - b) + 0.5;
      vec3 o = mode < 0.5 ? avg
             : mode < 1.5 ? mn
             : mode < 2.5 ? max(a, b)
             : mode < 3.5 ? xr
             : mode < 4.5 ? df
             : vec3((avg.r + df.r + mn.r) / 3.0, (avg.g + mn.g + xr.g) / 3.0, (avg.b + df.b + xr.b) / 3.0);
      return vec4(o, max(_c0.a, _c1.a));`,
  })

  // ─── ramps (ramp generator + angle) ───────────────────────────────────────
  setFunction({
    name: 'ramps',
    type: 'src',
    inputs: [
      { type: 'float', name: 'mirror', default: 0 },
      { type: 'float', name: 'curve', default: 1 },
      { type: 'float', name: 'angle', default: 45 },
      { type: 'float', name: 'edge', default: 0 },
      { type: 'float', name: 'x', default: 0 },
      { type: 'float', name: 'y', default: 0 },
    ],
    glsl: `
      vec2 p = _st + vec2(x, y);
      vec2 w = edge < 0.5 ? fract(p) : edge < 1.5 ? 1.0 - abs(1.0 - mod(p, 2.0)) : clamp(p, 0.0, 1.0);
      float inside = edge > 1.5 ? step(0.0, p.x) * step(p.x, 1.0) * step(0.0, p.y) * step(p.y, 1.0) : 1.0;
      if (mirror > 0.5) w.x = 1.0 - abs(1.0 - 2.0 * w.x);
      if (mirror > 1.5) w.y = 1.0 - abs(1.0 - 2.0 * w.y);
      w = pow(w, vec2(max(curve, 0.01)));
      float a = mod(angle, 360.0) / 90.0, q = floor(a), t = a - q;
      vec4 P = vec4(w.x, w.y, 1.0 - w.x, 1.0 - w.y);   // H, V, ~H, ~V (Angles' A B C D)
      float m0 = q < 0.5 ? P.x : q < 1.5 ? P.y : q < 2.5 ? P.z : P.w;
      float m1 = q < 0.5 ? P.y : q < 1.5 ? P.z : q < 2.5 ? P.w : P.x;
      return vec4(vec3(w, mix(m0, m1, t)) * inside, 1.0);`,
  })

  // ─── remap / polar ────────────────────────────────────────────────────────
  setFunction({
    name: 'remap',
    type: 'combineCoord',
    inputs: [{ type: 'float', name: 'amount', default: 1 }],
    glsl: `
      return mix(_st, _c0.rg, amount);`,
  })

  setFunction({
    name: 'polar',
    type: 'color',
    inputs: [
      { type: 'float', name: 'dir', default: 0 },
      { type: 'float', name: 'cx', default: 0.5 },
      { type: 'float', name: 'cy', default: 0.5 },
    ],
    glsl: `
      if (dir < 0.5) {
        vec2 p = _c0.rg - vec2(cx, cy);
        return vec4(2.0 * length(p), atan(p.y, p.x) / 6.2831853 + 0.5, _c0.b, _c0.a);
      }
      float a = (_c0.g - 0.5) * 6.2831853;
      return vec4(vec2(cx, cy) + 0.5 * _c0.r * vec2(cos(a), sin(a)), _c0.b, _c0.a);`,
  })

  // ─── ribbons (Ribbons + Octal sequencer) ──────────────────────────────────
  setFunction({
    name: 'ribbons',
    type: 'color',
    inputs: [
      { type: 'float', name: 'lo', default: 0 },
      { type: 'float', name: 'hi', default: 1 },
      { type: 'float', name: 'rot', default: 0 },
      { type: 'float', name: 'soft', default: 0 },
    ],
    glsl: `
      float l = dot(_c0.rgb, ${LUMA});
      float u = clamp((l - lo) / max(hi - lo, 1e-4), 0.0, 0.99999) * 8.0;
      float q = floor(u), f = u - q;
      float a = mod(q + floor(rot), 8.0), b = mod(a + 1.0, 8.0);
      vec3 b0 = vec3(floor(a / 4.0), mod(floor(a / 2.0), 2.0), mod(a, 2.0));
      vec3 b1 = vec3(floor(b / 4.0), mod(floor(b / 2.0), 2.0), mod(b, 2.0));
      vec3 c = soft > 0.0 ? mix(b0, b1, smoothstep(1.0 - soft, 1.0, f)) : b0;
      return vec4(c, step(lo, l) * step(l, hi));`,
  })

  // ─── YIQ (colour processor) ─────────────────────────────────────────────────────────
  // TO_IQ / FROM_IQ: the shared NTSC pair
  setFunction({
    name: 'toYIQ',
    type: 'color',
    inputs: [],
    glsl: TO_IQ + `
      return vec4(Y, iq + 0.5, _c0.a);`,
  })

  setFunction({
    name: 'fromYIQ',
    type: 'color',
    inputs: [],
    glsl: `
      float Y = _c0.r, I = _c0.g - 0.5, Q = _c0.b - 0.5;
      return vec4(${FROM_IQ('Y', 'I', 'Q')}, _c0.a);`,
  })

  setFunction({
    name: 'iq',
    type: 'color',
    inputs: [
      { type: 'float', name: 'turn', default: 0 },
      { type: 'float', name: 'sat', default: 1 },
      { type: 'float', name: 'di', default: 0 },
      { type: 'float', name: 'dq', default: 0 },
    ],
    glsl: TO_IQ + `
      float a = 6.2831853 * turn, ca = cos(a), sa = sin(a);
      iq = sat * vec2(ca * iq.x - sa * iq.y, sa * iq.x + ca * iq.y) + vec2(di, dq);
      return vec4(${FROM_IQ('Y', 'iq.x', 'iq.y')}, _c0.a);`,
  })

  // ─── chromaKey (polar chroma key) ─────────────────────────────────────────────
  setFunction({
    name: 'chromaKey',
    type: 'color',
    inputs: [
      { type: 'float', name: 'i0', default: -0.274 },
      { type: 'float', name: 'q0', default: -0.523 },
      { type: 'float', name: 'size', default: 0.2 },
      { type: 'float', name: 'fringe', default: 0.1 },
    ],
    glsl: TO_IQ + `
      vec2 d = abs(iq - vec2(i0, q0));
      float k = clamp((size - max(d.x, d.y)) / max(fringe, 1e-3) + 0.5, 0.0, 1.0);
      return vec4(c, _c0.a * (1.0 - k));`,
  })

  const iqOf = (r, g, b) => [0.596 * r - 0.274 * g - 0.322 * b, 0.211 * r - 0.523 * g + 0.312 * b]

  // ─── lumaHue (luma-to-hue colorizer) ─────────────────────────────────────
  setFunction({
    name: 'lumaHue',
    type: 'color',
    inputs: [
      { type: 'float', name: 'hue', default: 0 },
      { type: 'float', name: 'spread', default: 1 },
      { type: 'float', name: 'sat', default: 1 },
      { type: 'float', name: 'colorize', default: 0 },
    ],
    glsl: TO_IQ + `
      iq = mix(iq, vec2(Y * (1.0 - Y), 0.0), clamp(colorize, 0.0, 1.0));   // gamut-safe: black and white stay put
      float a = 6.2831853 * (hue + spread * (Y - 0.5)), ca = cos(a), sa = sin(a);
      iq = sat * vec2(ca * iq.x - sa * iq.y, sa * iq.x + ca * iq.y);
      return vec4(${FROM_IQ('Y', 'iq.x', 'iq.y')}, _c0.a);`,
  })

  // ─── compose (Porter-Duff compositor with luma or alpha keys) ─────────────
  setFunction({
    name: 'compose',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'mode', default: 3 },
      { type: 'float', name: 'key', default: 1 },
    ],
    glsl: `
      const vec3 LW = ${LUMA};
      float aA = key > 0.5 ? clamp(dot(_c0.rgb, LW), 0.0, 1.0) : _c0.a;
      float aB = key > 0.5 ? clamp(dot(_c1.rgb, LW), 0.0, 1.0) : _c1.a;
      // (F_A, F_B) for: 0 clear · 1 A · 2 B · 3 A over B · 4 B over A · 5 A in B · 6 B in A
      //                 7 A out B · 8 B out A · 9 A atop B · 10 B atop A · 11 xor
      vec2 F = mode < 0.5 ? vec2(0.0)       : mode < 1.5 ? vec2(1.0, 0.0)
             : mode < 2.5 ? vec2(0.0, 1.0)  : mode < 3.5 ? vec2(1.0, 1.0 - aA)
             : mode < 4.5 ? vec2(1.0 - aB, 1.0) : mode < 5.5 ? vec2(aB, 0.0)
             : mode < 6.5 ? vec2(0.0, aA)   : mode < 7.5 ? vec2(1.0 - aB, 0.0)
             : mode < 8.5 ? vec2(0.0, 1.0 - aA) : mode < 9.5 ? vec2(aB, 1.0 - aA)
             : mode < 10.5 ? vec2(1.0 - aB, aA) : vec2(1.0 - aB, 1.0 - aA);
      vec2 k = vec2(aA, aB) * F;
      return vec4(_c0.rgb * k.x + _c1.rgb * k.y, k.x + k.y);`,
  })

  // ─── bits / alu (3-bit digitizer, bit reorder, ALU) ───────────────────────
  // WebGL1 has no integer bit ops: bits are unpacked with floor/mod.
  setFunction({
    name: 'bits',
    type: 'color',
    inputs: [
      { type: 'float', name: 'order', default: 0 },
      { type: 'float', name: 'op', default: 0 },
      { type: 'float', name: 'mask', default: 7 },
    ],
    glsl: `
      vec3 q = floor(clamp(_c0.rgb, 0.0, 0.99999) * 8.0);
      vec3 b2 = floor(q / 4.0), b1 = mod(floor(q / 2.0), 2.0), b0 = mod(q, 2.0);
      float s = mod(floor(order), 6.0);
      vec3 B2 = b2, B1 = b1, B0 = b0;                     // 0: b2 b1 b0
      if (s > 0.5 && s < 1.5)      { B1 = b0; B0 = b1; }   // 1: b2 b0 b1
      else if (s < 2.5 && s > 1.5) { B2 = b1; B1 = b2; }   // 2: b1 b2 b0
      else if (s < 3.5 && s > 2.5) { B2 = b1; B1 = b0; B0 = b2; } // 3: b1 b0 b2
      else if (s < 4.5 && s > 3.5) { B2 = b0; B1 = b2; B0 = b1; } // 4: b0 b2 b1
      else if (s > 4.5)            { B2 = b0; B0 = b2; }   // 5: b0 b1 b2 (reversed)
      float m = mod(floor(mask), 8.0);
      float m2 = floor(m / 4.0), m1 = mod(floor(m / 2.0), 2.0), m0 = mod(m, 2.0);
      if (op > 0.5 && op < 1.5)      { B2 *= m2; B1 *= m1; B0 *= m0; }                              // AND
      else if (op > 1.5 && op < 2.5) { B2 = max(B2, m2); B1 = max(B1, m1); B0 = max(B0, m0); }      // OR
      else if (op > 2.5)             { B2 = abs(B2 - m2); B1 = abs(B1 - m1); B0 = abs(B0 - m0); }   // XOR
      return vec4((4.0 * B2 + 2.0 * B1 + B0) / 7.0, _c0.a);`,
  })

  setFunction({
    name: 'alu',
    type: 'combine',
    inputs: [{ type: 'float', name: 'op', default: 4 }],
    glsl: `
      vec3 a = floor(clamp(_c0.rgb, 0.0, 0.99999) * 8.0), b = floor(clamp(_c1.rgb, 0.0, 0.99999) * 8.0);
      vec3 o = vec3(0.0);
      if (op < 0.5) o = mod(a + b, 8.0);
      else if (op < 1.5) o = mod(a - b + 8.0, 8.0);
      else {
        for (int j = 0; j < 3; j++) {
          float p = j == 0 ? 1.0 : j == 1 ? 2.0 : 4.0;
          vec3 x = mod(floor(a / p), 2.0), y = mod(floor(b / p), 2.0);
          vec3 r = op < 2.5 ? x * y : op < 3.5 ? max(x, y) : op < 4.5 ? abs(x - y)
                 : op < 5.5 ? 1.0 - x * y : op < 6.5 ? 1.0 - max(x, y) : 1.0 - abs(x - y);
          o += r * p;
        }
      }
      return vec4(o / 7.0, max(_c0.a, _c1.a));`,
  })

  // ─── wrapShift / wrapShiftBy (comparator + ramp shifter) ──────────────────
  const WRAP_BODY = `
      vec3 x = _c0.rgb;
      vec3 k = step(vec3(s), x);
      if (logic < 0.5) return vec4(fract(x - s), _c0.a);
      if (logic > 1.5) return vec4(k, _c0.a);
      return vec4(k.r * k.g * k.b, max(k.r, max(k.g, k.b)), mod(k.r + k.g + k.b, 2.0), _c0.a);`

  setFunction({
    name: 'wrapShift',
    type: 'color',
    inputs: [
      { type: 'float', name: 'shift', default: 0.5 },
      { type: 'float', name: 'logic', default: 0 },
    ],
    glsl: `
      float s = shift;` + WRAP_BODY,
  })

  setFunction({
    name: 'wrapShiftBy',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'shift', default: 0.5 },
      { type: 'float', name: 'depth', default: 0.5 },
      { type: 'float', name: 'logic', default: 0 },
    ],
    glsl: `
      float s = shift + depth * (dot(_c1.rgb, ${LUMA}) - 0.5);` + WRAP_BODY,
  })

  // ─── lineScramble / lineScrambleColor (pay-TV line scrambling) ────────────
  // Both hash the same scan-line index, so the coord and colour halves always agree.
  const LINE_HASH = (y) => `
      float N = lines > 0.5 ? floor(lines) : resolution.y;
      float L = floor(clamp(${y}, 0.0, 0.99999) * N);
      float h = mode > 0.5 && mode < 1.5 ? L / N
              : fract(sin((L + 1.0) * 12.9898 + floor(seed) * 78.233) * 43758.5453);`

  setFunction({
    name: 'lineScramble',
    type: 'coord',
    inputs: [
      { type: 'float', name: 'mode', default: 0 },
      { type: 'float', name: 'depth', default: 0.5 },
      { type: 'float', name: 'decode', default: 0 },
      { type: 'float', name: 'seed', default: 0 },
      { type: 'float', name: 'lines', default: 240 },
    ],
    glsl: LINE_HASH('_st.y') + `
      if (mode > 1.5) return vec2(_st.x - (floor(3.0 * h) * depth - decode), _st.y);
      return vec2(fract(_st.x + depth * h - decode), _st.y);`,
  })

  setFunction({
    name: 'lineScrambleColor',
    type: 'color',
    inputs: [
      { type: 'float', name: 'mode', default: 2 },
      { type: 'float', name: 'hue', default: 0.23 },
      { type: 'float', name: 'invert', default: 0 },
      { type: 'float', name: 'seed', default: 0 },
      { type: 'float', name: 'lines', default: 240 },
    ],
    glsl: LINE_HASH('gl_FragCoord.y / resolution.y') + TO_IQ + `
      float a = 6.2831853 * hue * (mode > 1.5 ? floor(3.0 * h) : h), ca = cos(a), sa = sin(a);
      iq = vec2(ca * iq.x - sa * iq.y, sa * iq.x + ca * iq.y);
      vec3 o = ${FROM_IQ('Y', 'iq.x', 'iq.y')};
      if (invert > 0.5 && mod(floor(L / exp2(floor(invert) - 1.0)), 2.0) > 0.5) o = 1.0 - o;
      return vec4(o, _c0.a);`,
  })

  // ─── waveshape (sine / exp / log / trapezoid shapers) ────────────────────
  setFunction({
    name: 'waveshape',
    type: 'color',
    inputs: [
      { type: 'float', name: 'mode', default: 0 },
      { type: 'float', name: 'gain', default: 4 },
    ],
    glsl: `
      vec3 t = clamp(_c0.rgb, 0.0, 1.0);
      vec3 s = 0.5 - 0.5 * cos(3.14159265 * t);
      vec3 p = clamp(gain * (t - 0.5) + 0.5, 0.0, 1.0);
      vec3 o = mode < 0.5 ? s : mode < 1.5 ? 2.0 * t - s
             : mode < 2.5 ? t * t : mode < 3.5 ? 2.0 * t - t * t
             : mode < 4.5 ? p : mode < 5.5 ? 2.0 * t - p
             : mode < 6.5 ? 2.0 * t - 2.0 * p + 0.5
             : pow(t, vec3(max(gain, 0.01)));
      return vec4(clamp(o, 0.0, 1.0), _c0.a);`,
  })

  // ─── howlround (line-to-line feedback) ───────────────────────────────────
  setFunction({
    name: 'howlround',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'zoom', default: 1.05 },
      { type: 'float', name: 'decay', default: 0.9 },
      { type: 'float', name: 'inject', default: 0.2 },
      { type: 'float', name: 'drift', default: 0.01 },
      { type: 'float', name: 'shift', default: 0 },
      { type: 'float', name: 'taps', default: 32 },
      { type: 'float', name: 'lines', default: 240 },
    ],
    glsl: `
      const vec3 LW = ${LUMA};
      float N = lines > 0.5 ? floor(lines) : resolution.y;
      float K = clamp(floor(taps), 1.0, 64.0);
      float x = _st.x, w = inject;
      vec3 acc = vec3(0.0);
      for (int k = 0; k < 64; k++) {
        if (float(k) >= K) break;
        float y = _st.y - float(k) / N;           // older lines are above (y = 0 at the top)
        if (y < 0.0) break;                        // above the frame: blanking
        vec3 c = texture2D(tex, vec2(fract(x), y)).rgb;
        float Y = dot(c, LW);
        vec2 iq = vec2(dot(c, ${NTSC_I}), dot(c, ${NTSC_Q}));
        float A = 6.2831853 * drift * float(k), ca = cos(A), sa = sin(A);
        acc += w * vec3(Y, ca * iq.x - sa * iq.y, sa * iq.x + ca * iq.y);
        w *= decay;
        x = 0.5 + (x - 0.5) / max(zoom, 1e-3) - shift;   // the next older line, read magnified
      }
      return vec4(clamp(${FROM_IQ('acc.x', 'acc.y', 'acc.z')}, 0.0, 1.0), 1.0);`,
  })

  // ─── scanEnhance (overdriven video enhancer along the scan line) ─────────
  setFunction({
    name: 'scanEnhance',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'enhance', default: 0.3 },
      { type: 'float', name: 'ring', default: 1.5 },
      { type: 'float', name: 'bias', default: 0 },
      { type: 'float', name: 'smear', default: 0 },
      { type: 'float', name: 'blowout', default: 0 },
      { type: 'float', name: 'width', default: 0.01 },
      { type: 'float', name: 'taps', default: 12 },
    ],
    glsl: `
      const vec3 LW = ${LUMA};
      float hot = 0.0, th = 1.0 - blowout;${CAUSAL_LP('vec2(-1.0, 0.0)', `
        if (blowout > 0.0) hot = max(hot, (dot(sm, LW) - th) * exp(-float(k) / K));  // overload trails right`)}
      vec3 lp = acc / ws;
      vec3 y = mix(x0.rgb + ring * (x0.rgb - lp), lp, clamp(smear, 0.0, 1.0));   // peaking, or smear
      y = 0.5 + exp2(6.0 * enhance) * (y - 0.5 + bias);                         // drive: up to ×64
      vec3 e2 = exp(clamp(4.0 * y - 2.0, -12.0, 12.0));                          // tanh soft clip, faded in with drive,
      vec3 soft = 0.5 + 0.5 * ((e2 - 1.0) / (e2 + 1.0)) / 0.7615942;             // tanh(2y − 1)/tanh(1): 0 → 0, 1 → 1
      y = mix(clamp(y, 0.0, 1.0), soft, clamp(4.0 * enhance, 0.0, 1.0));
      return vec4(clamp(y + 4.0 * max(hot, 0.0), 0.0, 1.0), x0.a);`,
  })

  // ─── procBy (proc amp with per-pixel control voltages) ────────────────────
  setFunction({
    name: 'procBy',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'contrast', default: 1 },
      { type: 'float', name: 'bright', default: 0 },
      { type: 'float', name: 'hue', default: 0 },
      { type: 'float', name: 'sat', default: 0 },
    ],
    glsl: TO_IQ + `
      float m = dot(_c1.rgb, ${LUMA}) - 0.5;
      Y = 0.5 + (1.0 + 2.0 * contrast * m) * (Y - 0.5) + bright * m;
      float a = 6.2831853 * hue * m, ca = cos(a), sa = sin(a);
      iq = (1.0 + 2.0 * sat * m) * vec2(ca * iq.x - sa * iq.y, sa * iq.x + ca * iq.y);
      return vec4(${FROM_IQ('Y', 'iq.x', 'iq.y')}, _c0.a);`,
  })

  // ─── meshWarp (vertex-mesh displacement) ─────────────────────────────────
  setFunction({
    name: 'meshWarp',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'sampler2D', name: 'disp', default: out1 },
      { type: 'float', name: 'amount', default: 0.2 },
      { type: 'float', name: 'res', default: 8 },
    ],
    glsl: `
      float R = max(floor(res), 1.0);
      vec2 p = _st * R, i = floor(p), f = p - i;
      vec2 hi = 1.0 - 0.5 / resolution;          // vertex R sits on the right/bottom edge
      vec2 d00 = texture2D(disp, min(i / R, hi)).rg;
      vec2 d10 = texture2D(disp, min((i + vec2(1.0, 0.0)) / R, hi)).rg;
      vec2 d01 = texture2D(disp, min((i + vec2(0.0, 1.0)) / R, hi)).rg;
      vec2 d11 = texture2D(disp, min((i + 1.0) / R, hi)).rg;
      vec2 dv = mix(mix(d00, d10, f.x), mix(d01, d11, f.x), f.y) - 0.5;
      return texture2D(tex, fract(_st + amount * dv));   // wraps like src()`,
  })

  // ─── lumaHueBy (luma-to-hue colorizer, hue angle per pixel) ──────────────
  setFunction({
    name: 'lumaHueBy',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'depth', default: 1 },
      { type: 'float', name: 'spread', default: 1 },
      { type: 'float', name: 'sat', default: 1 },
    ],
    glsl: TO_IQ + `
      float m = dot(_c1.rgb, ${LUMA}) - 0.5;
      float a = 6.2831853 * (depth * m + spread * (Y - 0.5)), ca = cos(a), sa = sin(a);
      iq = sat * vec2(ca * iq.x - sa * iq.y, sa * iq.x + ca * iq.y);
      return vec4(${FROM_IQ('Y', 'iq.x', 'iq.y')}, _c0.a);`,
  })

  // ─── chromaKeyBy (chroma key, key colour per pixel) ──────────────────────
  // Same window maths as chromaKey; the centre is cv.rg read as toYIQ's (I + ½, Q + ½)
  setFunction({
    name: 'chromaKeyBy',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'depth', default: 1 },
      { type: 'float', name: 'size', default: 0.2 },
      { type: 'float', name: 'fringe', default: 0.1 },
    ],
    glsl: TO_IQ + `
      vec2 d = abs(iq - depth * (_c1.rg - 0.5));
      float k = clamp((size - max(d.x, d.y)) / max(fringe, 1e-3) + 0.5, 0.0, 1.0);
      return vec4(c, _c0.a * (1.0 - k));`,
  })

  // ─── dither (ordered Bayer dither) ───────────────────────────────────────
  // Bayer index built bit by bit (WebGL1 has no integer ops): for each bit i of the cell's
  // x and y, add (2·(x_i XOR y_i) + y_i)·4^(n−1−i). n = 1, 2, 3 gives the 2×2, 4×4, 8×8 matrix.
  setFunction({
    name: 'dither',
    type: 'color',
    inputs: [
      { type: 'float', name: 'levels', default: 2 },
      { type: 'float', name: 'size', default: 2 },
      { type: 'float', name: 'mode', default: 0 },
    ],
    glsl: `
      vec2 cell = floor(gl_FragCoord.xy / max(floor(size), 1.0));
      float n = mode < 0.5 ? 2.0 : mode < 1.5 ? 3.0 : 1.0;
      float B = 0.0;
      for (int i = 0; i < 3; i++) {
        if (float(i) >= n) break;
        vec2 b = mod(floor(cell / exp2(float(i))), 2.0);
        B += (2.0 * abs(b.x - b.y) + b.y) * exp2(2.0 * (n - 1.0 - float(i)));
      }
      float t = (B + 0.5) / exp2(2.0 * n);
      float L = max(floor(levels), 2.0) - 1.0;
      return vec4(floor(clamp(_c0.rgb, 0.0, 1.0) * L + t) / L, _c0.a);`,
  })

  // ─── phaser (per-channel horizontal delay in YIQ) ─────────────────────────
  // 4 reads: the pixel itself (its Y, I + ½, Q + ½ set each channel's delay), then one per channel.
  // A delay line maps forward (a sample written at x appears at x + d); the gather here uses the
  // delay computed at the output pixel, which is the same wherever the value changes slowly.
  setFunction({
    name: 'phaser',
    type: 'src',
    inputs: [
      { type: 'sampler2D', name: 'tex', default: out0 },
      { type: 'float', name: 'yPhase', default: 0 },
      { type: 'float', name: 'iPhase', default: 0.02 },
      { type: 'float', name: 'qPhase', default: 0.02 },
      { type: 'float', name: 'yDisp', default: 0 },
      { type: 'float', name: 'iDisp', default: 0 },
      { type: 'float', name: 'qDisp', default: 0 },
      { type: 'float', name: 'flip', default: 0 },
    ],
    glsl: `
      const vec3 LW = ${LUMA}, IW = ${NTSC_I}, QW = ${NTSC_Q};
      vec4 x0 = texture2D(tex, _st);
      vec3 v = vec3(dot(x0.rgb, LW), dot(x0.rgb, IW) + 0.5, dot(x0.rgb, QW) + 0.5);
      vec3 d = vec3(yPhase, iPhase, qPhase) + vec3(yDisp, iDisp, qDisp) * v;
      float f = mod(floor(flip + 0.5), 8.0);
      vec3 inv = vec3(floor(f / 4.0), mod(floor(f / 2.0), 2.0), mod(f, 2.0));   // 1 = inverted
      float Y = dot(texture2D(tex, vec2(fract(_st.x - d.x), _st.y)).rgb, LW);   // wraps like src()
      float I = dot(texture2D(tex, vec2(fract(_st.x - d.y), _st.y)).rgb, IW);
      float Q = dot(texture2D(tex, vec2(fract(_st.x - d.z), _st.y)).rgb, QW);
      Y = inv.x > 0.5 ? 1.0 - Y : Y;
      I = inv.y > 0.5 ? -I : I;
      Q = inv.z > 0.5 ? -Q : Q;
      return vec4(${FROM_IQ('Y', 'I', 'Q')}, x0.a);`,
  })

  // ─── foldChain (doubler cascade with routed phase) ────────────────────────
  // route's base-3 digits, least significant first = stage 1: 0 off · 1 +phase · 2 −phase.
  // The +0.5 offsets keep floor/mod exact on integers whatever the GPU's division rounding.
  setFunction({
    name: 'foldChain',
    type: 'color',
    inputs: [
      { type: 'float', name: 'freq', default: 1 },
      { type: 'float', name: 'phase', default: 0 },
      { type: 'float', name: 'route', default: 1 },
      { type: 'float', name: 'stages', default: 5 },
    ],
    glsl: `
      vec3 x = _c0.rgb * freq;
      float n = clamp(floor(stages), 1.0, 6.0), r = floor(max(route, 0.0)), p = 1.0;
      for (int i = 0; i < 6; i++) {
        if (float(i) >= n) break;
        float dg = floor(mod(floor((r + 0.5) / p) + 0.5, 3.0));
        x += dg < 0.5 ? 0.0 : dg < 1.5 ? phase : -phase;
        x = 1.0 - abs(1.0 - 2.0 * fract(x));
        p *= 3.0;
      }
      return vec4(x, _c0.a);`,
  })

  // ─── foldMix (rectifier → mixer cascade with a second chain) ──────────────
  // R(x) = |1 − 2·fract(x − c + ½)|: 0 at the centre c, 1 at c ± ½, periodic, so add/sub sums
  // fold back into 0–1 instead of clipping. stages rectifiers, B mixed in between them.
  setFunction({
    name: 'foldMix',
    type: 'combine',
    inputs: [
      { type: 'float', name: 'stages', default: 4 },
      { type: 'float', name: 'mode', default: 0 },
      { type: 'float', name: 'centre', default: 0.5 },
    ],
    glsl: `
      vec3 b = _c1.rgb;
      vec3 x = abs(1.0 - 2.0 * fract(_c0.rgb - centre + 0.5));
      float n = clamp(floor(stages), 1.0, 6.0);
      for (int i = 1; i < 6; i++) {
        if (float(i) >= n) break;
        x = mode < 0.5 ? 0.5 * (x + b) : mode < 1.5 ? x + b : x - b;
        x = abs(1.0 - 2.0 * fract(x - centre + 0.5));
      }
      return vec4(x, _c0.a);`,
  })

  // ─── accum (integrator for modulated speeds) ─────────────────────────────
  const accum = (rate = 0.1, wrap = 1) => {
    let v = 0
    return perFrame((dt) => {
      v += Number(val(rate)) * dt
      const w = Number(val(wrap))
      if (w > 0) v = ((v % w) + w) % w
      return v
    }, 0.25)
  }

  // ─── scrolls (scroll-generator motion paths) ─────────────────────────────
  const tri = (u) => 1 - Math.abs(1 - 2 * fract(u)) // 0 → 1 → 0, period 1
  // Smooth-cornered square loop, phase u in [0,1): each quarter eases one coordinate across
  const squarePath = (u) => {
    const k = Math.floor(fract(u) * 4), e = ease(fract(u) * 4 - k)
    return [[e, 0], [1, e], [1 - e, 1], [0, 1 - e]][k]
  }
  // Seeded value noise (one random value per integer, per channel)
  const hash = (n, seed) => fract(Math.sin(n * 127.1 + seed * 311.7) * 43758.5453)
  const vnoise = (u, seed, held) => {
    const i = Math.floor(u), f = u - i
    return held ? hash(i, seed) : hash(i, seed) + (hash(i + 1, seed) - hash(i, seed)) * ease(f)
  }

  const PATHS = {
    H: (u) => [2 * fract(u) - 1, 0],
    V: (u) => [0, 2 * fract(u) - 1],
    HV: (u) => [2 * fract(u) - 1, 2 * fract(u) - 1],
    O: (u) => [Math.cos(2 * Math.PI * u) * (G.height / G.width), Math.sin(2 * Math.PI * u)],
    PP: (u) => [2 * tri(u) - 1, Math.sin(2 * Math.PI * u * 0.618)],
    C: (u) => squarePath(u).map((v) => 2 * v - 1),
    J: (u) => {
      const r = 0.6 + 0.4 * Math.cos(2 * Math.PI * u * 5)
      return [r * Math.cos(2 * Math.PI * u) * (G.height / G.width), r * Math.sin(2 * Math.PI * u)]
    },
    R: (u) => [2 * vnoise(u, 1, false) - 1, 2 * vnoise(u, 2, false) - 1],
    RH: (u) => [2 * vnoise(u, 1, true) - 1, 2 * vnoise(u, 2, true) - 1],
  }

  const scrolls = (mode = 'O', speed = 0.1, depth = 0.5) => {
    const path = PATHS[String(mode).toUpperCase()]
    if (!path) fail(`scrolls: unknown mode '${mode}' (one of ${Object.keys(PATHS).join(' ')})`)
    // Hydra may pass ({ time }) to argument functions; fall back to the global clock.
    const at = (props, k) => {
      const t = props && typeof props.time === 'number' ? props.time : G.time
      return val(depth) * path(val(speed) * t)[k]
    }
    return { x: (props) => at(props, 0), y: (props) => at(props, 1) }
  }

  // ─── public object ────────────────────────────────────────────────────────
  const timeHistory = { record, stop, state }
  G.timeHistory = timeHistory
  G.hydraToaster = {
    version: VERSION,
    glide, gate, tbar, counter, chroma,                                       // editors and switchers
    timeHistory, tonic, kick, step, keep, frameDt, levels: DEFAULT_LEVELS, phosphors: PHOSPHORS,   // scan processors
    scrolls, accum, iqOf,                                                     // modular operators
  }
  G.hydraScanimate = G.hydraEuro = G.hydraToaster      // sketches written for hydra-scan and hydra-euro
  console.log(`${NAME} ${VERSION} loaded (with hydra-scan and hydra-euro): ${Object.keys(GRID).length} functions with ranges; reference at the top of the file`)
})()
