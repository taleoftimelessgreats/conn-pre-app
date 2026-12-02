# Connectoi · college session modules

Presenter-controlled motion-graphics stories for Connectoi college sessions. They replace static
PPT decks. The home screen is a domain hub: the presenter picks today's domain, and each domain
is one continuous animated story.

| # | Domain | Status |
| --- | --- | --- |
| 01 | Data Engineering | Ready · 13 scenes |
| 02 | Pharmacovigilance | Ready · 11 scenes |
| 03 | Medical Coding | Ready · 18 scenes |
| 04 | Pharma Domains Comparison | Route + cover only (storyboard pending) |

Colors and type come from connectoi.in: black / white / Connectoi green `#0dcf76`, Figtree and
JetBrains Mono. See [src/styles/tokens.css](src/styles/tokens.css).

---

## For presenters

### Run it

**Option A: the website.** https://conn-pre-app.vercel.app, behind sign-in (see below).

**Option B: offline file.** Run `npm run build`, copy `dist/index.html` to a pen drive and
double-click it. It is one self-contained file (fonts included) that works without internet.
There is no server behind a local file, so the offline copy has **no sign-in**: treat the file
itself as confidential.

**Option C: from source.**

```bash
npm install
cp .env.example .env.local   # then fill in APP_PASSWORD, SESSION_SECRET, RECOVERY_KEY
npm run dev                  # http://localhost:5173 (sign-in works locally too)
npm run build                # regenerates dist/
```

### Signing in

The site asks for the **password** and a **verification code** built from the current time in
India (IST, Asia/Kolkata):

| Where | Code format | 23:20 on 01-12-2026 |
| --- | --- | --- |
| Sign in | `HHmmDDMM` | `23200112` |
| Change password (inside the app) | `DDMMHHmm` | `01122320` |
| Forgot password (sign-in page) | `DDMMHHmm` + the admin's recovery key | `01122320` |

A code is only valid during its own minute. After 5 failed sign-ins from one network the
sign-in locks for 15 minutes; password reset locks after 3 failures. Change password and Sign
out are in the controls sidebar and at the top right of the home screen. Changing or resetting
the password signs out every other device.

**Inactivity:** after 15 minutes with no key press, clicker press, click, touch or mouse movement,
the site signs you out (one minute before, a notice offers **Stay signed in**). Signing back in
returns you to the same slide. A sign-in also ends after 12 hours regardless.

**Live:** https://conn-pre-app.vercel.app (redeploys on every push to `main`).

### Pick a domain

The home screen shows the four domains. Use `←` `→` and `Enter`, click a card, or press `1`–`4`.
Inside a session, **All domains** in the controls sidebar (or in the scene index) returns home. The
browser Back button works too.

### The controls sidebar

The presenter controls live in a left sidebar that stays **collapsed** until you click the small
arrow in the bottom-left corner; click it again to close it. Nothing opens on hover or mouse
movement, so the projected frame stays clean. The sidebar shows where you are (scene, beat) and
has Back / Next, All domains, Scenes, Replay, Speaker notes, Theme, Shortcuts and Fullscreen.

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

Wireless clickers work as-is (they send PgDn / PgUp). The URL tracks your position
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
| 3 | The adverse event | 2: first tablet + the hour timer ("After 1 Hour") · the rash |
| 4 | Ravi reports it to the doctor | 1 |
| 5 | Reporter to manufacturer (MAH) | 3: the report form · the report flies straight to the pharma company · who can report an ADR, and the question of what happens next |
| 6 | Case creation (murder-investigation analogy) | 2: police station · drug safety team |
| 7 | Case processing | 3: four minimum criteria · seriousness + causality · submit |
| 8 | Live demo: Connectoi Vigil | 2: simulated run · "your turn" (switch to the live tool here) |
| 9 | Scope of PV | 2: market + reports · who hires |
| 10 | Pay growth and the career ladder | 4: pay hikes (over the whole ladder) · climb to L2 · L4 · L6 |
| 11 | AI and the future of PV | 3: what AI takes on · what stays human · closing pull-back |

