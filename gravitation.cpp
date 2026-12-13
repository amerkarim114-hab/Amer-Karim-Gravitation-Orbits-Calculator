// Gravitation and orbits in C++, the same modes and the same formulas as lib.js.
#include <cmath>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>

namespace {

constexpr double G = 6.674e-11;
constexpr double EARTH_MASS = 5.972e24;
constexpr double EARTH_RADIUS = 6.371e6;
constexpr double SIDEREAL_DAY = 86164;

struct InputError : std::runtime_error {
    explicit InputError(const std::string& code) : std::runtime_error(code) {}
};

void expectCount(const std::vector<double>& values, std::size_t expected) {
    if (values.size() != expected) throw InputError("INVALID_INPUT");
    for (double value : values) {
        if (!std::isfinite(value)) throw InputError("INVALID_INPUT");
    }
}

void expectHeight(double h) {
    if (!(h >= 0)) throw InputError("INVALID_INPUT");
}

double surfaceGravity() {
    return G * EARTH_MASS / (EARTH_RADIUS * EARTH_RADIUS);
}

double gravityAtHeight(double h) {
    expectHeight(h);
    return G * EARTH_MASS / ((EARTH_RADIUS + h) * (EARTH_RADIUS + h));
}

double orbitalSpeed(double radius) {
    if (!(radius > 0)) throw InputError("INVALID_INPUT");
    return std::sqrt(G * EARTH_MASS / radius);
}

double orbitalPeriod(double radius) {
    return 2 * M_PI * radius / orbitalSpeed(radius);
}

double escapeSpeed(double radius) {
    if (!(radius > 0)) throw InputError("INVALID_INPUT");
    return std::sqrt(2 * G * EARTH_MASS / radius);
}

double radiusFromPeriod(double period) {
    if (!(period > 0)) throw InputError("INVALID_INPUT");
    return std::cbrt(G * EARTH_MASS * period * period / (4 * M_PI * M_PI));
}

std::vector<double> calculate(const std::string& mode, const std::vector<double>& values) {
    if (mode == "surface") {
        expectCount(values, 0);
        return {surfaceGravity()};
    }
    if (mode == "gheight") {
        expectCount(values, 1);
        return {gravityAtHeight(values[0] * 1000)};
    }
    if (mode == "weight") {
        expectCount(values, 2);
        return {values[0] * gravityAtHeight(values[1] * 1000)};
    }
    if (mode == "force") {
        expectCount(values, 3);
        if (!(values[2] > 0)) throw InputError("DISTANCE_ZERO");
        return {G * values[0] * values[1] / (values[2] * values[2])};
    }
    if (mode == "orbit") {
        expectCount(values, 1);
        expectHeight(values[0]);
        const double radius = EARTH_RADIUS + values[0] * 1000;
        return {orbitalSpeed(radius), orbitalPeriod(radius)};
    }
    if (mode == "escape") {
        expectCount(values, 1);
        expectHeight(values[0]);
        return {escapeSpeed(EARTH_RADIUS + values[0] * 1000)};
    }
    if (mode == "energy") {
        expectCount(values, 2);
        expectHeight(values[1]);
        const double radius = EARTH_RADIUS + values[1] * 1000;
        const double kinetic = G * EARTH_MASS * values[0] / (2 * radius);
        const double potential = -G * EARTH_MASS * values[0] / radius;
        return {kinetic, potential, kinetic + potential};
    }
    if (mode == "kepler") {
        expectCount(values, 1);
        if (!(values[0] > 0)) throw InputError("INVALID_INPUT");
        return {orbitalPeriod(values[0] * 1000)};
    }
    if (mode == "ratio") {
        expectCount(values, 2);
        if (!(values[0] > 0) || !(values[1] > 0)) throw InputError("INVALID_INPUT");
        return {std::pow(values[0] / values[1], 1.5)};
    }
    if (mode == "geo") {
        expectCount(values, 0);
        const double radius = radiusFromPeriod(SIDEREAL_DAY);
        return {radius, (radius - EARTH_RADIUS) / 1000};
    }
    throw InputError("UNKNOWN_MODE");
}

}  // namespace

int main() {
    std::cout << std::setprecision(17);
    std::string line;
    while (std::getline(std::cin, line)) {
        std::istringstream stream(line);
        std::string mode;
        if (!(stream >> mode)) continue;
        std::vector<double> values;
        std::string token;
        bool badNumber = false;
        while (stream >> token) {
            try {
                std::size_t used = 0;
                const double value = std::stod(token, &used);
                if (used != token.size()) badNumber = true;
                values.push_back(value);
            } catch (const std::exception&) {
                badNumber = true;
                values.push_back(std::nan(""));
            }
        }
        try {
            if (badNumber) throw InputError("INVALID_INPUT");
            const std::vector<double> out = calculate(mode, values);
            std::cout << "OK";
            for (double value : out) std::cout << ' ' << value;
            std::cout << '\n';
        } catch (const InputError& error) {
            std::cout << "ERROR " << error.what() << '\n';
        }
    }
    return 0;
}
