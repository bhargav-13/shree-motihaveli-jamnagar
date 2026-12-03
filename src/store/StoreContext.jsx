import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createSeed, parkedTents } from './seed';
import { dayKey, uid } from '../utils/format';

/*
 * Frontend-only data store, saved in the browser's localStorage.
 * Every function here maps 1:1 to a future backend API call, so swapping
 * to a real server later only means changing this file.
 */
const KEY = 'mh_db_v4';
const SESSION_KEY = 'mh_session';
const StoreContext = createContext(null);

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore broken data */ }
  return createSeed();
};

const nextNo = (list, field, prefix) => {
  const max = list.reduce((m, x) => Math.max(m, Number(String(x[field]).split('-').pop()) || 0), 0);
  return `${prefix}-${new Date().getFullYear()}-${String(max + 1).padStart(4, '0')}`;
};

export function StoreProvider({ children }) {
  const [db, setDb] = useState(load);
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'));

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(db)), [db]);
  useEffect(() => localStorage.setItem(SESSION_KEY, JSON.stringify(session)), [session]);

  const update = useCallback((fn) => setDb((prev) => fn(structuredClone(prev)) ?? prev), []);

  const api = useMemo(() => {
    const updateDay = (dayId, fn) =>
      update((d) => {
        const day = d.days.find((x) => x.id === dayId);
        if (day) fn(day, d);
        return d;
      });

    return {
      // ---------- auth ----------
      loginAdmin(username, password) {
        const a = db.settings.admin;
        if (username.trim() === a.username && password === a.password) {
          setSession({ role: 'admin' });
          return true;
        }
        return false;
      },
      // Any family member logs in with their OWN mobile number + the family PIN.
      loginMember(phone, pin) {
        const p = phone.replace(/\D/g, '');
        for (const b of db.bookings) {
          if (b.pin !== pin.trim()) continue;
          const idx = b.persons.findIndex((x) => x.phone === p);
          if (idx >= 0 || b.phone === p) {
            setSession({ role: 'member', bookingId: b.id, personNo: idx >= 0 ? idx + 1 : 1 });
            return true;
          }
        }
        return false;
      },
      loginAs: (s) => setSession(s), // used by the guided demo
      logout: () => setSession(null),

      // ---------- bookings ----------
      addBooking(data) {
        const pkg = db.settings.packages.find((p) => p.id === data.packageId);
        const maxId = db.bookings.reduce((m, b) => Math.max(m, Number(b.id.slice(1))), 1000);
        const booking = {
          id: `B${maxId + 1}`,
          invoiceNo: nextNo(db.bookings, 'invoiceNo', 'INV'),
          name: data.name.trim(),
          city: data.city.trim(),
          phone: data.phone.trim(),
          pin: data.pin.trim(),
          packageId: pkg.id,
          packageName: pkg.name,
          packageNameGu: pkg.nameGu,
          tentPersons: pkg.persons,
          amount: pkg.price,
          payMode: data.payMode,
          txnRef: data.txnRef.trim(),
          persons: data.persons.map((p) => ({ name: p.name.trim(), age: p.age, phone: (p.phone || '').replace(/\D/g, '') })),
          createdAt: Date.now(),
        };
        update((d) => { d.bookings.push(booking); return d; });
        return booking;
      },
      deleteBooking(id) {
        update((d) => {
          d.bookings = d.bookings.filter((b) => b.id !== id);
          d.days.forEach((day) => day.tents.forEach((t) => { if (t.bookingId === id) t.bookingId = null; }));
          return d;
        });
      },

      // ---------- bhet ----------
      addBhet(data) {
        const entry = {
          id: uid('bh'),
          receiptNo: nextNo(db.bhet, 'receiptNo', 'BHT'),
          name: data.name.trim(),
          phone: data.phone.trim(),
          city: data.city.trim(),
          pan: (data.pan || '').trim().toUpperCase(),
          amount: Number(data.amount),
          purpose: data.purpose,
          payMode: data.payMode,
          txnRef: (data.txnRef || '').trim(),
          createdAt: Date.now(),
        };
        update((d) => { d.bhet.push(entry); return d; });
        return entry;
      },

      // ---------- days & tents ----------
      addDay({ date, place, placeGu, ground, groundGu, tents }) {
        const day = {
          id: uid('d'), date, place, placeGu, ground, groundGu,
          tents: parkedTents(Number(tents) || db.settings.tentsPerDay),
          markers: [], locked: false,
        };
        update((d) => { d.days.push(day); d.days.sort((a, b) => a.date.localeCompare(b.date)); return d; });
        return day;
      },
      updateDayInfo(dayId, info) {
        updateDay(dayId, (day) => Object.assign(day, info));
      },
      deleteDay(dayId) {
        update((d) => { d.days = d.days.filter((x) => x.id !== dayId); return d; });
      },
      moveItems(dayId, moves) {
        // moves: { [id]: {x, y} } for tents and markers
        updateDay(dayId, (day) => {
          [...day.tents, ...day.markers].forEach((it) => {
            if (moves[it.id]) Object.assign(it, moves[it.id]);
          });
        });
      },
      rotateTents(dayId, ids) {
        updateDay(dayId, (day) => day.tents.forEach((t) => { if (ids.includes(t.id)) t.rot = ((t.rot || 0) + 90) % 360; }));
      },
      addTent(dayId) {
        updateDay(dayId, (day) => {
          const no = day.tents.reduce((m, t) => Math.max(m, t.no), 0) + 1;
          day.tents.push({ ...parkedTents(1, no)[0], x: 20, y: 20 });
        });
      },
      removeItems(dayId, ids) {
        updateDay(dayId, (day) => {
          day.tents = day.tents.filter((t) => !ids.includes(t.id));
          day.markers = day.markers.filter((m) => !ids.includes(m.id));
        });
      },
      addMarker(dayId, type) {
        updateDay(dayId, (day) => day.markers.push({ id: uid('m'), type, x: 450, y: 277 }));
      },
      assignTent(dayId, tentId, bookingId) {
        // One tent per family per day. Dropping a family on an occupied tent
        // swaps the two families (like seating-chart tools do).
        updateDay(dayId, (day) => {
          const target = day.tents.find((t) => t.id === tentId);
          if (!target) return;
          const from = bookingId && day.tents.find((t) => t.bookingId === bookingId);
          if (from === target) return;
          const displaced = target.bookingId;
          if (from) from.bookingId = displaced || null;
          target.bookingId = bookingId || null;
        });
      },
      autoAssign(dayId) {
        updateDay(dayId, (day, d) => {
          const taken = new Set(day.tents.map((t) => t.bookingId).filter(Boolean));
          const waiting = d.bookings.filter((b) => !taken.has(b.id));
          const free = [...day.tents].sort((a, b) => a.no - b.no).filter((t) => !t.bookingId);
          waiting.forEach((b, i) => { if (free[i]) free[i].bookingId = b.id; });
        });
      },
      copyLayout(fromDayId, toDayId) {
        update((d) => {
          const from = d.days.find((x) => x.id === fromDayId);
          const to = d.days.find((x) => x.id === toDayId);
          if (from && to) {
            to.tents = from.tents.map((t) => ({ ...t, id: uid('t') }));
            to.markers = from.markers.map((m) => ({ ...m, id: uid('m') }));
          }
          return d;
        });
      },

      // ---------- meals ----------
      recordMeal(bookingId, personNo, meal, at = Date.now()) {
        update((d) => {
          d.mealScans.push({ id: uid('ms'), bookingId, personNo, meal, date: dayKey(new Date(at)), at });
          return d;
        });
      },

      // ---------- settings ----------
      saveSettings(settings) {
        update((d) => { d.settings = settings; return d; });
      },
      resetDemo() {
        setDb(createSeed());
      },
    };
  }, [db, update]);

  const me = session?.role === 'member' ? db.bookings.find((b) => b.id === session.bookingId) : null;
  const mePersonNo = me ? Math.min(session.personNo || 1, me.persons.length) : null;

  return (
    <StoreContext.Provider value={{ db, session, me, mePersonNo, isAdmin: session?.role === 'admin', ...api }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
