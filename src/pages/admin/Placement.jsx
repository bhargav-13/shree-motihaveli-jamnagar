import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus, Search, Lock, LockOpen, SquareDashedMousePointer, RotateCw, Trash, WandSparkles, Pencil, GripVertical, X, Info, Tent,
} from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { useStore } from '../../store/StoreContext';
import { Dialog, Field } from '../../components/ui';
import { MARKERS, PKG_COLORS, TentShape } from '../../components/GroundMap';
import GroundView, { ViewSwitch, useGroundView } from '../../components/GroundView';
import { addDays, dayKey, fmtDate } from '../../utils/format';

export function DayPills({ days, value, onChange }) {
  const { t, tx, lang } = useLang();
  const today = dayKey();
  return (
    <div className="day-select">
      {days.map((d, i) => (
        <button key={d.id} className={`day-pill ${value === d.id ? 'on' : ''}`} onClick={() => onChange(d.id)}>
          <span className="day-pill-top">
            {t('dayN')} {i + 1} · {fmtDate(d.date, lang).replace(/\s\d{4}$/, '')}
            {d.date === today && <span className="day-pill-today">{t('todayTag')}</span>}
          </span>
          <span className="day-pill-place">{tx(d.place, d.placeGu)}</span>
        </button>
      ))}
    </div>
  );
}

export function Legend({ packages, inline, mine }) {
  const { t, tx } = useLang();
  return (
    <div className={`legend ${inline ? 'legend-inline' : ''}`}>
      {mine && (
        <div className="legend-row tent mine" style={{ position: 'static' }}>
          <TentShape className="tent-shape" /> {t('myTentLegend')}
        </div>
      )}
      {packages.map((p, i) => (
        <div key={p.id} className="legend-row tent booked" style={{ position: 'static', '--c': PKG_COLORS[i % PKG_COLORS.length] }}>
          <TentShape className="tent-shape" /> {tx(p.name, p.nameGu)} · {p.persons} {t('persons')}
        </div>
      ))}
      <div className="legend-row tent free" style={{ position: 'static' }}>
        <TentShape className="tent-shape" /> {t('free')}
      </div>
    </div>
  );
}

function TentDetails({ day, tent, bookings, onAssign, assignedHere }) {
  const { t, tx } = useLang();
  const b = tent.bookingId && bookings.find((x) => x.id === tent.bookingId);
  return (
    <div className="stack">
      <div className="between">
        <div className="hstack">
          <Tent size={18} className="muted" />
          <span className="strong">{t('tentNo')} {tent.no}</span>
        </div>
        {b ? <span className="badge badge-primary">{t('booked')}</span> : <span className="badge">{t('free')}</span>}
      </div>
      {b && (
        <dl className="dl" style={{ gridTemplateColumns: '1fr' }}>
          <div><dt>{t('assignedTo')}</dt><dd>{b.name}</dd><dd className="small muted" style={{ fontWeight: 400 }}>{b.id} · {b.phone} · {b.city}</dd></div>
          <div><dt>{t('capacity')}</dt><dd>{b.tentPersons} {t('personTent')} · {tx(b.packageName, b.packageNameGu)}</dd></div>
          <div>
            <dt>{t('familyMembers')}</dt>
            {b.persons.map((p, i) => <dd key={i} style={{ fontWeight: 400 }}>{i + 1}. {p.name}</dd>)}
          </div>
        </dl>
      )}
      {!day.locked && (
        <>
          <Field label={t('assignTo')}>
            <select className="select" value={tent.bookingId || ''} onChange={(e) => onAssign(e.target.value || null)}>
              <option value="">— {t('free')} —</option>
              {bookings.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name} · {x.tentPersons}{t('personsShort')}{assignedHere.has(x.id) && x.id !== tent.bookingId ? ` (${t('tentNo')} ${assignedHere.get(x.id)})` : ''}
                </option>
              ))}
            </select>
          </Field>
          {b && <button className="btn btn-danger btn-sm" onClick={() => onAssign(null)}><X />{t('removeFamily')}</button>}
        </>
      )}
    </div>
  );
}

