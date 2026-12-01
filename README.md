# Connectoi · college session modules

Presenter-controlled motion-graphics stories for Connectoi college sessions. They replace static
PPT decks. The home screen is a domain hub: the presenter picks today's domain, and each domain
is one continuous animated story.

| # | Domain | Status |
| --- | --- | --- |
| 01 | Data Engineering | Ready · 13 scenes |
| 02 | Pharmacovigilance | Ready · 11 scenes |
| 03 | Medical Coding | Route + cover only (storyboard pending) |
| 04 | Pharma Domains Comparison | Route + cover only (storyboard pending) |

Colors and type come from connectoi.in: black / white / Connectoi green `#0dcf76`, Figtree and
JetBrains Mono. See [src/styles/tokens.css](src/styles/tokens.css).

---

## For presenters

### Run it

**Option A: no install (recommended for college laptops).** Run `npm run build`, copy
`dist/index.html` to a pen drive and double-click it. It is one self-contained file (fonts
included), works offline, and needs no server.

**Option B: from source.**

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # regenerates dist/index.html
```

**Live:** https://conn-pre-app.vercel.app (redeploys on every push to `main`).

### Pick a domain

The home screen shows the four domains. Use `←` `→` and `Enter`, click a card, or press `1`–`4`.
Inside a session, the house button in the control bar (or **All domains** in the scene index)
returns home. The browser Back button works too.

### Controls (inside a session)

| Key | Action |
| --- | --- |
| `→` `Space` `PgDn` / click the slide | Next beat, then next scene |
| `←` `PgUp` | Previous beat |
| `↓` / `↑` | Jump to next / previous scene |
| `R` | Replay the current scene from its first beat |
| `Shift` + `R` | Replay just the current beat |
| `G` | Scene index (click or arrow + Enter to jump) |
| `1` `2` … `Enter` | Type a scene number and jump to it |
| `F` | Fullscreen |
| `N` | Speaker notes for the current beat |
| `T` | Light theme, for bright rooms where projectors wash out black |
| `B` or `.` | Black screen; any key brings it back |
| `H` or `?` | Shortcut help |

Wireless clickers work as-is (they send PgDn / PgUp). The control bar appears when you move the
mouse and hides itself after a few seconds. The URL tracks your position
(`#/pharmacovigilance/case-processing/2`), so a refresh or a crashed tab lands you on the same beat.

Some scenes take more than one click (beats) so you control the reveal. Each click starts that
beat's animation from zero. Speaker notes (`N`) appear on the projected screen: use them while
rehearsing, not live.

### Data Engineering beats

| # | Scene | Beats |
| --- | --- | --- |
| 0 | Cover | 1 |
| 1 | Meet Arjun | 1 |
| 2 | Job applications | 1 |
| 3 | Interview schedule (calendar) | 1 |
| 4 | The planned route (full map) | 1 |
| 5 | The journey goes wrong | 5, one per leg: walk · auto · bus · the wait · last auto (ends on the full route) |
| 6 | The cost | 1 |
| 7 | Building RideEase | 1 |
| 8 | RideEase goes live | 1 |
| 9 | User onboarding | 2: install · sign-up |
| 10 | What is a database? | 2: table · new student |
| 11 | INSERT in action | 2: submit → row + SQL · every app does this |
| 12 | Booking a ride | 2: booking on map · new row in `rides` |
| 13 | UPDATE in action | 3: **audience question** · the answer · status lifecycle |

### Pharmacovigilance beats

| # | Scene | Beats |
| --- | --- | --- |
| 0 | Cover (the whole story strip) | 1 |
| 1 | Ravi has a fever | 2: bedroom · temperature close-up |
| 2 | The consultation | 2: walk to the clinic · prescription |
| 3 | The adverse event | 2: first tablet, clock runs an hour · the rash |
| 4 | Ravi reports it to the doctor | 1 |
| 5 | Reporter to manufacturer (MAH) | 2: the report form · the report flies to the MAH |
| 6 | Case creation (police analogy) | 3: police station · drug safety team · side-by-side pairs |
| 7 | Case processing | 4: four minimum criteria · MedDRA coding · seriousness + causality · submit |
| 8 | Live demo: Connectoi Vigil | 2: simulated run · "your turn" (switch to the live tool here) |
| 9 | Scope of PV | 2: market + reports · who hires |
| 10 | Roles and salaries (career ladder) | 4: L1–L2 · L3–L4 · L5–L6 · whole ladder + pay hikes |
| 11 | AI and the future of PV | 3: what AI takes on · what stays human · closing pull-back |

**Check before each session:** the market size, report count, salary bands and hike ranges in
[src/modules/pharmacovigilance/data.ts](src/modules/pharmacovigilance/data.ts) are indicative
figures from public estimates (late 2026), with sources in the comments. Update them there; every
scene reads from that file. To show the live Vigil address on screen in Scene 8, set `VIGIL.url`.

