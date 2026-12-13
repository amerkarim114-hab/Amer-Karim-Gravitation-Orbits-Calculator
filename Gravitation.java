// Gravitation and orbits in Java, the same modes and the same formulas as lib.js.
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

public final class Gravitation {

    private static final double G = 6.674e-11;
    private static final double EARTH_MASS = 5.972e24;
    private static final double EARTH_RADIUS = 6.371e6;
    private static final double SIDEREAL_DAY = 86164;

    private static final class InputError extends Exception {
        InputError(String code) {
            super(code);
        }
    }

    private static void expectCount(List<Double> values, int expected) throws InputError {
        if (values.size() != expected) {
            throw new InputError("INVALID_INPUT");
        }
        for (double value : values) {
            if (!Double.isFinite(value)) {
                throw new InputError("INVALID_INPUT");
            }
        }
    }

    private static void expectHeight(double h) throws InputError {
        if (!(h >= 0)) {
            throw new InputError("INVALID_INPUT");
        }
    }

    private static double surfaceGravity() {
        return G * EARTH_MASS / (EARTH_RADIUS * EARTH_RADIUS);
    }

    private static double gravityAtHeight(double h) throws InputError {
        expectHeight(h);
        return G * EARTH_MASS / ((EARTH_RADIUS + h) * (EARTH_RADIUS + h));
    }

    private static double orbitalSpeed(double radius) throws InputError {
        if (!(radius > 0)) {
            throw new InputError("INVALID_INPUT");
        }
        return Math.sqrt(G * EARTH_MASS / radius);
    }

    private static double orbitalPeriod(double radius) throws InputError {
        return 2 * Math.PI * radius / orbitalSpeed(radius);
    }

    private static double escapeSpeed(double radius) throws InputError {
        if (!(radius > 0)) {
            throw new InputError("INVALID_INPUT");
        }
        return Math.sqrt(2 * G * EARTH_MASS / radius);
    }

    private static double radiusFromPeriod(double period) throws InputError {
        if (!(period > 0)) {
            throw new InputError("INVALID_INPUT");
        }
        return Math.cbrt(G * EARTH_MASS * period * period / (4 * Math.PI * Math.PI));
    }

    private static double[] calculate(String mode, List<Double> values) throws InputError {
        switch (mode) {
            case "surface":
                expectCount(values, 0);
                return new double[] {surfaceGravity()};
            case "gheight":
                expectCount(values, 1);
                return new double[] {gravityAtHeight(values.get(0) * 1000)};
            case "weight":
                expectCount(values, 2);
                return new double[] {values.get(0) * gravityAtHeight(values.get(1) * 1000)};
            case "force":
                expectCount(values, 3);
                if (!(values.get(2) > 0)) {
                    throw new InputError("DISTANCE_ZERO");
                }
                return new double[] {G * values.get(0) * values.get(1) / (values.get(2) * values.get(2))};
            case "orbit": {
                expectCount(values, 1);
                expectHeight(values.get(0));
                double radius = EARTH_RADIUS + values.get(0) * 1000;
                return new double[] {orbitalSpeed(radius), orbitalPeriod(radius)};
            }
            case "escape":
                expectCount(values, 1);
                expectHeight(values.get(0));
                return new double[] {escapeSpeed(EARTH_RADIUS + values.get(0) * 1000)};
            case "energy": {
                expectCount(values, 2);
                expectHeight(values.get(1));
                double radius = EARTH_RADIUS + values.get(1) * 1000;
                double kinetic = G * EARTH_MASS * values.get(0) / (2 * radius);
                double potential = -G * EARTH_MASS * values.get(0) / radius;
                return new double[] {kinetic, potential, kinetic + potential};
            }
            case "kepler":
                expectCount(values, 1);
                if (!(values.get(0) > 0)) {
                    throw new InputError("INVALID_INPUT");
                }
                return new double[] {orbitalPeriod(values.get(0) * 1000)};
            case "ratio":
                expectCount(values, 2);
                if (!(values.get(0) > 0) || !(values.get(1) > 0)) {
                    throw new InputError("INVALID_INPUT");
                }
                return new double[] {Math.pow(values.get(0) / values.get(1), 1.5)};
            case "geo": {
                expectCount(values, 0);
                double radius = radiusFromPeriod(SIDEREAL_DAY);
                return new double[] {radius, (radius - EARTH_RADIUS) / 1000};
            }
            default:
                throw new InputError("UNKNOWN_MODE");
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder output = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            String trimmed = line.trim();
            if (trimmed.isEmpty()) {
                continue;
            }
            String[] parts = trimmed.split("\\s+");
            List<Double> values = new ArrayList<>();
            boolean badNumber = false;
            for (int i = 1; i < parts.length; i++) {
                try {
                    values.add(Double.parseDouble(parts[i]));
                } catch (NumberFormatException error) {
                    badNumber = true;
                    values.add(Double.NaN);
                }
            }
            try {
                if (badNumber) {
                    throw new InputError("INVALID_INPUT");
                }
                double[] results = calculate(parts[0], values);
                output.append("OK");
                for (double value : results) {
                    output.append(' ').append(Double.toString(value));
                }
                output.append('\n');
            } catch (InputError error) {
                output.append("ERROR ").append(error.getMessage()).append('\n');
            }
        }
        System.out.print(output);
    }
}
