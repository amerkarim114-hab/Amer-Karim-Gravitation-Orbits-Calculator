"""Gravitation and orbits in Python, the same modes and the same formulas as lib.js."""
import sys
from math import isfinite, pi, sqrt

G = 6.674e-11
EARTH_MASS = 5.972e24
EARTH_RADIUS = 6.371e6
SIDEREAL_DAY = 86164


def _numbers(values, count):
    if len(values) != count or not all(isfinite(v) for v in values):
        raise ValueError('INVALID_INPUT')


def _height(h):
    if not h >= 0:
        raise ValueError('INVALID_INPUT')


def surface_gravity(mass=EARTH_MASS, radius=EARTH_RADIUS):
    if not radius > 0:
        raise ValueError('INVALID_INPUT')
    return G * mass / (radius * radius)


def gravity_at_height(h, mass=EARTH_MASS, radius=EARTH_RADIUS):
    _height(h)
    if not radius > 0:
        raise ValueError('INVALID_INPUT')
    return G * mass / ((radius + h) * (radius + h))


def weight(m, h, mass=EARTH_MASS, radius=EARTH_RADIUS):
    return m * gravity_at_height(h, mass, radius)


def force_between(m1, m2, distance):
    if not distance > 0:
        raise ValueError('DISTANCE_ZERO')
    return G * m1 * m2 / (distance * distance)


def orbital_speed(radius, mass=EARTH_MASS):
    if not radius > 0:
        raise ValueError('INVALID_INPUT')
    return sqrt(G * mass / radius)


def orbital_period(radius, mass=EARTH_MASS):
    return 2 * pi * radius / orbital_speed(radius, mass)


def escape_speed(radius, mass=EARTH_MASS):
    if not radius > 0:
        raise ValueError('INVALID_INPUT')
    return sqrt(2 * G * mass / radius)


def radius_from_period(period, mass=EARTH_MASS):
    if not period > 0:
        raise ValueError('INVALID_INPUT')
    return (G * mass * period * period / (4 * pi * pi)) ** (1 / 3)


def satellite_energy(m, radius, mass=EARTH_MASS):
    kinetic = G * mass * m / (2 * radius)
    potential = -G * mass * m / radius
    return kinetic, potential, kinetic + potential


def period_ratio(a1, a2):
    if not a1 > 0 or not a2 > 0:
        raise ValueError('INVALID_INPUT')
    return (a1 / a2) ** 1.5


def geostationary_radius():
    return radius_from_period(SIDEREAL_DAY)


def calculate(mode, values):
    _numbers(values, len(values))
    if mode == 'surface':
        _numbers(values, 0)
        return [surface_gravity()]
    if mode == 'gheight':
        _numbers(values, 1)
        return [gravity_at_height(values[0] * 1000)]
    if mode == 'weight':
        _numbers(values, 2)
        return [weight(values[0], values[1] * 1000)]
    if mode == 'force':
        _numbers(values, 3)
        return [force_between(values[0], values[1], values[2])]
    if mode == 'orbit':
        _numbers(values, 1)
        _height(values[0])
        radius = EARTH_RADIUS + values[0] * 1000
        return [orbital_speed(radius), orbital_period(radius)]
    if mode == 'escape':
        _numbers(values, 1)
        _height(values[0])
        return [escape_speed(EARTH_RADIUS + values[0] * 1000)]
    if mode == 'energy':
        _numbers(values, 2)
        _height(values[1])
        return list(satellite_energy(values[0], EARTH_RADIUS + values[1] * 1000))
    if mode == 'kepler':
        _numbers(values, 1)
        if not values[0] > 0:
            raise ValueError('INVALID_INPUT')
        return [orbital_period(values[0] * 1000)]
    if mode == 'ratio':
        _numbers(values, 2)
        return [period_ratio(values[0], values[1])]
    if mode == 'geo':
        _numbers(values, 0)
        radius = geostationary_radius()
        return [radius, (radius - EARTH_RADIUS) / 1000]
    raise ValueError('UNKNOWN_MODE')


def main(lines):
    for line in lines:
        parts = line.split()
        if not parts:
            continue
        mode, tokens = parts[0], parts[1:]
        try:
            try:
                values = [float(token) for token in tokens]
            except ValueError:
                raise ValueError('INVALID_INPUT')
            out = calculate(mode, values)
            print('OK', *[repr(v) for v in out])
        except ValueError as error:
            print('ERROR', error.args[0])


if __name__ == '__main__':
    main(sys.stdin.read().splitlines())
