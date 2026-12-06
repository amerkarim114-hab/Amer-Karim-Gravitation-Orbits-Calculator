(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.GravLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var G = 6.674e-11, M = 5.972e24, R = 6.371e6, PI = Math.PI;

  function gSurface(mass, radius) {
    mass = mass || M; radius = radius || R;
    return G * mass / (radius * radius);
  }
  function gAtHeight(h, mass, radius) {
    mass = mass || M; radius = radius || R;
    return G * mass / Math.pow(radius + h, 2);
  }
  function weight(m, h, mass, radius) { return m * gAtHeight(h || 0, mass, radius); }
  function force(m1, m2, r) {
    if (!r) return { ok: false, reason: 'distance must not be zero' };
    return { ok: true, F: G * m1 * m2 / (r * r) };
  }
  function orbitalSpeed(r, mass) { mass = mass || M; return Math.sqrt(G * mass / r); }
  function orbitalPeriod(r, mass) { mass = mass || M; return 2 * PI * r / orbitalSpeed(r, mass); }
  function escapeSpeed(r, mass) { mass = mass || M; return Math.sqrt(2 * G * mass / r); }
  function orbitalRadiusFromPeriod(T, mass) {
    mass = mass || M;
    return Math.pow(G * mass * T * T / (4 * PI * PI), 1 / 3);
  }
  function keplerThird(a, mass) { return orbitalPeriod(a, mass); }
  function satelliteEnergy(m, r, mass) {
    mass = mass || M;
    var ke = G * mass * m / (2 * r);
    var pe = -G * mass * m / r;
    return { ke: ke, pe: pe, total: ke + pe, speed: orbitalSpeed(r, mass) };
  }
  function geostationaryRadius() { return orbitalRadiusFromPeriod(86164); }
  function altitudeFromRadius(r) { return r - R; }
  function periodRatio(a1, a2) { return Math.pow(a1 / a2, 1.5); }
  function gRatio(h) { return gAtHeight(h) / gSurface(); }
  return {
    G: G, M: M, R: R,
    gSurface: gSurface, gAtHeight: gAtHeight, weight: weight, force: force,
    orbitalSpeed: orbitalSpeed, orbitalPeriod: orbitalPeriod, escapeSpeed: escapeSpeed,
    orbitalRadiusFromPeriod: orbitalRadiusFromPeriod, keplerThird: keplerThird,
    satelliteEnergy: satelliteEnergy, geostationaryRadius: geostationaryRadius,
    altitudeFromRadius: altitudeFromRadius, periodRatio: periodRatio, gRatio: gRatio
  };
});
