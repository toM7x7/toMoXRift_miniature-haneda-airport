# Miniature Haneda Airport

- Slug: `miniature-haneda-airport`
- Template: `WebXR-JP/xrift-test-world`
- Created: `2026-03-17T03:48:29.627Z`
- Blueprint: `../../blueprints/miniature-haneda-airport.md`

## XRift Metadata

- Title: `Miniature Haneda Airport`
- Description: `Stylized miniature Haneda-inspired airport with looping takeoff and landing scenes`

## Concept Summary

Players spawn as "giants" on an observation deck above a miniature airport. The world showcases continuous passenger aircraft operations and allows users to change airport traffic modes in real time.

## Player Experience Loop

1. Spawn with immediate overview of runway and terminal.
2. Observe one departure and one arrival sequence.
3. Use an interactive control board to switch operation mode.
4. Compare visual/audio changes with other players.
5. Leave notes on the board and revisit for alternate traffic states.

## System Plan

- Core systems for first pass:
  - Diorama airport geometry (stylized blockout).
  - Aircraft loop controller (taxi/takeoff/landing cycles).
  - Mode switch state synced through `useInstanceState`.
  - Social interaction layer (`TagBoard`, `EntryLogBoard`).
- Helpful XRift components:
  - `SpawnPoint`, `Interactable`, `TagBoard`, `EntryLogBoard`, `ScreenShareDisplay`.

## Scope Split

- Build now (inside scaffold):
  - Original low-poly airport and 2-3 moving planes.
  - Deterministic spline routes and timed runway lighting.
  - Shared operation board with a few traffic presets.
- Build later (external PLATEAU dependency):
  - Integrate optimized PLATEAU Haneda model subset.
  - Real-world alignment and optional geospatial anchors.
  - LOD/occlusion tuning for heavier geometry.
  - License and data-distribution checks.

## Layout Notes

- North: giant observation deck (spawn + onboarding signage).
- Center: active runway and taxi network (main animation zone).
- East: terminal and apron silhouettes (diorama detail zone).
- South: control plaza with operation board and social boards.
- West: reserved expansion lane for PLATEAU model preview.

## Validation Targets

- A plane should enter camera view within 10-15 seconds after spawn.
- Full departure or arrival sequence must complete in under 60 seconds.
- Traffic mode switch should replicate to all users in under 1 second.
- Visual language should remain readable with at least 3 concurrent users.

## Open Decisions

- Deterministic schedule vs lightweight random delay model.
- Giant-only perspective vs optional human-scale sub-route.
- Minimum viable PLATEAU parcel set for first integration.

