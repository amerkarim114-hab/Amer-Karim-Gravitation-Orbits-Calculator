import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const L = require('../lib.js');

const near = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)),
    `${actual} is not within ${tolerance} of ${expected}`);

test('Earth constants and surface gravity match the values on the page', () => {
  assert.equal(L.G, 6.674e-11);
  assert.equal(L.EARTH_MASS, 5.972e24);
  assert.equal(L.EARTH_RADIUS, 6.371e6);
  assert.ok(L.surfaceGravity() > 9.79 && L.surfaceGravity() < 9.83, 'g on the surface is about 9.8 m/s2');
});

test('gravity falls with the square of the distance from the centre', () => {
  const surface = L.gravityAtHeight(0);
  const doubled = L.gravityAtHeight(L.EARTH_RADIUS);
  near(doubled * 4, surface, 1e-12);
  const at400 = L.gravityAtHeight(400e3);
  assert.ok(at400 > 8.68 && at400 < 8.70, `g at 400 km is about 8.69, got ${at400}`);
});

test('weight is mass times g at that height', () => {
  near(L.weight(70, 0), 70 * L.gravityAtHeight(0));
  near(L.weight(70, 400e3), 70 * L.gravityAtHeight(400e3));
});

test('the force between Earth and a 70 kg body equals that body\'s weight', () => {
  near(L.forceBetween(L.EARTH_MASS, 70, L.EARTH_RADIUS), L.weight(70, 0), 1e-12);
  assert.ok(L.forceBetween(L.EARTH_MASS, 70, L.EARTH_RADIUS) > 685 && L.forceBetween(L.EARTH_MASS, 70, L.EARTH_RADIUS) < 688);
});

test('a force needs a distance greater than zero', () => {
  assert.throws(() => L.forceBetween(1, 1, 0), /DISTANCE_ZERO/);
  assert.throws(() => L.forceBetween(1, 1, -5), /DISTANCE_ZERO/);
});

test('a low Earth orbit takes about 92 minutes and moves at about 7.7 km/s', () => {
  const radius = L.EARTH_RADIUS + 400e3;
  const speed = L.orbitalSpeed(radius);
  const period = L.orbitalPeriod(radius);
  assert.ok(speed > 7600 && speed < 7700, `orbital speed at 400 km is about 7669 m/s, got ${speed}`);
  assert.ok(period > 5500 && period < 5600, `orbital period at 400 km is about 5546 s, got ${period}`);
});

test('escape speed at the surface is about 11.2 km/s and is sqrt(2) times the orbital speed', () => {
  const surface = L.escapeSpeed(L.EARTH_RADIUS);
  assert.ok(surface > 11100 && surface < 11300, `escape speed is about 11186 m/s, got ${surface}`);
  near(L.escapeSpeed(L.EARTH_RADIUS) / L.orbitalSpeed(L.EARTH_RADIUS), Math.SQRT2, 1e-12);
});

test('a satellite in a circular orbit has total energy equal to minus its kinetic energy', () => {
  const energy = L.satelliteEnergy(1000, L.EARTH_RADIUS + 400e3);
  near(energy.total, -energy.kinetic, 1e-12);
  near(energy.potential, -2 * energy.kinetic, 1e-12);
  assert.ok(energy.total < 0, 'a bound orbit has negative total energy');
});

test('the geostationary radius gives a period of one sidereal day', () => {
  const radius = L.geostationaryRadius();
  near(L.orbitalPeriod(radius), L.SIDEREAL_DAY, 1e-9);
  const altitude = L.altitudeFromRadius(radius) / 1000;
  assert.ok(altitude > 35700 && altitude < 35900, `geostationary height is about 35786 km, got ${altitude}`);
});

test('Kepler ratios agree with the periods they come from', () => {
  const low = L.EARTH_RADIUS + 400e3;
  const high = 42164e3;
  near(L.periodRatio(high, low), L.orbitalPeriod(high) / L.orbitalPeriod(low), 1e-12);
});

test('a height below the surface is refused instead of answered', () => {
  assert.throws(() => L.gravityAtHeight(-1), /INVALID_INPUT/);
  assert.throws(() => L.calculate('gheight', [-5]), /INVALID_INPUT/);
  assert.throws(() => L.calculate('orbit', [-1]), /INVALID_INPUT/);
});

test('missing, extra or non-numeric arguments are refused', () => {
  assert.throws(() => L.calculate('weight', [70]), /INVALID_INPUT/);
  assert.throws(() => L.calculate('orbit', [400, 1]), /INVALID_INPUT/);
  assert.throws(() => L.calculate('gheight', [NaN]), /INVALID_INPUT/);
  assert.throws(() => L.calculate('gheight', [Infinity]), /INVALID_INPUT/);
  assert.throws(() => L.calculate('nope', [1]), /UNKNOWN_MODE/);
});

test('every mode returns the number of values the page prints', () => {
  assert.deepEqual(L.calculate('surface', []).length, 1);
  assert.deepEqual(L.calculate('gheight', [400]).length, 1);
  assert.deepEqual(L.calculate('weight', [70, 400]).length, 1);
  assert.deepEqual(L.calculate('force', [1, 1, 1]).length, 1);
  assert.deepEqual(L.calculate('orbit', [400]).length, 2);
  assert.deepEqual(L.calculate('escape', [0]).length, 1);
  assert.deepEqual(L.calculate('energy', [1000, 400]).length, 3);
  assert.deepEqual(L.calculate('kepler', [6771]).length, 1);
  assert.deepEqual(L.calculate('ratio', [6771, 42164]).length, 1);
  assert.deepEqual(L.calculate('geo', []).length, 2);
});
