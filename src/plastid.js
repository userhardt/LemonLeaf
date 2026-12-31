// Shape of the chloroplast the zoom dives into, shared by the cell (µm) and by the nanometre model:
// a thin meniscus, flat against the wall. Semi-axes in nm: x long, y thin (the grana stack along y),
// z width. In the Citrus micrographs the chloroplasts are plates ~4-6 µm long and ~1-1.5 µm thick that
// follow the curve of the wall, not free ellipsoids.
export const CHL_AX = [2500, 760, 1750];
// How much of the wall the chloroplasts cover: 0.32 +- 0.02 of the surface that faces the air (Sc/Sm) in mandarin, a parent
// of Rangpur lime, the lowest of fifteen species (Tomas et al. 2013, README). No count per cell was found for Citrus, so the
// number follows from this: that share of the wall, over the ~12 µm² that each one covers. The walls between cells that
// touch are given the same share, which was not measured.
export const CHL_COVER = 0.32, CHL_FACE = 12;
export const chlCount = (wall) => Math.round(CHL_COVER * wall / CHL_FACE);
// closed cells only paint them: a lattice (µm along the wall, µm up) whose cell is the wall that belongs to one of them
export const CHL_NET = [6.6, 5.7];
const BEND = 1 / (2 * 9000);                      // the plate follows the rounded floor of the cell
export const plastidBend = (x, z) => (x * x + z * z) * BEND;
// outline: slightly squarer than an ellipse, with a shallow waviness
const wob = (a) => 1 + 0.035 * Math.sin(2 * a + 0.8) + 0.025 * Math.sin(3 * a + 2.1) + 0.012 * Math.sin(5 * a);
const sgn = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
// point of the envelope for a unit direction, inset by `pad` nm (inner membrane)
export function plastidPoint(ux, uy, uz, pad = 0) {
  const r = Math.hypot(ux, uz), a = Math.atan2(uz, ux), k = r > 1e-6 ? Math.pow(r, 0.9) / r * wob(a) : 1;
  const x = ux * k * (CHL_AX[0] - pad), z = uz * k * (CHL_AX[2] - pad);
  return [x, sgn(uy, 0.82) * (CHL_AX[1] - pad) + plastidBend(x, z), z];
}
export function insidePlastid(x, y, z, pad = 0) {
  const yy = y - plastidBend(x, z), w = wob(Math.atan2(z / CHL_AX[2], x / CHL_AX[0]));
  return Math.hypot(x / ((CHL_AX[0] - pad) * w), z / ((CHL_AX[2] - pad) * w)) ** 2.15 + Math.abs(yy / (CHL_AX[1] - pad)) ** 2.3 < 1;
}
