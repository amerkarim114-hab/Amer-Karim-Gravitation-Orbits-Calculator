/**
 * Page wiring: read the inputs, ask the library, print the numbers.
 * Every calculation lives in lib.js, so the tests and the page share one implementation.
 */
const { calculate } = globalThis.GravLib;

const SIGNIFICANT = 4;

function format(value) {
  if (!Number.isFinite(value)) return '—';
  const size = Math.abs(value);
  if (size !== 0 && (size >= 1e5 || size < 1e-3)) return value.toExponential(SIGNIFICANT - 1);
  const rounded = Number(value.toPrecision(SIGNIFICANT));
  return String(rounded);
}

function show(id, rows) {
  const box = document.getElementById(id);
  box.replaceChildren();
  for (const [label, value] of rows) {
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    if (value === undefined) {
      detail.textContent = 'Check the inputs';
      detail.className = 'error';
    } else {
      detail.textContent = value;
    }
    box.append(term, detail);
  }
  box.hidden = false;
}

function number(id) {
  const field = document.getElementById(id);
  const value = Number(field.value);
  if (!Number.isFinite(value)) throw new RangeError('INVALID_INPUT');
  return value;
}

function run(id, work) {
  try {
    show(id, work());
  } catch (error) {
    const box = document.getElementById(id);
    box.replaceChildren();
    const term = document.createElement('dt');
    term.textContent = 'Problem';
    const detail = document.createElement('dd');
    detail.className = 'error';
    detail.textContent = MESSAGES[error.message] || 'That calculation could not be done.';
    box.append(term, detail);
    box.hidden = false;
  }
}

const height = () => number('height-km');
const bodyMass = () => number('body-mass');

document.getElementById('run-height').addEventListener('click', () => {
  run('out-height', () => {
    const mass = bodyMass();
    const [g] = calculate('gheight', [height()]);
    const [w] = calculate('weight', [mass, height()]);
    return [
      ['g at that height', `${format(g)} m/s²`],
      ['Weight of the body', `${format(w)} N`]
    ];
  });
});

document.getElementById('run-force').addEventListener('click', () => {
  run('out-force', () => {
    const [force] = calculate('force', [number('mass-one'), number('mass-two'), number('distance-m')]);
    return [['Force between them', `${format(force)} N`]];
  });
});

document.getElementById('run-orbit').addEventListener('click', () => {
  run('out-orbit', () => {
    const [speed, period] = calculate('orbit', [height()]);
    const [escape] = calculate('escape', [height()]);
    return [
      ['Orbital speed', `${format(speed)} m/s`],
      ['Orbital period', `${format(period / 60)} min`],
      ['Escape speed from there', `${format(escape)} m/s`]
    ];
  });
});

document.getElementById('run-energy').addEventListener('click', () => {
  run('out-energy', () => {
    const [kinetic, potential, total] = calculate('energy', [number('satellite-mass'), number('energy-km')]);
    return [
      ['Kinetic energy', `${format(kinetic)} J`],
      ['Potential energy', `${format(potential)} J`],
      ['Total energy', `${format(total)} J`]
    ];
  });
});

document.getElementById('run-kepler').addEventListener('click', () => {
  run('out-kepler', () => {
    const [period] = calculate('kepler', [number('kepler-km')]);
    return [['Period for that radius', `${format(period / 60)} min`]];
  });
});

document.getElementById('run-compare').addEventListener('click', () => {
  run('out-kepler', () => {
    const [ratio] = calculate('ratio', [number('first-radius-km'), number('second-radius-km')]);
    return [['T₁ / T₂', format(ratio)]];
  });
});

document.getElementById('run-geo').addEventListener('click', () => {
  run('out-kepler', () => {
    const [radius, altitude] = calculate('geo', []);
    return [
      ['Geostationary radius', `${format(radius / 1000)} km`],
      ['Height above the surface', `${format(altitude)} km`]
    ];
  });
});
