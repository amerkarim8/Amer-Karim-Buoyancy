# Amer Karim — Buoyancy and Flotation

The flotation part of the mechanics course as a working page: the upthrust on a submerged or partly submerged body,
the apparent weight it leaves, the fraction of a floating body that stays under the surface, the density behind a
measured floating fraction, and the load a floating body can still carry before it sinks.

Live page: <https://amerkarim8.github.io/Amer-Karim-Buoyancy/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The upthrust** = fluid density × displaced volume × g, with the displaced volume printed, and a slider for the
  immersed fraction so a partly submerged body is the same calculation with a smaller volume.
- **The apparent weight** = weight − upthrust, with a plain statement of whether the body floats, since a negative
  apparent weight is exactly that.
- **The floating fraction**: a body of density 600 in water floats with 0.6 of itself under the surface, which is
  the density ratio, and the page shows the part above too.
- **The density from a measured fraction**, which is how a hydrometer is read.
- **The load a floating body can carry**: (fluid density − body density) × volume, in kilograms and in newtons,
  which is the question behind "how many people can this raft hold".
- Refusals: a zero or negative volume, mass or density, an immersed fraction outside 0 to 1, and a body denser than
  the liquid where floating or carrying a load was asked for.

## Worked cases

- A 5 kg body of 0.001 m³ in water weighs 49.05 N, displaces 0.001 m³, gets 9.81 N of upthrust and has an apparent
  weight of 39.24 N, so it sinks.
- The same volume at 0.5 kg has a negative apparent weight, so it floats.
- A 0.5 m³ body of density 600 floats with 0.6 under the water and can carry another 200 kg.

## What it does not do

No stability or metacentric height, no surface tension, no temperature dependence of density, and no fluid flow. The
body is a single density throughout, not a hollow shell with its own structure.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks the upthrust fully and
partly submerged, a denser liquid, the apparent weight of a body that sinks and one that rises, three floating
fractions including a liquid other than water, two densities recovered from a measured fraction, the load capacity
with its body mass and maximum load, every refusal, and that the file defines its global in a bare context with no
module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, two sections, Arabic labels, numbers isolated left to right.
- `test/buoyancy.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.