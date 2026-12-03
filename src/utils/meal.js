import { dayKey, hhmmToMin } from './format.js';

const SECRET = 'motihaveli-jamnagar'; // frontend demo only – real signing must happen on the server

function hash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  return h.toString(36).toUpperCase().slice(-4).padStart(4, '0');
}

// Code shown inside the QR and printed below it, e.g. MH-B1001-2-20261203-K3F9
export function makeMealCode(bookingId, personNo, date = dayKey()) {
  const d = date.replaceAll('-', '');
  const base = `MH-${bookingId}-${personNo}-${d}`;
  return `${base}-${hash(base + SECRET)}`;
}

export function parseMealCode(code) {
  const m = String(code || '').trim().toUpperCase().match(/^MH-([A-Z0-9]+)-(\d+)-(\d{8})-([A-Z0-9]{4})$/);
  if (!m) return null;
  const [, bookingId, personNo, d, sig] = m;
  const base = `MH-${bookingId}-${personNo}-${d}`;
  if (hash(base + SECRET) !== sig) return null;
  return { bookingId, personNo: Number(personNo), date: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}` };
}

const nowMin = (now) => now.getHours() * 60 + now.getMinutes();

export function mealWindows(settings) {
  return settings.meals.map((m) => {
    const start = hhmmToMin(m.start);
    return { ...m, startMin: start, endMin: start + settings.mealDurationMin };
  });
}

export function currentMeal(settings, now = new Date()) {
  const n = nowMin(now);
  return mealWindows(settings).find((w) => n >= w.startMin && n < w.endMin) || null;
}

export function nextMeal(settings, now = new Date()) {
  const n = nowMin(now);
  return mealWindows(settings).find((w) => w.startMin > n) || null;
}

/**
 * Rules:
 *  1. QR must be genuine and for today
 *  2. Must be inside a meal window (breakfast / lunch / dinner, 2.5 hours each)
 *  3. Only once per meal
 *  4. After a scan, next entry only after cooldown (2.5 hours)
 *  5. Max 3 per day
 */
export function validateMealScan(code, db, now = new Date()) {
  const parsed = parseMealCode(code);
  if (!parsed) return { ok: false, reason: 'errInvalid' };
  const booking = db.bookings.find((b) => b.id === parsed.bookingId);
  const person = booking?.persons[parsed.personNo - 1];
  if (!booking || !person) return { ok: false, reason: 'errInvalid' };
  const info = { booking, person, personNo: parsed.personNo };

  if (parsed.date !== dayKey(now)) return { ok: false, reason: 'errOldDate', ...info };

  const meal = currentMeal(db.settings, now);
  if (!meal) return { ok: false, reason: 'errNoMeal', ...info };

  const todays = db.mealScans.filter(
    (s) => s.bookingId === booking.id && s.personNo === parsed.personNo && s.date === parsed.date
  );
  if (todays.some((s) => s.meal === meal.id)) return { ok: false, reason: 'errAlready', meal, ...info };
  if (todays.length >= db.settings.maxMealsPerDay) return { ok: false, reason: 'errLimit', meal, ...info };

  const last = todays.reduce((a, s) => (!a || s.at > a.at ? s : a), null);
  if (last) {
    const allowAt = last.at + db.settings.cooldownMin * 60000;
    if (now.getTime() < allowAt) return { ok: false, reason: 'errCooldown', allowAt, meal, ...info };
  }
  return { ok: true, meal, ...info };
}