**Check before each session:** the market size, report count, salary bands and hike ranges in
[src/modules/pharmacovigilance/data.ts](src/modules/pharmacovigilance/data.ts) are indicative
figures from public estimates (late 2026), with sources in the comments. Update them there; every
scene reads from that file. To show the live Vigil address on screen in Scene 8, set `VIGIL.url`.

### Medical Coding beats

The meter at the top right counts what Ravi pays in Act 1 (and shows ₹0 for the insured visit).

| # | Scene | Beats |
| --- | --- | --- |
| 0 | Cover (the whole story strip) | 1 |
| 1 | Registration | 2: Ravi arrives with a fever · ₹100 for the OP slip |
| 2 | Consultation | 2: examination · tests ordered |
| 3 | Diagnostics | 1: pays ₹2,000 at the lab, collects the reports |
| 4 | Follow-up | 2: reports → viral fever + injection · prescription, ₹1,000 fee |
| 5 | Pharmacy | 1: ₹1,000 for the medicines |
| 6 | Paid at every step | 1: the four payments over the hospital, ₹4,100 out of pocket |
| 7 | The insured visit | 2: the same kind of visit abroad · he walks out: **audience question** “So who pays the bill?” |
| 8 | The insurer pays | 2: the chart flies to the insurer · the claim is paid |
| 9 | Revenue Cycle Management | 2: charts and payments flowing · the RCM loop |
| 10 | Clinical language | 2: what we say vs what the chart says · the line from Ravi’s chart |
| 11 | The claims desk | 1: claims staff can’t read clinical terms |
| 12 | Enter the medical coder | 2: the coding office lights up, chart → codes · codes settle the claim |
| 13 | The barcode analogy | 2: DMart barcode scan · a medical code works the same way |
| 14 | Medical coding and the code sets | 2: the definition · ICD-10-CM, CPT, HCPCS Level II |
| 15 | Ravi’s visit, coded | 1: codes over each room of the Act 1 hospital |
| 16 | Pay growth and the career ladder | 4: pay hikes · climb to L2 · L4 · L6 |
| 17 | Specialist tracks and certifications | 2: specialty coding, CDI, denials · CPC and CCS |
| 18 | Will AI replace medical coders? | 4: what AI takes on · what stays human · coder → reviewer/auditor · closing pull-back |

**Check before each session:** the salary bands, hike ranges and certification premium in
[src/modules/medical-coding/data.ts](src/modules/medical-coding/data.ts) are indicative (sources
disagree a lot; the file keeps conservative ranges). The codes are real US code sets as of late 2026.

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
    WorldStage.tsx             the stage for camera-world modules (camera, headline, cards)
  components/                  reusable visuals (DataTable, SqlPanel, Character, Phone, kit, ...)
    story.tsx                  cards, timed reveals, speech bubbles and labels pinned in a world
    WorldFigure.tsx            people (and profile avatars) that walk and glide through a world
    worldArt.tsx               drawing kit for worlds: cutaway rooms, doors, windows, ladder, AI bot
    CareerLadder.tsx           the climbing career ladder, pay-hike card, AI task handoff
  modules/
    registry.ts                the list of domains shown on the hub
    data-engineering/          Module 01
    pharmacovigilance/         Module 02
      World.tsx                the continuous world (home → clinic → city → ladder → AI lab)
      Stage.tsx                camera + people in the world + screen-space cards
      Vigil.tsx                the Connectoi Vigil screen the camera dives into
      data.ts                  story data and indicative figures
      scenes/act1–3.tsx        scene definitions
    medical-coding/            Module 03 (same shape: World, Stage, data, scenes/)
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

### Sign-in and deployment

All verification happens on the server, in [server/auth.ts](server/auth.ts):

- `api/*.ts` are Vercel functions: `POST /api/login`, `/api/change-password`,
  `/api/reset-password`, `/api/logout`, `/api/heartbeat`, `GET /api/session`.
- Inactivity: the session cookie records the last activity; the app checks in at most once a
  minute while the presenter is active ([src/engine/idle.tsx](src/engine/idle.tsx)), and the
  server refuses a session that has been quiet for `IDLE_MINUTES` (plus 90 s for the check-in
  interval).
