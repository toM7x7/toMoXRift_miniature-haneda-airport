# Miniature Haneda Airport

Stylized miniature airport world for XRift with visible aircraft traffic, shared operation modes, and an optional PLATEAU Haneda asset seam.

## Current State

- Giant observation-deck spawn
- Deterministic taxi / takeoff / landing loops
- Shared `normal / peak / night` traffic modes
- Social control area with XRift-native boards
- Optional local seam for `public/plateau/haneda.glb`

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run typecheck
npm run build
```

## Upload To XRift

```bash
xrift login
xrift upload world
```

## Project Notes

- Design/spec: [WORLD_SPEC.md](./WORLD_SPEC.md)
- Iteration log: [IMPROVEMENT_LOG.md](./IMPROVEMENT_LOG.md)
- PLATEAU seam notes: [public/plateau/README.md](./public/plateau/README.md)
- XRift config: [xrift.json](./xrift.json)

## GitHub Setup

Create the remote repository first, then connect and push:

```bash
git remote add origin git@github.com:<your-account>/miniature-haneda-airport.git
git push -u origin main
```

