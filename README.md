# Connectoi · Data Engineering story module

A presenter-controlled motion-graphics site for Connectoi college demos. It replaces the static
PPT deck with a 13-scene animated story: Arjun's disastrous trip to an interview in Hyderabad,
the startup (RideEase) he builds because of it, and the database rows behind every tap, ending
on `INSERT` and `UPDATE`.

Colors and type come from connectoi.in: black / white / Connectoi green `#0dcf76`, Figtree and
JetBrains Mono. See [src/styles/tokens.css](src/styles/tokens.css).

---

## For presenters

### Run it

**Option A: no install (recommended for college laptops).** Copy `dist/index.html` to a pen
drive and double-click it. It is one self-contained file (fonts included), works offline, and
needs no server.

**Option B: from source.**

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # regenerates dist/index.html
```

### Controls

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

Wireless clickers work as-is (they send PgDn / PgUp). The on-screen control bar appears when
you move the mouse and hides itself after a few seconds. The URL tracks your position
(`#/data-engineering/update-in-action/2`), so a refresh or a crashed tab lands you on the same beat.

### What a "beat" is

Some scenes take more than one click so you control the reveal. Each click starts that beat's
animation from zero.

| # | Scene | Beats |
| --- | --- | --- |
| 0 | Cover | 1 |
| 1 | Meet Arjun | 1 |
| 2 | Job applications | 1 |
| 3 | Interview schedule (calendar) | 1 |
| 4 | The planned route (map) | 1 |
| 5 | The journey goes wrong | 4: auto quote · bus · no autos · slot closed |
| 6 | The cost (counters + receipt) | 1 |
| 7 | Building RideEase | 1 |
| 8 | RideEase goes live | 1 |
| 9 | User onboarding (live typing) | 2: install · sign-up |
| 10 | What is a database? (classroom) | 2: table · new student = INSERT |
| 11 | INSERT in action | 2: submit → row + SQL · "every app does this" |
| 12 | Booking a ride | 2: booking on map · new row in `rides` |
| 13 | UPDATE in action | 3: **audience question** · the answer · full status lifecycle |

Scene 13 beat 1 is the audience question. Wait on it until someone commits to an answer.

The speaker notes (`N`) appear on the projected screen. Use them while rehearsing, not live.

---

## For developers

### Layout

```
src/
  engine/                      presentation engine, story-agnostic
    Presentation.tsx           keyboard, control bar, overlays, theme, fullscreen
    usePresenter.ts            scene/beat state, URL hash, replay
    clock.tsx                  the beat clock (useAt, useTyped, useCountUp, ...)
    Canvas.tsx                 fixed 1920×1080 stage, scaled to any screen
    Overlays.tsx               scene index, help, notes
  components/                  reusable visuals
    DataTable.tsx              animated table: rows slide in, changed cells flip and highlight
    SqlPanel.tsx               typed, syntax-highlighted SQL with a result line
    Character.tsx              SVG people with poses and moods
    Phone.tsx, Wordmark.tsx, icons.tsx, Swap.tsx
  modules/data-engineering/
    index.ts                   the module: scene order
    data.ts                    all mock records and shared timings
    cast.ts                    the persistent elements this module uses
    Stage.tsx                  renders the persistent elements for the current beat
    CityMap.tsx, PhoneScreens.tsx
    scenes/act1.tsx … act3.tsx scene definitions
```

### How a scene works

A scene does not draw the persistent elements itself. It declares **where each one stands, per
beat**, and the stage moves them there:

```ts
export const booking: SceneDef<Cast> = {
  id: 'booking-a-ride',
  number: 12,
  act: { n: 3, title: 'Data Engineering' },
  title: 'Booking a ride',
  beats: 2,
  headline: ['Kiran books an auto to HITEC City.', 'One tap. One new row in rides.'],
  notes: ['…', '…'],
  cast: (beat) =>
    beat === 0
      ? { phone: { x: 96, y: 186, scale: 0.98, screen: 'booking' }, map: { x: 560, y: 196, scale: 0.8, mode: 'rideease' } }
      : { phone: { x: 96, y: 650, scale: 0.42, screen: 'assigned' }, table: { x: 96, y: 186, variant: 'rides-insert' }, sql: { … } },
  Layer: BookingLayer, // scene-only visuals (callouts, flying chips)
};
```

- An element present in two consecutive beats **glides** to its new pose; it never remounts.
  That is how the phone shrinks into the corner while the `rides` table slides in.
- An element missing from `cast` fades out. A new one fades in, from `from: { dx, dy }`.
- Coordinates are plain canvas pixels on the 1920×1080 stage.

### The beat clock

Every beat resets a shared clock. Anything time-based reads "seconds since this beat started":
`useAt(2.3)`, `useTyped(text, start, cps)`, `useCountUp(to, start, duration)`. Two components
that use the same schedule stay in sync without talking to each other. In Scene 9, the phone's
typing and the payload card both read `SIGNUP_SLOTS`. In Scene 13, the status strip, the table
cell, the phone and the SQL panel all read `LIFECYCLE`.

### Adding a scene (e.g. SELECT, DELETE)

1. Add any new records or timings to `data.ts`.
2. If the table needs a new state, add a variant in `TableActor` (`Stage.tsx`), e.g. `rides-select`
   that dims non-matching rows.
3. Write the `SceneDef` in a new `scenes/act4.tsx`, with `cast(beat)` and an optional `Layer`.
4. Append it to `scenes` in `modules/data-engineering/index.ts`. The index, URL, progress bar and
   keyboard pick it up automatically.

A new module (e.g. ETL pipelines) is a new folder under `modules/` exporting a `ModuleDef` with its
own `Stage`. Reuse `DataTable`, `SqlPanel`, `Phone` and `Character` from `components/`.

### Animation rule of thumb

Don't use `AnimatePresence mode="wait"` or `mode="popLayout"` for anything a click can change.
They can stall when a presenter clicks faster than the exit animation, leaving the previous beat
stuck on screen. Use `<Swap>` (crossfade inside one grid cell) or absolutely positioned layers
with the default mode. Don't use Framer's `layout` prop inside the scaled canvas either: it
mis-measures. Animate explicit `x` / `y` instead.

---

All names, IDs, fares and timestamps are illustrative mock data shaped like ride-hailing records.
They are not data from Uber, Rapido or any real company. Company names (TCS, Deloitte, Instagram,
Zomato…) appear only as text, with no logos.