- [middleware.ts](middleware.ts) (Vercel routing middleware) serves the presentation only to
  signed-in browsers and redirects everyone else to `/login.html`
  ([public/login.html](public/login.html)).
- Codes are computed from the IST minute ([server/ist.ts](server/ist.ts)); a session is an
  HttpOnly, SameSite=Strict cookie signed with HMAC-SHA256; passwords are stored as PBKDF2
  hashes; POSTs from other origins are refused; limits are per IP.
- `npm run dev` mounts the same handlers through a Vite plugin
  ([server/devServer.ts](server/devServer.ts)), with an in-memory store.

**Before deploying**, set these in Vercel (Project → Settings → Environment Variables), or the
site will only show the sign-in page:

| Variable | Purpose |
| --- | --- |
| `APP_PASSWORD` | initial presenter password |
| `SESSION_SECRET` | 32+ random characters (see `.env.example` for a generator) |
| `RECOVERY_KEY` | needed for "Forgot password"; keep it with the admin |
| `IDLE_MINUTES` | optional; auto sign-out after this many idle minutes (default 15) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Redis for password changes and shared rate limits. Add the Upstash Redis integration from the Vercel Marketplace (it sets `KV_REST_API_URL` / `KV_REST_API_TOKEN`, which also work) |

Without Redis, sign-in still works with `APP_PASSWORD`, but password change/reset is refused
and rate limits only apply per server instance.

**About the time-based code:** anyone who knows the format can work out the current code, so it
works as a shared second secret, not as true two-factor authentication. The password, the
server-side rate limits and the recovery key carry the real protection. For per-person codes,
switch to an authenticator app (TOTP) later; the endpoints are already in place.

### Adding a domain

1. Create `src/modules/<domain>/` exporting a `ModuleDef` (copy the PV or Medical Coding folder's
   shape: a `World`, a `Stage` that renders `WorldStage` with its people, scenes with `cast(beat)`
   returning the camera shot and people). Build cards and props from `components/story.tsx`.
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
`useAt(2.3)`, `useReveal(text, start)`, `useCountUp(to, start, duration)`, `useCue(times)`.
Components that use the same schedule stay in sync without talking to each other.

### Writing rules

- One idea per screen element. The headline, a card and a chip should never say the same thing.
- No typewriter effects. Text lands whole at its cue (`useReveal`, `scheduleFields`), so the
  presenter never waits on an animation.
- Nothing reacts to hover. Every interaction is a click or a key.
- When something moves with the camera (the ladder avatar), give it the same timing and
  `CAMERA_EASE` as the camera shot so the two travel in lockstep.
- Don't use `AnimatePresence mode="wait"` or `mode="popLayout"` for anything a click can change:
  they stall when a presenter clicks faster than the exit animation. Use `Swap`, `BeatPanel` or
  absolutely positioned layers.
- Don't use Framer's `layout` prop inside the scaled canvas: it mis-measures. Animate explicit
  `x` / `y` instead.

### Keeping motion smooth

- While the camera moves, the world is one GPU layer (`.cam-moving`) and idle animations
  (breathing, floating, blinking lights) pause; below zoom 0.45 (`.cam-far`) they stay paused,
  because nobody can see them. A new looping animation in the world should join those lists in
  [global.css](src/styles/global.css).
- Don't put `will-change` on the world permanently: every idle animation would then repaint the
  whole layer.
- Things inside the world use `--shadow-world` (a small blur), not `--shadow`: the world is
  repainted at each new zoom level.
- Don't animate `filter` (blur) on text, and don't give hundreds of elements their own CSS
  animation: group them (Scene 9 lights one group of windows per tower).
- Let overlay content land as the camera settles, not mid-move. Overlay pans take the camera
  shot's own start and duration, so both arrive together.

---

All people, clinics, companies, IDs, fares and timestamps are illustrative. Company and product
names (Deloitte, Oracle Argus Safety, Veeva Vault Safety, DMart, …) appear only as text, with no logos.
