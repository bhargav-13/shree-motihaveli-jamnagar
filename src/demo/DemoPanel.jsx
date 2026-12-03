import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Minus, X, Presentation, MessageSquareQuote, ListChecks, Play } from 'lucide-react';
import { useLang } from '../i18n/LangContext';
import { useStore } from '../store/StoreContext';
import { makeMealCode } from '../utils/meal';
import { dayKey } from '../utils/format';
import { sendDemo, useDemoAction } from './bus';
import { DEMO_STEPS, DEMO_FAMILY, DEMO_MEMBER, FALLBACK_MEMBER, DEMO_BHET, DEMO_STAFF, DEMO_COMPLAINT, DEMO_NOTES } from './steps';

const KEY = 'mh_demo';
const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || { on: false, step: 0, min: false }; }
  catch { return { on: false, step: 0, min: false }; }
};

/** Start the guided demo from anywhere (login page, top bar). */
export const startDemo = () => sendDemo({ type: 'startDemo' });

export default function DemoPanel() {
  const { lang, setLang } = useLang();
  const store = useStore();
  const { db, session } = store;
  const nav = useNavigate();
  const [st, setStRaw] = useState(load);
  const setSt = (v) => { localStorage.setItem(KEY, JSON.stringify(v)); setStRaw(v); };
  const [note, setNote] = useState('');

  // the demo family, if it was booked in the booking step
  const family = db.bookings.find((b) => b.persons.some((p) => p.phone === DEMO_MEMBER.phone));

  const enter = (i) => {
    const s = DEMO_STEPS[i];
    setNote('');
    if (s.role === 'none') store.logout();
    if (s.role === 'admin') store.loginAs({ role: 'admin' });
    if (s.role === 'staff') store.loginAs({ role: 'staff', staffId: DEMO_STAFF.id });
    if (s.role === 'member') {
      store.loginAs(family
        ? { role: 'member', bookingId: family.id, personNo: DEMO_MEMBER.personNo }
        : { role: 'member', bookingId: FALLBACK_MEMBER.bookingId, personNo: FALLBACK_MEMBER.personNo });
    }
    nav(s.route);
    window.scrollTo(0, 0);
    setSt({ on: true, step: i, min: false });
  };

  useDemoAction('startDemo', () => enter(0));
  // #/?demo=1 opens the demo straight away
  useEffect(() => {
    if (/[?&]demo=1/.test(window.location.href)) {
      enter(st.on ? st.step : 0);
      window.history.replaceState(null, '', window.location.href.replace(/[?&]demo=1/, ''));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!st.on) return null;
  const i = Math.min(st.step, DEMO_STEPS.length - 1);
  const step = DEMO_STEPS[i];
  const L = (o) => o[lang] || o.en;
  const total = DEMO_STEPS.length;

  if (st.min) {
    return (
      <button className="demo-pill" onClick={() => setSt({ ...st, min: false })}>
        <Presentation size={16} />
        {lang === 'gu' ? 'ડેમો' : 'Demo'} {i + 1}/{total}
      </button>
    );
  }

  const run = (a) => {
    setNote('');
    switch (a.id) {
      case 'fillBooking': sendDemo({ type: 'fillBooking', data: DEMO_FAMILY }); break;
      case 'fillLogin': sendDemo({ type: 'fillLogin', phone: DEMO_MEMBER.phone, pin: DEMO_MEMBER.pin }); break;
      case 'fillBhet': sendDemo({ type: 'fillBhet', data: DEMO_BHET }); break;
      case 'fillComplaint': sendDemo({ type: 'fillComplaint', data: DEMO_COMPLAINT }); break;
      case 'openComplaint': {
        const fid = family?.id || FALLBACK_MEMBER.bookingId;
        const c = [...db.complaints].filter((x) => x.bookingId === fid).sort((x, y) => y.createdAt - x.createdAt)[0];
        if (!c) { setNote(lang === 'gu' ? 'પહેલાં ફરિયાદ કરો (પાછલું પગલું).' : 'Raise the complaint first (previous step).'); break; }
        sendDemo({ type: 'openComplaint', id: c.id });
        break;
      }
      case 'fillNote': sendDemo({ type: 'fillNote', note: DEMO_NOTES[a.note], staffId: a.staffId }); break;
      case 'openFamily': {
        const id = family?.id || FALLBACK_MEMBER.bookingId;
        nav('/bookings', { state: { open: id } });
        break;
      }
      case 'placeFamily': {
        const today = db.days.find((d) => d.date === dayKey());
        const fam = family || db.bookings.find((b) => !today?.tents.some((t) => t.bookingId === b.id));
        if (!today || !fam) { setNote(lang === 'gu' ? 'આજનો પડાવ નથી.' : 'No camp today.'); break; }
        const has = today.tents.find((t) => t.bookingId === fam.id);
        const free = [...today.tents].sort((x, y) => x.no - y.no).find((t) => !t.bookingId);
        if (has) { setNote((lang === 'gu' ? 'પહેલેથી પાલ ' : 'Already in paal ') + has.no); break; }
        if (!free) { setNote(lang === 'gu' ? 'ખાલી પાલ નથી.' : 'No free paal.'); break; }
        store.assignTent(today.id, free.id, fam.id);
        setNote(`${fam.name} → ${lang === 'gu' ? 'પાલ' : 'Paal'} ${free.no}`);
        break;
      }
      case 'scan': {
        const id = family?.id || FALLBACK_MEMBER.bookingId;
        sendDemo({ type: 'scan', code: makeMealCode(id, a.personNo, dayKey()), time: a.time });
        break;
      }
      case 'lang': setLang(a.lang); break;
      case 'reset':
        if (window.confirm(lang === 'gu' ? 'બધો ડેટા ડેમો મુજબ ફરી લાવવો છે?' : 'Reset all data to the demo data?')) {
          store.resetDemo();
          setNote(lang === 'gu' ? 'ડેમો ડેટા ફરી લાવ્યા.' : 'Demo data reset.');
        }
        break;
      default:
    }
  };

  // invalid-code demo for the scanner step
  const scanExtra = step.id === 'scanner' && (
    <button className="btn btn-sm" onClick={() => sendDemo({ type: 'scan', code: 'MH-B9999-1-20260101-XXXX', time: '12:45' })}>
      {lang === 'gu' ? 'ખોટો / નકલી QR' : 'Fake / wrong QR'}
    </button>
  );

  return (
    <aside className={`demo-panel ${session?.role === 'member' ? 'above-nav' : ''}`} aria-label="Guided demo">
      <div className="demo-head">
        <Presentation size={16} />
        <select
          className="demo-jump"
          value={i}
          onChange={(e) => enter(Number(e.target.value))}
          aria-label="Jump to step"
        >
          {DEMO_STEPS.map((s, k) => <option key={s.id} value={k}>{k + 1}. {L(s.title)}</option>)}
        </select>
        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setSt({ ...st, min: true })} title="Minimise"><Minus /></button>
        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setSt({ ...st, on: false })} title="Close"><X /></button>
      </div>
      <div className="demo-progress"><span style={{ width: `${((i + 1) / total) * 100}%` }} /></div>

      <div className="demo-body">
        <div className="demo-step">{lang === 'gu' ? 'પગલું' : 'Step'} {i + 1} / {total}</div>
        <h3 className="demo-title">{L(step.title)}</h3>

        <div className="demo-label"><MessageSquareQuote size={14} />{lang === 'gu' ? 'બોલો' : 'Say'}</div>
        <p className="demo-say">{L(step.say)}</p>

        <div className="demo-label"><ListChecks size={14} />{lang === 'gu' ? 'કરો' : 'Do'}</div>
        <ol className="demo-do">
          {L(step.do).map((d, k) => <li key={k}>{d}</li>)}
        </ol>

        {(step.actions?.length || scanExtra) && (
          <div className="demo-actions">
            {step.actions?.map((a, k) => (
              <button key={k} className="btn btn-sm" onClick={() => run(a)}>
                {a.id === 'scan' && <span className="mono xs">{a.time}</span>}
                {a.id !== 'scan' && <Play size={13} />}
                {L(a.label)}
              </button>
            ))}
            {scanExtra}
          </div>
        )}
        {note && <div className="demo-note-line">{note}</div>}
      </div>

      <div className="demo-foot">
        <button className="btn btn-sm" disabled={i === 0} onClick={() => enter(i - 1)}>
          <ChevronLeft />{lang === 'gu' ? 'પાછળ' : 'Back'}
        </button>
        {i < total - 1 ? (
          <button className="btn btn-sm btn-primary" onClick={() => enter(i + 1)}>
            {lang === 'gu' ? 'આગળ' : 'Next'}<ChevronRight />
          </button>
        ) : (
          <button className="btn btn-sm btn-primary" onClick={() => setSt({ ...st, on: false })}>
            {lang === 'gu' ? 'ડેમો પૂરો' : 'Finish'}
          </button>
        )}
      </div>
    </aside>
  );
}
