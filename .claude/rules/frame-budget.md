---
paths:
  - "src/**"
  - "examples/**"
---

# Frame budget

60 fps, or 16.7 ms per frame:

- `update()` allocates nothing: no `new`, no object or array literals, no closures, no
  `map`/`filter`. Create vectors, arrays and objects in `create()` and reuse them.
- Draw shapes once: bake Graphics into a texture at boot (`bake` in `examples/present/design/art.ts`) and
  show sprites. Never redraw a Graphics object every frame.
- Particles, bullets and enemies come from a pool: one particle emitter, or a Group with `maxSize`
  and `get()`.
- Measure before optimising, with `tests/perf.spec.ts` (its header says what it measures and why);
  copy it into the person's game for its page. Change one thing, measure again, keep the change only when the
  number improved.
