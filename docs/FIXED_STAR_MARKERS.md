# Fixed-star markers

The chart renderer can draw markers for stellar positions calculated and
selected by its host. `TemaRender.fixedStars` is optional and absent by default:

```ts
theme.fixedStars = [{id: 1, longitude: 42, magnitude: null}];
```

Values in the example are fictional. A marker has a unique positive integer
`id` at most 1,000,000, a finite ecliptic `longitude` in `[0, 360)` and either a
finite magnitude in `[-10, 20]` or `null`. Invalid or duplicate entries are
ignored; only the first 2,048 input entries are examined and at most 32 valid
markers are rendered. Hosts should explain their own selection and truncation.
Unknown magnitude gets a neutral visual size rather than a numerical estimate.

The existing collision layout may displace a marker visually; the original
longitude is kept in `userData.trueLongitude`. This is an optional static layer,
with no axis contacts, labels, selection handlers, animation, astronomy,
catalogue or external assets. It can appear on any chart scene when the host
supplies it. The mobile host chooses when to pass the layer. The service's
existing scene cleanup disposes marker geometry and materials; direct callers of
the lower-level scene builder remain responsible for disposing their scene.

The implementation adapts the Desktop integration in commit `85f3250`. Geometry
tests cover identities, collision placement, missing magnitude, bounds and dense
input. Browser, offline and PNG regression checks use synthetic assets; they do
not certify real artwork, physical devices, star data, astronomical accuracy,
production compatibility or redistribution rights.
