/**
 * Gravitation and orbits: the physics, with no page code in it.
 * Units throughout: metres, kilograms, seconds, newtons.
 * Works as a browser global (GravLib) and as a CommonJS module for the tests.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GravLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const G = 6.674e-11;
  const EARTH_MASS = 5.972e24;
  const EARTH_RADIUS = 6.371e6;
  const SIDEREAL_DAY = 86164;

  function assertNumbers(values) {
    for (const value of values) {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new RangeError('INVALID_INPUT');
      }
    }
  }

  function assertCount(values, expected) {
    if (values.length !== expected) throw new RangeError('INVALID_INPUT');
  }

  function assertHeight(h) {
    if (!(h >= 0)) throw new RangeError('INVALID_INPUT');
  }

  function surfaceGravity(mass, radius) {
    const m = mass === undefined ? EARTH_MASS : mass;
    const r = radius === undefined ? EARTH_RADIUS : radius;
    assertNumbers([m, r]);
    if (!(r > 0)) throw new RangeError('INVALID_INPUT');
    return G * m / (r * r);
  }

  function gravityAtHeight(h, mass, radius) {
    const m = mass === undefined ? EARTH_MASS : mass;
    const r = radius === undefined ? EARTH_RADIUS : radius;
    assertNumbers([h, m, r]);
    assertHeight(h);
    if (!(r > 0)) throw new RangeError('INVALID_INPUT');
    return G * m / ((r + h) * (r + h));
  }

  function weight(m, h, mass, radius) {
    assertNumbers([m, h]);
    return m * gravityAtHeight(h, mass, radius);
  }

  function forceBetween(m1, m2, distance) {
    assertNumbers([m1, m2, distance]);
    if (!(distance > 0)) throw new RangeError('DISTANCE_ZERO');
    return G * m1 * m2 / (distance * distance);
  }

  function orbitalSpeed(radius, mass) {
    const m = mass === undefined ? EARTH_MASS : mass;
    assertNumbers([radius, m]);
    if (!(radius > 0)) throw new RangeError('INVALID_INPUT');
    return Math.sqrt(G * m / radius);
  }

  function orbitalPeriod(radius, mass) {
    return 2 * Math.PI * radius / orbitalSpeed(radius, mass);
  }

  function escapeSpeed(radius, mass) {
    const m = mass === undefined ? EARTH_MASS : mass;
    assertNumbers([radius, m]);
    if (!(radius > 0)) throw new RangeError('INVALID_INPUT');
    return Math.sqrt(2 * G * m / radius);
  }

  function radiusFromPeriod(period, mass) {
    const m = mass === undefined ? EARTH_MASS : mass;
    assertNumbers([period, m]);
    if (!(period > 0)) throw new RangeError('INVALID_INPUT');
    return Math.cbrt(G * m * period * period / (4 * Math.PI * Math.PI));
  }

  function satelliteEnergy(m, radius, mass) {
    const planet = mass === undefined ? EARTH_MASS : mass;
    assertNumbers([m, radius, planet]);
    const kinetic = G * planet * m / (2 * radius);
    const potential = -G * planet * m / radius;
    return { kinetic, potential, total: kinetic + potential, speed: orbitalSpeed(radius, planet) };
  }

  function periodRatio(a1, a2) {
    assertNumbers([a1, a2]);
    if (!(a1 > 0) || !(a2 > 0)) throw new RangeError('INVALID_INPUT');
    return Math.pow(a1 / a2, 1.5);
  }

  function geostationaryRadius() {
    return radiusFromPeriod(SIDEREAL_DAY);
  }

  function altitudeFromRadius(radius) {
    assertNumbers([radius]);
    return radius - EARTH_RADIUS;
  }

  /**
   * One entry point for every language: mode plus numbers in, array of numbers out.
   * Every argument that carries a height arrives in kilometres and is converted here.
   */
  function calculate(mode, values) {
    assertNumbers(values);
    switch (mode) {
      case 'surface':
        assertCount(values, 0);
        return [surfaceGravity()];
      case 'gheight':
        assertCount(values, 1);
        return [gravityAtHeight(values[0] * 1000)];
      case 'weight':
        assertCount(values, 2);
        return [weight(values[0], values[1] * 1000)];
      case 'force':
        assertCount(values, 3);
        return [forceBetween(values[0], values[1], values[2])];
      case 'orbit': {
        assertCount(values, 1);
        const radius = EARTH_RADIUS + values[0] * 1000;
        assertHeight(values[0]);
        return [orbitalSpeed(radius), orbitalPeriod(radius)];
      }
      case 'escape':
        assertCount(values, 1);
        assertHeight(values[0]);
        return [escapeSpeed(EARTH_RADIUS + values[0] * 1000)];
      case 'energy': {
        assertCount(values, 2);
        assertHeight(values[1]);
        const energy = satelliteEnergy(values[0], EARTH_RADIUS + values[1] * 1000);
        return [energy.kinetic, energy.potential, energy.total];
      }
      case 'kepler':
        assertCount(values, 1);
        if (!(values[0] > 0)) throw new RangeError('INVALID_INPUT');
        return [orbitalPeriod(values[0] * 1000)];
      case 'ratio':
        assertCount(values, 2);
        return [periodRatio(values[0], values[1])];
      case 'geo': {
        assertCount(values, 0);
        const radius = geostationaryRadius();
        return [radius, altitudeFromRadius(radius) / 1000];
      }
      default:
        throw new RangeError('UNKNOWN_MODE');
    }
  }

  return {
    G,
    EARTH_MASS,
    EARTH_RADIUS,
    SIDEREAL_DAY,
    surfaceGravity,
    gravityAtHeight,
    weight,
    forceBetween,
    orbitalSpeed,
    orbitalPeriod,
    escapeSpeed,
    radiusFromPeriod,
    satelliteEnergy,
    periodRatio,
    geostationaryRadius,
    altitudeFromRadius,
    calculate
  };
});
