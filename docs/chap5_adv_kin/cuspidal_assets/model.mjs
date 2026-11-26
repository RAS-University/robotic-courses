// Orthogonal 3R teaching family, adapted from ENG-654's cuspidalityLecture.js.
// Standard DH: a=[offset,2,1.5], d=[0,1,0], alpha=[pi/2,pi/2,0].
// Units: metres and radians. All joints are ideal and unlimited.
export const PI = Math.PI;
export const wrap = x => ((x + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
export const torusDistance = (a, b) => Math.hypot(...a.map((x, i) => wrap(x - b[i])));

export function fk(q, offset = 1) {
  const [q1, q2, q3] = q, h = 2 + 1.5 * Math.cos(q3), b = 1 + 1.5 * Math.sin(q3);
  const r = offset + h * Math.cos(q2);
  return [Math.cos(q1) * r + Math.sin(q1) * b,
    Math.sin(q1) * r - Math.cos(q1) * b, h * Math.sin(q2)];
}

export function section(q, offset = 1) {
  const p = fk([0, ...q], offset);
  return [Math.hypot(p[0], p[1]), p[2]];
}

export function determinant(q, offset = 1) {
  const [, q2, q3] = q, c3 = Math.cos(q3), s3 = Math.sin(q3);
  return .75 * (3 * c3 + 4) * (Math.cos(q2) * (c3 - 2 * s3) - offset * s3);
}

// Derivative subdivision isolates simple real roots on monotone intervals.
// This is a floating-point teaching solver; FK validation rejects spurious roots.
export function realRoots(coefficients) {
  let c = coefficients.slice(), scale = Math.max(...c.map(Math.abs));
  if (!scale) return [];
  c = c.map(x => x / scale);
  while (c.length > 1 && Math.abs(c.at(-1)) < 1e-13) c.pop();
  if (c.length === 1) return [];
  if (c.length === 2) return [-c[0] / c[1]];
  const evaluate = x => c.reduceRight((y, v) => y * x + v, 0);
  const bound = 1 + Math.max(...c.slice(0, -1).map(x => Math.abs(x / c.at(-1))));
  const stationary = realRoots(c.slice(1).map((x, i) => (i + 1) * x)).filter(x => Math.abs(x) < bound);
  const cuts = [-bound, ...stationary, bound], roots = [];
  const residualScale = x => c.reduceRight((y, v) => y * Math.abs(x) + Math.abs(v), 0);
  for (const x of stationary) if (Math.abs(evaluate(x)) < 1e-11 * residualScale(x)) roots.push(x);
  for (let i = 1; i < cuts.length; i++) {
    let lo = cuts[i - 1], hi = cuts[i], flo = evaluate(lo);
    if (flo * evaluate(hi) >= 0) continue;
    for (let j = 0; j < 80; j++) {
      const mid = (lo + hi) / 2, fm = evaluate(mid);
      if (flo * fm <= 0) hi = mid;
      else { lo = mid; flo = fm; }
    }
    roots.push((lo + hi) / 2);
  }
  return roots.sort((a, b) => a - b).filter((x, i, a) => !i || Math.abs(x - a[i - 1]) > 1e-7 * Math.max(1, Math.abs(x)));
}

function square(c) {
  const result = Array(2 * c.length - 1).fill(0);
  c.forEach((a, i) => c.forEach((b, j) => { result[i + j] += a * b; }));
  return result;
}

export function inversePolynomial(rho, z, offset = 1) {
  const k = rho * rho + z * z - offset * offset - 7.25;
  const n = square([k - 6, -6, k + 6]), h = square([3.5, 0, .5]);
  return n.map((x, i) => x + 4 * offset * offset * z * z * [1, 0, 2, 0, 1][i] - 4 * offset * offset * h[i]);
}

export function inverseSection([rho, z], offset = 1) {
  if (!Number.isFinite(rho) || !Number.isFinite(z) || rho < 1e-10) return [];
  const solutions = [], target = [rho, 0, z];
  function add(q2, q3) {
    const h = 2 + 1.5 * Math.cos(q3), b = 1 + 1.5 * Math.sin(q3);
    const q = [wrap(Math.atan2(b, offset + h * Math.cos(q2))), wrap(q2), wrap(q3)];
    if (Math.hypot(...fk(q, offset).map((x, i) => x - target[i])) > 1e-6) return;
    if (!solutions.some(x => torusDistance(x, q) < 1e-5)) solutions.push(q);
  }
  if (Math.abs(offset) < 1e-10) {
    const value = (rho * rho + z * z - 7.25) / Math.sqrt(45), phase = Math.atan2(3, 6);
    if (Math.abs(value) > 1 + 1e-10) return [];
    const angle = Math.acos(Math.max(-1, Math.min(1, value)));
    for (const q3 of [phase - angle, phase + angle]) {
      const s2 = z / (2 + 1.5 * Math.cos(q3));
      if (Math.abs(s2) > 1 + 1e-10) continue;
      const q2 = Math.asin(Math.max(-1, Math.min(1, s2)));
      add(q2, q3); add(PI - q2, q3);
    }
  } else {
    const k = rho * rho + z * z - offset * offset - 7.25;
    const candidates = realRoots(inversePolynomial(rho, z, offset)).map(t => 2 * Math.atan(t));
    // The half-angle chart omits q3=pi; check that physical angle explicitly.
    candidates.push(PI);
    for (const q3 of candidates) {
      const h = 2 + 1.5 * Math.cos(q3);
      const c2 = (k - 6 * Math.cos(q3) - 3 * Math.sin(q3)) / (2 * offset * h);
      const s2 = z / h;
      if (Math.abs(c2 * c2 + s2 * s2 - 1) < 1e-6) add(Math.atan2(s2, c2), q3);
    }
  }
  return solutions.sort((a, b) => a[1] - b[1] || a[2] - b[2]);
}

// Exact parameterization from ENG-654 determinantMap.js; no contour ambiguity
// at the crossing singular curves in the zero-offset case.
export function singularCurves(offset = 1, samples = 720) {
  if (offset === 0) {
    const angle = Math.atan(.5);
    return [-PI / 2, PI / 2].map(q2 => Array.from({length: samples + 1}, (_, i) => [q2, -PI + 2 * PI * i / samples]))
      .concat([angle, angle - PI].map(q3 => Array.from({length: samples + 1}, (_, i) => [-PI + 2 * PI * i / samples, q3])));
  }
  const lines = [];
  for (let branch = -1; branch <= 1; branch++) {
    let line = [];
    for (let i = 0; i <= samples; i++) {
      const q2 = -PI + 2 * PI * i / samples, c2 = Math.cos(q2);
      const q3 = Math.atan2(c2, 2 * c2 + offset) + branch * PI;
      if (q3 >= -PI && q3 <= PI) line.push([q2, q3]);
      else if (line.length) { if (line.length > 1) lines.push(line); line = []; }
    }
    if (line.length > 1) lines.push(line);
  }
  return lines;
}

// A path in the (q2,q3) torus is lifted to the full position robot by choosing
// q1 continuously so that the end point remains in the half-plane y=0,x>0.
export function liftSectionPath(path, offset = 1) {
  let previous = null;
  return path.map(([q2, q3]) => {
    const angle = Math.atan2(1 + 1.5 * Math.sin(q3), offset + (2 + 1.5 * Math.cos(q3)) * Math.cos(q2));
    const q1 = previous == null ? angle : previous + wrap(angle - previous);
    previous = q1;
    return [q1, q2, q3];
  });
}

// Dimensionless Whitney cusp normal form and an analytic nonsingular witness.
export function cuspWitness(s) {
  const t = Math.sin(PI * s), u = -1 + 2 * t, v = -Math.cos(PI * s);
  return {u, v, w: v * v * v + u * v, determinant: 3 * v * v + u};
}
