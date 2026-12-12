import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createSeed, defaultMarkers, parkedTents } from './seed';
import { dayKey, uid } from '../utils/format';
import { upgradeSettings } from './access';

/*
 * Frontend-only data store, saved in the browser's localStorage.
 * Every function here maps 1:1 to a future backend API call, so swapping
 * to a real server later only means changing this file.
 */
const KEY = 'mh_db_v8';
const SESSION_KEY = 'mh_session';
const StoreContext = createContext(null);

export const normEmail = (v) => String(v || '').trim().toLowerCase();
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normEmail(v));

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      upgradeSettings(d.settings, createSeed().settings.superAdmin); // data saved by an older version
      return d;
    }
  } catch { /* ignore broken data */ }
  return createSeed();
};

// A super admin only looks at the data. These are the only things it may call.
const SUPER_ALLOWED = ['login', 'loginAs', 'logout', 'saveUsers'];

const nextNo = (list, field, prefix) => {
  const max = list.reduce((m, x) => Math.max(m, Number(String(x[field]).split('-').pop()) || 0), 0);
  return `${prefix}-${new Date().getFullYear()}-${String(max + 1).padStart(4, '0')}`;
};

export function StoreProvider({ children }) {
  const [db, setDb] = useState(load);
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'));

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* browser storage is full (too many photos) */ }
  }, [db]);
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
      // One login for everyone: the email decides whether this is the trust
      // (admin), a staff member or a yatri. Returns true when it worked.
      login(email, password) {
        const e = normEmail(email);
        if (!e || !password) return false;
        const sa = db.settings.superAdmin;
        if (sa && e === normEmail(sa.email) && password === sa.password) {
          setSession({ role: 'superadmin' });
          return true;
        }
        const a = db.settings.admin;
        if (e === normEmail(a.email) && password === a.password) {
          setSession({ role: 'admin' });
          return true;
        }
        const s = (db.settings.staff || []).find((x) => normEmail(x.email) === e && x.password === password);
        if (s) {
          setSession({ role: 'staff', staffId: s.id });
          return true;
        }
        // every family member logs in with their OWN email + the family password
        for (const b of db.bookings) {
          if (b.password !== password) continue;
          const idx = b.persons.findIndex((x) => normEmail(x.email) === e);
          if (idx >= 0) {
            setSession({ role: 'member', bookingId: b.id, personNo: idx + 1 });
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
          password: data.password,
          packageId: pkg.id,
          packageName: pkg.name,
          packageNameGu: pkg.nameGu,
          tentPersons: pkg.persons,
          amount: pkg.price,
          payMode: data.payMode,
          txnRef: data.txnRef.trim(),
          persons: data.persons.map((p) => ({ name: p.name.trim(), age: p.age, phone: (p.phone || '').replace(/\D/g, ''), email: normEmail(p.email), aadhaar: (p.aadhaar || '').replace(/\D/g, ''), aadhaarImg: p.aadhaarImg || '' })),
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
          markers: defaultMarkers(), locked: false,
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

      // ---------- complaints ----------
      // status: new -> assigned -> inProgress -> resolved -> closed
      //         resolved -> reopened (member not satisfied) -> inProgress -> ...
      addComplaint({ bookingId, personNo, category, text }) {
        const b = db.bookings.find((x) => x.id === bookingId);
        const person = b?.persons[personNo - 1] || {};
        const max = db.complaints.reduce((m, c) => Math.max(m, Number(c.id.split('-').pop()) || 0), 0);
        const at = Date.now();
        const c = {
          id: `CMP-${String(max + 1).padStart(4, '0')}`,
          bookingId, personNo, name: person.name || b?.name, phone: person.phone || b?.phone,
          category, text: text.trim(), status: 'new', assignedTo: null,
          createdAt: at, updatedAt: at,
          history: [{ at, by: 'member', action: 'created', status: 'new', note: '' }],
        };
        update((d) => { d.complaints.push(c); return d; });
        return c;
      },
      /** by: 'member' | 'admin' | staffId ; action: assigned | started | resolved | reopened | closed */
      complaintAction(id, { action, by, note = '', assignedTo }) {
        const status = { assigned: 'assigned', started: 'inProgress', resolved: 'resolved', reopened: 'reopened', closed: 'closed' }[action];
        update((d) => {
          const c = d.complaints.find((x) => x.id === id);
          if (!c) return d;
          const at = Date.now();
          if (assignedTo !== undefined) c.assignedTo = assignedTo;
          c.status = status;
          c.updatedAt = at;
          c.history.push({ at, by, action, status, note: note.trim(), assignedTo: assignedTo ?? undefined });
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

      // ---------- users (super admin) ----------
      /** Saves only the parts that are passed. familyPasswords: { [bookingId]: password } */
      saveUsers({ superAdmin, admin, staff, areas, familyPasswords = {} }) {
        update((d) => {
          if (superAdmin) d.settings.superAdmin = superAdmin;
          if (admin) d.settings.admin = admin;
          if (staff) d.settings.staff = staff;
          if (areas) d.settings.areas = areas;
          d.bookings.forEach((b) => { if (familyPasswords[b.id]) b.password = familyPasswords[b.id]; });
          return d;
        });
      },
    };
  }, [db, update]);

  const isSuper = session?.role === 'superadmin';
  const guarded = useMemo(
    () => (isSuper
      ? Object.fromEntries(Object.entries(api).map(([k, fn]) => [k, SUPER_ALLOWED.includes(k) ? fn : () => null]))
      : api),
    [api, isSuper]
  );

  const me = session?.role === 'member' ? db.bookings.find((b) => b.id === session.bookingId) : null;
  const mePersonNo = me ? Math.min(session.personNo || 1, me.persons.length) : null;
  const staffMe = session?.role === 'staff' ? (db.settings.staff || []).find((s) => s.id === session.staffId) : null;

  // may this login open / use a page? (key from STAFF_PAGES)
  const can = (key) => session?.role === 'admin' || (!!staffMe && (staffMe.access || []).includes(key));

  return (
    <StoreContext.Provider value={{ db, session, me, mePersonNo, staffMe, isAdmin: session?.role === 'admin', isSuper, isStaff: !!staffMe, can, ...guarded }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
