<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim — Gravitation and Orbits Calculator

Newton's law of gravitation, g at a height, weight, orbital speed and period, escape speed, satellite
energy and Kepler's third law, as a page that answers with the formula and the number. Built for the
Egyptian Thanawiya gravitation chapter by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Gravitation-Orbits-Calculator/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Gravitation-Orbits-Calculator

Earth is built in: M = 5.972×10²⁴ kg, R = 6371 km, G = 6.674×10⁻¹¹ N·m²/kg².

## What it answers

| Panel | Question | Formula |
|---|---|---|
| 1 | g and the weight of a body at a height | g = GM / (R + h)², W = mg |
| 2 | Force between two masses | F = G m₁ m₂ / r² |
| 3 | Orbital speed, period and escape speed | v = √(GM/r), T = 2πr/v, v_esc = √(2GM/r) |
| 4 | Energy of a satellite in a circular orbit | KE = GMm/2r, PE = −GMm/r, E = −GMm/2r |
| 5 | Kepler's third law | T² ∝ a³, geostationary radius from a sidereal day |

Heights on the page are in kilometres and are converted to metres inside the library, so nothing in
the page has to remember which unit it is holding.

## Run it in four languages

Every language takes the same modes and prints the same numbers. One mode per line, numbers after it.

```bash
node cli.mjs orbit 400                 # JavaScript (Node 18+)
python3 gravitation.py orbit 400       # Python 3
g++ -std=c++17 -O2 gravitation.cpp -o gravitation && ./gravitation orbit 400
java Gravitation.java orbit 400        # Java 11+
```

Modes: `surface`, `gheight <h_km>`, `weight <m> <h_km>`, `force <m1> <m2> <r_m>`, `orbit <h_km>`,
`escape <h_km>`, `energy <m> <h_km>`, `kepler <a_km>`, `ratio <a1_km> <a2_km>`, `geo`.
Good lines start with `OK` and carry the numbers in order; refused input starts with `ERROR` and the
reason (`INVALID_INPUT`, `DISTANCE_ZERO`, `UNKNOWN_MODE`).

## Tests

```bash
npm test            # node --test: 13 tests against lib.js, including the physics anchors
python3 verify.py   # the 19 stored cases in cases.json, in all four languages
```

The anchors are real textbook values rather than the library checking itself: g on the surface about
9.8 m/s², g at 400 km about 8.69, escape speed about 11.2 km/s, a 400 km orbit about 92 minutes, and
the geostationary height about 35786 km. `verify.py` compiles the C++ and runs the Python, C++ and
Java versions against the same fixtures, so a formula that drifts in one language fails there.

## What it refuses instead of answering

- A height below the surface (a negative altitude is not a place).
- A distance of zero in the force panel, which would divide by zero.
- A missing, extra or non-numeric argument, including a token that is not a number.
- An unknown mode.

## Layout

```
index.html        the five panels
style.css         the styling
app.mjs           reads the fields, calls lib.js, prints the numbers
lib.js            the physics (browser global GravLib, or require in Node)
cli.mjs           the same physics from a terminal
gravitation.py    Python version
gravitation.cpp   C++ version
Gravitation.java  Java version
cases.json        the shared fixtures
verify.py         runs the fixtures in all four languages
gravitation.test.mjs  the node:test suite
```

## Limits

- Earth only, and a two-body problem: no other planets, no perturbations, no drag.
- Circular orbits for the energy panel; an elliptical orbit needs the semi-major axis instead.
- Results are rounded to 4 significant figures on the page; the CLI prints full precision.

By Amer Karim.
