---
name: pixel2motion
description: "Turn a raster logo (PNG/JPG/WebP/screenshot) into a clean minimal SVG with edge smoothness as the primary hard gate and IoU optimized as high as reasonably possible without a fixed global threshold, then into a choreographed logo animation delivered as standalone JS-rendered HTML, applying Disney's 12 animation principles. Use when asked to animate a logo, build a logo reveal / splash screen / brand intro, convert a logo image into animated SVG or HTML, add motion to a vectorized mark, or create loading/idle/hover motion for a brand mark. v2: also handles self-crossing draw-on choreography (split-fill, exact easing subdivision, tip glint), closed variable-width ribbon fitting, and quantitative motion QA (easing probe, ink-delta continuity sweep)."
---

# Pixel2Motion (v2)

**Pixel → Vector → Motion.** Fusion of two disciplines: vectorization (lowest-complexity editable geometry that passes visual QA) and motion (Disney's 12 principles). The insight: **minimal smooth geometry IS animatable geometry**. Phase 2 structures for motion; animation must always land on the QA-verified static vector (**Final Frame Contract**).

## Deliverables

- `logo.svg` — final static vector (motion-ready structure)
- `logo_motion.html` — standalone HTML: main animation, atomic motion studies, replay/slow/speed controls, QA hooks
- `motion_spec.md` — personality words, principles applied, timeline, easing tokens, atomic motions
- `outputs/fit_iterations/*.png` + `overlay_progress_strip.png` — geometry QA evidence
- `outputs/motion_frames/*.png` + `motion_strip.png` — motion QA evidence
- `final_render.png`, `html_render.png` — static renders; path audit artifacts when needed

## Phase 1 — PIXEL: Read the source, write the brief

1. **Analyze raster source.** Record size/mode/alpha/foreground colors. Identify semantic parts (mark vs wordmark, letters, swooshes, containers, negative space) — each is a future animation actor.
2. **Write the motion brief** before touching geometry:
   - **Personality**: 3 brand motion words (e.g. "swift, precise, confident"). Derive from visual language (geometric→engineered, organic→flowing, rounded→bouncy) + user context. See `references/motion-personality.md`.
   - **Usage context**: splash/intro (1200–2000ms), header reveal (300–800ms), loading (loop), hover (150–300ms). Default: splash reveal + static end state.
   - **Choreography sketch**: which parts move, in what order, using which reveal pattern (`references/reveal-patterns.md`).
3. Record brief in `motion_spec.md`. Every later parameter must trace back to it.

## Phase 2 — VECTOR: Fit minimal geometry, structured for motion

Lowest-complexity-first. Start with simplest editable geometry, escalate only when overlay shows structural mismatch.

### Complexity Ladder

Use the first level that matches the source:

1. **Primitives**: circles, rects, lines, arcs
2. **Primitive composites**: boolean-like combinations
3. **Few-curve analytic paths**: cubic segments for ribbons/swooshes. For closed/self-intersecting variable-width ribbons → `references/ribbon-fitting.md` + `scripts/fit_ribbon_centerline.py` (emits crossing arc fractions for Phase 3 split draw-on)
4. **Smoothed outline paths**: knots only at real shape changes; preserve G1 tangent continuity
5. **Trace-derived paths**: only for irregular silhouettes (`scripts/raster_logo_trace.py`). Trace output is measurement aid, never final art.

Higher complexity only for pixel antialiasing → keep lower. Lower complexity has wrong endpoints/silhouette/negative space/stair-steps → move up. Prefer live SVG `<text>` for wordmarks unless exact letterforms required.

### Smoothness Gate (hard)

IoU cannot hide bad vector craft. **Smooth source → smooth geometry.** SVG fails if any intended smooth edge stair-steps, chatters, has pixel-grid runs, noisy trace knots, or looks like a bitmap mask at 200-400% zoom.

- Pixel-grid contours acceptable only as measurements or for pixel-art logos. Refit ordinary logos into primitives/arcs/cubics before Phase 3.
- 1px horizontal/vertical segment paths = failed smoothness gate for curves/rounded shapes.
- Use fewest curve segments preserving silhouette/width/extrema/negative space. Don't chase antialiasing with hundreds of line segments.
- Smooth curve slightly lowering IoU is preferred if structural landmarks match. Record the tradeoff.
- Inspect zoomed render before accepting. Visible stair-stepping = not accepted.

### Motion-Ready Structure

SVG is a cast of actors, not just a picture:

- **One element per semantic part** with stable ids (`#mark`, `#wordmark`, `#letter-a`, `#swoosh`). Animation targets ids/classes, never `path:nth-child(3)`.
- **Split paths along animation seams.** Separately animated parts must be separate elements.
- **Transform origins**: scale/rotate parts get `transform-box: fill-box; transform-origin: center` — verify bounding box makes origin sensible.
- **Draw-on readiness**: stroke paths get `pathLength="1"` so dash animation is `stroke-dasharray: 1; stroke-dashoffset: 1→0`. Confirm path start point/direction match intended draw direction.
- **Wordmark letters**: staggering needs individual elements/`<text>` spans.
- **No baked transforms** that fight choreography.

### Geometry QA

- Render SVG to PNG, generate cyan overlay over source, save `outputs/fit_iterations/NN_name_overlay.png`.
- Inspect overlays (multimodal vision): centers, endpoints, width profile, negative space, silhouette.
- Record IoU every iteration but no fixed global threshold. Optimize IoU after smoothness/structural correctness. High-IoU with structural mismatch still fails.
- Iterate one complexity level at a time; prefer retuning knots before adding; complex paths → run `scripts/svg_path_audit.py`.
- Save smoothness evidence image (zoomed crop or path audit artifact). Record verdict in `motion_spec.md`.
- Finish with `scripts/overlay_progress_strip.py`.

### Iteration Budget: 10 iterations per run

Stop when **accepted fit** (smoothness + structural + visual pass, IoU pushed practical) **or 10 iterations**. Number all artifacts, record metrics (IoU, pixel deltas, audit warnings, verdicts). Persist fitting parameters in `outputs/fit_work/`.

When budget exhausted: rank best by (1) smoothness gate pass, (2) no structural mismatch, (3) IoU, (4) fewest audit kinks, (5) visual verdict, (6) lowest complexity. Clean-but-loose beats tight-but-kinked. If shipped candidate has lower IoU, explain why it passes.

## Phase 3 — MOTION: Choreograph with the 12 principles

Choreograph against `references/twelve-principles-for-logos.md`. Minimum: **Staging, Slow In/Slow Out, Timing, Follow Through, Appeal**; rest as personality demands.

### Timeline: Golden Ratio

Anticipation : Action : Follow-through = 20% : 50% : 30%. Stagger parts by 10–20% of duration; never all start/stop same frame. Heavier parts move slower; root→primary→secondary cascade.

### Derive parameters

Duration from usage context, easing tokens from personality mapping, patterns from `references/reveal-patterns.md`. Define CSS custom properties (`--p2m-duration`, `--p2m-ease-*`). **Exception: inside `@keyframes`, timing functions must be literal** — `var()` inside keyframes silently drops in Chromium, degrading to linear (the exact mechanical look the principles forbid). Keep tokens for `animation:` shorthands and docs; write `cubic-bezier(...)` in keyframes with token-name comment.

### Implementation

- Read `references/html-delivery-template.md` first.
- Author animation as CSS keyframes targeting part ids in `motion.css`, or JS act/phase timeline when needed.
- Use `animation-fill-mode: both` or `forwards` (required for `?t=` capture).
- **One shared clock** for all part animations (one duration, phase offsets as intra-keyframe percentages).
- Build deliverable with `scripts/animate_svg_showcase.py` — JS DOM reconstruction, reduced-motion safety, atomic studies, replay/slow/speed, `?t=<ms>`, `?static=1`, `window.__p2mReady`.
- `scripts/animate_svg_html.py` = minimal fallback (debug only).
- HTML dependency-free; atomic variants reuse same mark. Default presentation: logo at 0.7x SVG intrinsic width.
- **Reduced motion mandatory**: `prefers-reduced-motion: reduce` → static final state.
- Loops: 100% keyframe = 0% keyframe; test mentally at 30s.

### Draw-on across self-intersections

Self-crossing centerline (∞ marks, scripts): applying split-fill recipe (`references/reveal-patterns.md` §1b). Cut fill between crossing passes with own mask spines, **butt caps** with `1 1` dash (round caps lead pen by half stroke width → stall+pop at handoffs), subdivide easing via de Casteljau so combined pace equals design, bridge dead window with tip glint on `offset-path`. Get cut fractions from `fit_ribbon_centerline.py` report. Prove with frames around each crossing pass + continuity sweep.

### Showcase HTML Requirements

- Main animation in `#logo-root`, replayable by click/tap
- 3+ atomic motion studies (hover, pulse, draw-on, letter cascade, etc.)
- Tuners: replay button, slow-motion toggle, speed slider (affects live animation)
- Principles strip: pills for principles used
- QA hooks: `#logo-root`, `?t=<ms>`, `?static=1`, `window.__p2mReady`

### Motion QA (evidence required)

1. Capture frames with `scripts/capture_motion_frames.py`: t=0, end anticipation, mid-action, peak overshoot, settle, final — plus every crossing pass/handoff gets bracketing frames
2. Inspect strip: anticipation reads? Parts cascade not lockstep? No mid-flight clipping?
3. **Easing probe**: `scripts/probe_motion_continuity.py --probe` — read computed values at 2–3 timestamps. Linear values = keyframe timing function was dropped (literal-easing rule violated). Check t=0 for dash artifacts
4. **Ink-delta sweep**: `--ink-sweep` across risk windows. Flatline+jump = stall+pop → fails. Near-zero sample under existing ink is physical → bridge with tip glint
5. **Final Frame Contract**: captured final frame must match `final_render.png`. Same-pipeline check: `?static=1` vs `?t=<end>` must be **0 diff**. Cross-pipeline diff is noise for visual confirmation only
6. Loops: seam frames must be visually identical
7. Assemble `motion_strip.png`

## Bundled Scripts

```bash
# Phase 2 — trace (measurement only, never final by default)
python3 scripts/raster_logo_trace.py source.png --out outputs
# Phase 2 — render + overlay + IoU (headless Chrome; set CHROME_BIN)
python3 scripts/render_overlay.py logo.svg source.png --out outputs/fit_iterations/02_overlay.png --render-out outputs/final_render.png --report outputs/fit_metrics.json
# Phase 2 — variable-width ribbons (report includes split-cut arc fractions)
python3 scripts/fit_ribbon_centerline.py source.png --seeds seeds.json --out-dir outputs/ribbon_fit
# Phase 2 — Bezier smoothness audit
python3 scripts/svg_path_audit.py logo.svg --out-svg bezier_segments.svg --report bezier_audit.json
# Phase 2 — geometry QA strip
python3 scripts/overlay_progress_strip.py --source source.png --dir outputs/fit_iterations --pattern "*overlay*.png" --final-image outputs/final_render.png --out outputs/overlay_progress_strip.png
# Phase 3 — showcase HTML deliverable
python3 scripts/animate_svg_showcase.py logo.svg --css motion.css --out logo_motion.html --title "Logo Motion" --duration-hint 1500
# Phase 3 — minimal fallback HTML (debug only)
python3 scripts/animate_svg_html.py logo.svg --css motion.css --out logo_motion_minimal.html --title "Logo Motion" --duration-hint 1500
# Phase 3 — frame capture + strip + final diff (requires playwright)
python3 scripts/capture_motion_frames.py logo_motion.html --times 0,300,700,1000,1250,1500 --out outputs/motion_frames --strip outputs/motion_strip.png --compare-final outputs/final_render.png
# Phase 3 — easing probe (requires playwright)
python3 scripts/probe_motion_continuity.py logo_motion.html --times 500,700,900 --probe "#draw-stroke:stroke-dashoffset,#pen-glint:offset-distance"
# Phase 3 — continuity sweep (requires playwright)
python3 scripts/probe_motion_continuity.py logo_motion.html --ink-sweep 850:1010:10
```

Env: Pillow/numpy via venv (`python3 -m venv .venv`); rendering uses headless Chrome; motion capture requires Playwright or deterministic browser screenshot (wall-clock screenshots not acceptable).

## Acceptance Criteria

**Geometry**: `logo.svg` passes overlay QA + smoothness gate; no structural mismatches; smooth marks pass zoom inspection; IoU reported but not fixed-threshold gated; `overlay_progress_strip.png` exists; budgeted delivery acceptable with disclosed residuals.

**Structure**: Every choreographed part has stable id; draw-on paths have `pathLength="1"`; part inventory matches SVG.

**Motion**: `logo_motion.html` follows showcase template (main animation, atomic studies, tuners, principles strip, reduced-motion, QA hooks); choreography applies claimed principles; 20/50/30 timeline; no lockstep starts; easing verified (not linear-by-accident); no stall+pop; Final Frame Contract holds; `motion_strip.png` exists and inspected. IoU is diagnostic not gate: smooth animation fails if off-personality/mechanical/lands off logo.

## References

- `references/twelve-principles-for-logos.md` — Disney principles with logo application + parameter ranges
- `references/motion-personality.md` — personality → timing/easing/exaggeration mappings
- `references/reveal-patterns.md` — choreography patterns + §1b split-fill draw-on + dash-math artifact table
- `references/html-delivery-template.md` — required HTML structure
- `references/ribbon-fitting.md` — closed/self-intersecting variable-width ribbon fitting

## v2 Changelog

Hardened from production run (calligraphic ∞ mark + serif wordmark) where draw-on stuttered at second self-crossing. Three causes:

1. `var()` timing in `@keyframes` silently degrades to linear in Chromium → literal-easing rule + easing probe
2. Round-cap draw masks tip leads pen by half stroke width → stall+pop → butt-cap dash recipe + ink-delta sweep
3. Later crossing paints under existing ink → dead window → tip-glint secondary action

Also new: split-fill recipe with de Casteljau easing, `fit_ribbon_centerline.py` + ribbon-fitting reference, same-pipeline Final Frame Contract, risk-window frame bracketing.
