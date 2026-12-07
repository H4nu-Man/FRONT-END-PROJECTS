// Dates are handled as local "YYYY-MM-DD" strings so time zones never shift a day.
// ISO strings compare correctly with < and >=.

export const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const fromISO = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = () => toISO(new Date());

export const addDays = (iso, n) => {
  const d = fromISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

const daysBetween = (a, b) => Math.round((fromISO(b) - fromISO(a)) / 86400000);

// Does the plan call for a delivery on this date (ignoring pauses)?
export function isScheduled(sub, iso) {
  if (iso < sub.startDate) return false;
  if (sub.cancelledOn && iso >= sub.cancelledOn) return false;
  const diff = daysBetween(sub.startDate, iso);
  if (sub.plan === 'daily') return true;
  if (sub.plan === 'alternate') return diff % 2 === 0;
  if (sub.plan === 'weekly') return diff % 7 === 0;
  return false;
}

// Is this date inside a pause window? A pause covers [from, to); an open pause has to === null.
export function isSkipped(sub, iso) {
  return sub.pauses.some((p) => iso >= p.from && (p.to === null || iso < p.to));
}

// Next delivery that will actually happen, or null if paused/cancelled/none soon.
export function nextDelivery(sub, fromIso = todayISO()) {
  if (sub.status === 'cancelled') return null;
  for (let i = 0; i <= 60; i += 1) {
    const iso = addDays(fromIso, i);
    if (isScheduled(sub, iso) && !isSkipped(sub, iso)) return iso;
  }
  return null;
}

export const formatDate = (iso) =>
  fromISO(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