---

## For developers

### Layout

```
src/
  App.tsx                      router: #/ = hub, #/<domain>/... = session
  hub/Hub.tsx                  the domain-selection home screen
  engine/                      story-agnostic presentation engine
    Presentation.tsx           keyboard, control bar, overlays, theme, fullscreen
    usePresenter.ts            scene/beat state, URL hash, replay
    clock.tsx                  the beat clock (useAt, useTyped, useCountUp, ...)
    Camera.tsx                 the camera: one world, zoom + pan between views
    pan.tsx                    scene-to-scene lateral pans, per-beat panels
    Canvas.tsx                 fixed 1920×1080 stage, scaled to any screen
    Overlays.tsx               scene index, help, notes
  components/                  reusable visuals (DataTable, SqlPanel, Character, Phone, kit, ...)
  modules/
    registry.ts                the list of domains shown on the hub
    data-engineering/          Module 01
    pharmacovigilance/         Module 02
      World.tsx                the continuous world (home → clinic → city → ladder → AI lab)
      Stage.tsx                camera + people in the world + screen-space cards
      Vigil.tsx                the Connectoi Vigil screen the camera dives into
      data.ts                  story data and indicative figures
      scenes/act1–3.tsx        scene definitions
    placeholder.tsx            cover-only module for domains without a storyboard yet
```

### The motion standard (locked for every module)

Everything plays on **one continuous canvas**. Nothing cuts or reloads.

1. **Inside a scene, the camera moves.** Draw the story's place once as a world (a map, a street,
   a building) and give each beat a camera view. Moving between views is a glide: a lateral pan
   at the same zoom, a push-in or pull-back when the zoom changes.

   ```tsx
   <Camera width={1920} height={1080} shots={{ cx: 3840, cy: 540, z: 1 }}>…world…</Camera>
   ```

   A beat can hold a list of timed shots, e.g. zoom into a leg, then pull back after the
   punchline: `[{ ...leg }, { ...overview, at: 4.4, dur: 2 }]`. Labels that should stay readable
   at any zoom use `SvgPin` / `WorldPin`.

2. **Between scenes, content pans sideways** in the direction the camera travels (`panVariants`,
   `usePan`). Persistent elements glide to their next pose on the same curve.

3. **Overlays ride the camera.** Per-beat cards use `BeatPanel`: they slide with a pan and
   crossfade on a zoom.

The reference implementation is Data Engineering Scene 5 (overview, then zoom into each leg and
pan between them, then back to the overview) and the whole Pharmacovigilance module (a walk across
the world, a flight to the MAH tower, a dive into a monitor, a climb up the career ladder).

### Adding a domain

1. Create `src/modules/<domain>/` exporting a `ModuleDef` (copy the PV folder's shape: a `World`, a
   `Stage` with a `Camera`, scenes with `cast(beat)` returning the camera shot and people).
2. Import it in [src/modules/registry.ts](src/modules/registry.ts) and replace the placeholder entry.
   The hub, URL, scene index, progress bar and keyboard pick it up automatically.

### How a scene works

A scene declares, per beat, where the camera looks and where each persistent element stands. The
stage moves them there:

```ts
export const consultation: SceneDef<Cast> = {
  id: 'consultation',
  number: 2,
  beats: 2,
  headline: ['He visits Dr. Meena Rao.', 'The diagnosis: a viral fever.'],
  cast: (beat) => ({
    camera: beat === 0 ? [{ ...CAM.homeWide, dur: 0.9 }, { ...CAM.clinic, at: 0.9, dur: 3 }] : CAM.clinicTalk,
    ravi: { x: 3600, y: 900, walk: true, delay: 0.9, dur: 3 },
  }),
  Layer: RxPanel,        // screen-space cards
  WorldLayer: Bubbles,   // props that live in the world (speech bubbles, a flying report)
};
```

### The beat clock

Every beat resets a shared clock. Anything time-based reads "seconds since this beat started":
`useAt(2.3)`, `useTyped(text, start, cps)`, `useCountUp(to, start, duration)`, `useCue(times)`.
Components that use the same schedule stay in sync without talking to each other.

### Writing rules

- One idea per screen element. The headline, a card and a chip should never say the same thing.
- Don't use `AnimatePresence mode="wait"` or `mode="popLayout"` for anything a click can change:
  they stall when a presenter clicks faster than the exit animation. Use `Swap`, `BeatPanel` or
  absolutely positioned layers.
- Don't use Framer's `layout` prop inside the scaled canvas: it mis-measures. Animate explicit
  `x` / `y` instead.

---

All people, clinics, companies, IDs, fares and timestamps are illustrative. Company and product
names (Deloitte, Oracle Argus Safety, Veeva Vault Safety, …) appear only as text, with no logos.
