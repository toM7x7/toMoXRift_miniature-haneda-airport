# Improvement Log

- World: `miniature-haneda-airport`
- Started: `2026-03-17T03:48:29.628Z`
- Template: `WebXR-JP/xrift-test-world`

## Current Hypothesis

- The main hook is: giant-scale observation of a tiny but alive airport with controllable traffic cycles.
- The biggest current risk is: animation and lighting effects may reduce readability or performance before the world feels "alive."
- The next proof point is: deliver one runway with one departure and one arrival loop, plus shared mode switching.

## Iterations

| Date | Change | Result | Next Step |
| --- | --- | --- | --- |
| 2026-03-17 | Initial scaffold | Pending | Run local dev and inspect the entry experience |
| 2026-03-17 | Defined first-pass concept, scope split, and system plan | Planned | Implement runway blockout and one aircraft loop controller |
| 2026-03-17 | Added PLATEAU dependency boundary | Planned | Keep v1 stylized-only until baseline performance is stable |

## Findings

- A strong first camera framing is essential; players must immediately see movement.
- Scope must stay stylized-first; PLATEAU should be treated as a phase-2 asset integration project.
- Multi-user sync for mode changes is a core feature, not an optional enhancement.

## Backlog

- [ ] Build observation deck spawn and onboarding signage
- [ ] Implement runway/taxiway blockout with readable markings
- [ ] Add one departure and one arrival spline route
- [ ] Add `Interactable` control board for traffic presets
- [ ] Sync preset state via `useInstanceState`
- [ ] Add ambient airport audio + simple announcement timing
- [ ] Add `TagBoard`/`EntryLogBoard` social note area
- [ ] Create PLATEAU integration checklist (license, polygon budget, LOD plan)