export default function Placement() {
  const { t, tx, lang } = useLang();
  const store = useStore();
  const { db } = store;
  const today = dayKey();
  const [dayId, setDayId] = useState(() => (db.days.find((d) => d.date === today) || db.days[0])?.id);
  const [selected, setSelected] = useState([]);
  const [multi, setMulti] = useState(false);
  const [famTab, setFamTab] = useState('waiting');
  const [q, setQ] = useState('');
  const [dayForm, setDayForm] = useState(null);
  const [tentDialog, setTentDialog] = useState(null);
  const [famDrag, setFamDrag] = useState(null); // { bookingId, name, sub, x, y, active }
  const [hoverTent, setHoverTent] = useState(null);
  const famRef = useRef(null);
  const pickRef = useRef(null); // 3D view: tent under a screen point
  const [view, setView] = useGroundView();

  const readOnly = store.isSuper; // super admin only looks: every day behaves as locked
  const rawDay = db.days.find((d) => d.id === dayId);
  const day = useMemo(() => (rawDay && readOnly ? { ...rawDay, locked: true } : rawDay), [rawDay, readOnly]);
  useEffect(() => { if (!day && db.days[0]) setDayId(db.days[0].id); }, [day, db.days]);
  useEffect(() => { setSelected([]); setTentDialog(null); }, [dayId]);

  const assignedHere = useMemo(
    () => new Map((day?.tents || []).filter((x) => x.bookingId).map((x) => [x.bookingId, x.no])),
    [day]
  );
  const families = db.bookings
    .filter((b) => (famTab === 'waiting' ? !assignedHere.has(b.id) : true))
    .filter((b) => !q.trim() || [b.name, b.phone, b.city, b.id].some((v) => v.toLowerCase().includes(q.trim().toLowerCase())));

  const selTents = day ? day.tents.filter((x) => selected.includes(x.id)) : [];
  const oneTent = selected.length === 1 ? selTents[0] : null;

  // keyboard: Delete removes, arrows nudge, Esc clears
  useEffect(() => {
    const onKey = (e) => {
      if (!day || day.locked || !selected.length) return;
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'Escape') return setSelected([]);
      const step = e.shiftKey ? 20 : 5;
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (d) {
        e.preventDefault();
        const moves = {};
        [...day.tents, ...day.markers].forEach((it) => {
          if (selected.includes(it.id)) moves[it.id] = { x: Math.max(0, it.x + d[0]), y: Math.max(0, it.y + d[1]) };
        });
        store.moveItems(day.id, moves);
      }
      if (e.key === 'Delete' && confirm(`${t('delete')} ${selected.length}?`)) {
        store.removeItems(day.id, selected);
        setSelected([]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // ---- drag a family from the list onto a tent ----
  const tentAt = (cx, cy) => {
    const under = document.elementFromPoint(cx, cy);
    const el = under?.closest('[data-tent-id]');
    if (el) return el.dataset.tentId;
    if (view === '3d' && under?.closest('.g3d') && pickRef.current) return pickRef.current(cx, cy);
    return null;
  };
  const onFamilyDown = (e, b) => {
    if (e.button > 0) return;
    famRef.current = { bookingId: b.id, name: b.name, sub: `${b.tentPersons}${t('personsShort')}`, sx: e.clientX, sy: e.clientY, active: false };
  };
  useEffect(() => {
    const move = (e) => {
      const f = famRef.current;
      if (!f) return;
      if (!f.active && Math.abs(e.clientX - f.sx) + Math.abs(e.clientY - f.sy) > 5) {
        if (day?.locked) { famRef.current = null; return; }
        f.active = true;
      }
      if (!f.active) return;
      e.preventDefault();
      setFamDrag({ ...f, x: e.clientX, y: e.clientY });
      setHoverTent(tentAt(e.clientX, e.clientY));
    };
    const up = (e) => {
      const f = famRef.current;
      famRef.current = null;
      if (!f) return;
      if (f.active) {
        const id = tentAt(e.clientX, e.clientY);
        if (id && day) {
          store.assignTent(day.id, id, f.bookingId);
          setSelected([id]);
        }
      } else if (day) {
        // simple click: highlight the family's tent if it has one
        const tent = day.tents.find((x) => x.bookingId === f.bookingId);
        if (tent) setSelected([tent.id]);
      }
      setFamDrag(null);
      setHoverTent(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  });

  const openAddDay = () => {
    const last = db.days[db.days.length - 1];
    setDayForm({ mode: 'add', date: last ? addDays(last.date, 1) : today, place: '', placeGu: '', ground: '', groundGu: '', tents: db.settings.tentsPerDay });
  };
  const saveDay = () => {
    const f = dayForm;
    if (!f.date || !f.place.trim()) return;
    if (f.mode === 'add') setDayId(store.addDay(f).id);
    else store.updateDayInfo(day.id, { date: f.date, place: f.place, placeGu: f.placeGu, ground: f.ground, groundGu: f.groundGu });
    setDayForm(null);
  };

  const onTentClick = (tent) => {
    setSelected([tent.id]);
    if (window.innerWidth <= 1200) setTentDialog(tent.id);
  };
  const dialogTent = tentDialog && day?.tents.find((x) => x.id === tentDialog);

  if (!day) {
    return (
      <div className="card card-body center">
        <p className="muted mb">{t('emptyDays')}</p>
        {!readOnly && <button className="btn btn-primary" onClick={openAddDay}><Plus />{t('addDay')}</button>}
        {dayForm && <DayDialog form={dayForm} setForm={setDayForm} onSave={saveDay} />}
      </div>
    );
  }

  const booked = assignedHere.size;

  return (
    <>
      <div className="ws">
        <div className="ws-top">
          <DayPills days={db.days} value={dayId} onChange={setDayId} />
          {!readOnly && <button className="btn btn-sm" onClick={openAddDay}><Plus />{t('addDay')}</button>}
        </div>

        {/* -------- families -------- */}
        <section className="ws-panel ws-families">
          <div className="ws-panel-head">
            <div className="ws-panel-title">
              <span>{t('families')}</span>
              <span className="badge">{db.bookings.length - booked} / {db.bookings.length}</span>
            </div>
            <div className="segmented" style={{ display: 'flex' }}>
              <button className={`grow ${famTab === 'waiting' ? 'on' : ''}`} onClick={() => setFamTab('waiting')}>{t('waitingFamilies')}</button>
              <button className={`grow ${famTab === 'all' ? 'on' : ''}`} onClick={() => setFamTab('all')}>{t('allFamilies')}</button>
            </div>
            <div className="input-icon">
              <Search />
              <input className="input" style={{ height: 34 }} placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
          <div className="ws-panel-body">
            {families.map((b) => {
              const no = assignedHere.get(b.id);
              return (
                <div key={b.id} className={`family ${no ? 'is-placed' : ''}`} onPointerDown={(e) => onFamilyDown(e, b)}>
                  {!day.locked && <GripVertical className="grip" />}
                  <div className="grow">
                    <div className="family-name">{b.name}</div>
                    <div className="family-sub">{tx(b.packageName, b.packageNameGu)} · {b.tentPersons} {t('persons')}</div>
                  </div>
                  {no
                    ? <span className="badge badge-primary">{t('tentNo')} {no}</span>
                    : <span className="dot" style={{ background: 'var(--warning)' }} />}
                </div>
              );
            })}
            {!families.length && <div className="empty small">{famTab === 'waiting' && !q ? t('allPlaced') : t('noData')}</div>}
          </div>
          {!day.locked && (
            <div className="ws-section small muted hstack" style={{ borderTop: '1px solid var(--border)' }}>
              <Info size={14} /> {t('dragFamilyHint')}
            </div>
          )}
        </section>

        {/* -------- canvas -------- */}
        <section className="ws-center">
          <div className="ws-bar">
            <ViewSwitch value={view} onChange={setView} />
            {!readOnly && (
              <>
                <span className="sep" />
                <button className={`btn btn-sm ${day.locked ? 'is-active' : ''}`} onClick={() => store.updateDayInfo(day.id, { locked: !day.locked })}>
                  {day.locked ? <><Lock />{t('unlockLayout')}</> : <><LockOpen />{t('lockLayout')}</>}
                </button>
              </>
            )}
            {!day.locked && (
              <>
                <span className="sep" />
                <button className={`btn btn-sm ${multi ? 'is-active' : ''}`} onClick={() => setMulti(!multi)} title={t('selectMany')}>
                  <SquareDashedMousePointer /><span className="bar-lbl">{t('selectMany')}</span>
                </button>
                <button className="btn btn-sm btn-icon" title={t('rotate')} aria-label={t('rotate')} disabled={!selTents.length} onClick={() => store.rotateTents(day.id, selected)}>
                  <RotateCw />
                </button>
                <button className="btn btn-sm btn-icon btn-danger" title={t('delete')} aria-label={t('delete')} disabled={!selected.length}
                  onClick={() => { if (confirm(`${t('delete')} ${selected.length}?`)) { store.removeItems(day.id, selected); setSelected([]); } }}>
                  <Trash />
                </button>
                <span className="sep" />
                <button className="btn btn-sm" onClick={() => store.addTent(day.id)}><Plus />{t('addTent')}</button>
                <select className="select" value="" onChange={(e) => e.target.value && store.addMarker(day.id, e.target.value)}>
                  <option value="">{t('addMarker')}</option>
                  {Object.keys(MARKERS).map((k) => <option key={k} value={k}>{t(k)}</option>)}
                </select>
                <span className="sep" />
                <button className="btn btn-sm" title={t('autoAssign')} onClick={() => store.autoAssign(day.id)}><WandSparkles /><span className="bar-lbl">{t('autoAssign')}</span></button>

              </>
            )}
            {selected.length > 0 && (
              <button className="btn btn-sm btn-ghost" style={{ marginLeft: 'auto' }} onClick={() => setSelected([])}>
                <X />{t('selected')}: {selected.length}
              </button>
            )}
          </div>

          <div className={`ws-canvas ${view === '3d' ? 'is-3d' : ''}`}>
            <GroundView
              view={view}
              pickRef={pickRef}
              day={day}
              bookings={db.bookings}
              packages={db.settings.packages}
              editable={!readOnly}
              multi={multi}
              selected={selected}
              onSelect={setSelected}
              onMove={(m) => store.moveItems(day.id, m)}
              onTentClick={onTentClick}
              hoverTentId={hoverTent}
            />
          </div>
        </section>

        {/* -------- inspector -------- */}
        <aside className="ws-panel ws-inspector">
          <div className="ws-panel-body">
            <div className="ws-section">
              <div className="between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <div className="strong">{tx(day.place, day.placeGu)}</div>
                  <div className="small muted">{tx(day.ground, day.groundGu)}</div>
                  <div className="small muted">{fmtDate(day.date, lang)}</div>
                </div>
                {!readOnly && <button className="btn btn-ghost btn-icon btn-sm" title={t('editDay')} onClick={() => setDayForm({ mode: 'edit', ...day })}><Pencil /></button>}
              </div>
              <div className="mt">
                <div className="between small" style={{ marginBottom: 6 }}>
                  <span className="muted">{t('occupancy')}</span>
                  <span className="num strong">{booked} / {day.tents.length}</span>
                </div>
                <div className="progress"><div style={{ width: `${(booked / Math.max(1, day.tents.length)) * 100}%` }} /></div>
                <div className="stat-line mt"><span className="muted">{t('free')}</span><span className="v">{day.tents.length - booked}</span></div>
                <div className="stat-line"><span className="muted">{t('waitingFamilies')}</span><span className="v">{db.bookings.length - booked}</span></div>
              </div>
              {!day.locked && db.days.length > 1 && (
                <select className="select mt" style={{ height: 34, fontSize: 13 }} value=""
                  onChange={(e) => { if (e.target.value && confirm(t('confirmCopy'))) store.copyLayout(e.target.value, day.id); }}>
                  <option value="">{t('copyLayout')}...</option>
                  {db.days.filter((d) => d.id !== day.id).map((d) => (
                    <option key={d.id} value={d.id}>{fmtDate(d.date, lang)} · {tx(d.place, d.placeGu)}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="ws-section">
              <div className="ws-section-title">{t('selection')}</div>
              {oneTent ? (
                <TentDetails
                  day={day}
                  tent={oneTent}
                  bookings={db.bookings}
                  assignedHere={assignedHere}
                  onAssign={(bid) => store.assignTent(day.id, oneTent.id, bid)}
                />
              ) : selected.length > 1 ? (
                <div className="stack-sm">
                  <div className="strong">{t('selected')}: {selected.length}</div>
                  <div className="small muted">{t('placementHelp')}</div>
                </div>
              ) : (
                <div className="small muted">{t('selectTentHint')}</div>
              )}
            </div>

            <div className="ws-section">
              <div className="ws-section-title">{t('legend')}</div>
              <Legend packages={db.settings.packages} />
            </div>
          </div>
        </aside>
      </div>

      {famDrag && (
        <div className="drag-ghost" style={{ left: famDrag.x, top: famDrag.y }}>
          <Tent size={14} /> {famDrag.name} <span className="xs">{famDrag.sub}</span>
        </div>
      )}

      <Dialog open={!!dialogTent} onClose={() => setTentDialog(null)} title={t('tentInfo')}>
        {dialogTent && (
          <TentDetails
            day={day}
            tent={dialogTent}
            bookings={db.bookings}
            assignedHere={assignedHere}
            onAssign={(bid) => store.assignTent(day.id, dialogTent.id, bid)}
          />
        )}
      </Dialog>

      {dayForm && (
        <DayDialog
          form={dayForm}
          setForm={setDayForm}
          onSave={saveDay}
          onDelete={dayForm.mode === 'edit' ? () => { if (confirm(`${t('deleteDay')}?`)) { store.deleteDay(day.id); setDayForm(null); } } : null}
        />
      )}
    </>
  );
}

function DayDialog({ form, setForm, onSave, onDelete }) {
  const { t } = useLang();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <Dialog
      open
      onClose={() => setForm(null)}
      title={form.mode === 'add' ? t('addDay') : t('editDay')}
      footer={
        <>
          {onDelete && <button className="btn btn-danger" onClick={onDelete}><Trash />{t('deleteDay')}</button>}
          <div className="spacer" />
          <button className="btn" onClick={() => setForm(null)}>{t('cancel')}</button>
          <button className="btn btn-primary" onClick={onSave}>{t('save')}</button>
        </>
      }
    >
      <div className="form-grid">
        <Field label={t('date')}>
          <input className="input" type="date" value={form.date} onChange={set('date')} />
        </Field>
        {form.mode === 'add' ? (
          <Field label={t('tentsCount')}>
            <input className="input" type="number" min={1} max={300} value={form.tents} onChange={set('tents')} />
          </Field>
        ) : <div />}
        <Field label={`${t('place')} (English)`}><input className="input" value={form.place || ''} onChange={set('place')} /></Field>
        <Field label={`${t('place')} (ગુજરાતી)`}><input className="input" value={form.placeGu || ''} onChange={set('placeGu')} /></Field>
        <Field label={`${t('ground')} (English)`}><input className="input" value={form.ground || ''} onChange={set('ground')} /></Field>
        <Field label={`${t('ground')} (ગુજરાતી)`}><input className="input" value={form.groundGu || ''} onChange={set('groundGu')} /></Field>
      </div>
    </Dialog>
  );
}
