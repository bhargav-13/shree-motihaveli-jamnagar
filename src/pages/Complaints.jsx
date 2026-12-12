import { useState } from 'react';
import {
  Plus, Tent, UtensilsCrossed, Droplets, Sparkles, Zap, Bus, CircleHelp, Search, Phone,
  MessageSquareWarning, CircleCheck, RotateCcw, Play, UserCheck, Lock, CircleDot,
} from 'lucide-react';
import { useLang } from '../i18n/LangContext';
import { useStore } from '../store/StoreContext';
import { Card, Dialog, Empty, Field, PageHead, Sheet } from '../components/ui';
import { dayKey, fmtDateTime } from '../utils/format';
import { useDemoAction } from '../demo/bus';
import { areaText } from '../store/access';

export const CATEGORIES = [
  ['paal', Tent], ['prasaad', UtensilsCrossed], ['water', Droplets], ['cleaning', Sparkles],
  ['electricity', Zap], ['transport', Bus], ['other', CircleHelp],
];
const CAT_ICON = Object.fromEntries(CATEGORIES);

const STATUS_BADGE = {
  new: 'badge-primary', assigned: 'badge-info', inProgress: 'badge-warning',
  resolved: 'badge-success', reopened: 'badge-danger', closed: 'badge-outline',
};
const ACTIVE = ['new', 'assigned', 'inProgress', 'resolved', 'reopened'];

export function StatusBadge({ status }) {
  const { t } = useLang();
  return <span className={`badge ${STATUS_BADGE[status]}`}>{t(`cs_${status}`)}</span>;
}

/**
 * One page, three views:
 *  member – raise a complaint, follow it, close or reopen it once resolved
 *  admin  – see all, assign / reassign to a staff member, close
 *  staff  – see complaints assigned to them, start work, mark resolved
 */
export default function Complaints() {
  const { t, tx, lang } = useLang();
  const store = useStore();
  const { db, me, mePersonNo, isAdmin, isSuper, staffMe } = store;
  const role = isAdmin || isSuper ? 'admin' : staffMe ? 'staff' : 'member';
  // only staff who were given the complaints page can be assigned one
  const staff = (db.settings.staff || []).filter((s) => (s.access || []).includes('complaints'));

  const [tab, setTab] = useState('active');
  const [q, setQ] = useState('');
  const [viewId, setViewId] = useState(null);
  const [newOpen, setNewOpen] = useState(false);
  const [form, setForm] = useState({ category: '', text: '' });
  const [formErr, setFormErr] = useState('');
  const [sent, setSent] = useState(null);
  const [note, setNote] = useState('');
  const [assignee, setAssignee] = useState('');
  const [actErr, setActErr] = useState('');

  const mine = db.complaints.filter((c) =>
    role === 'admin' ? true : role === 'staff' ? c.assignedTo === staffMe.id : c.bookingId === me.id
  );
  const list = mine
    .filter((c) => (tab === 'all' ? true : tab === 'active' ? c.status !== 'closed' : c.status === tab))
    .filter((c) => !q || [c.id, c.name, c.phone, c.bookingId, c.text].some((v) => String(v).toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const count = (s) => mine.filter((c) => c.status === s).length;

  const view = db.complaints.find((c) => c.id === viewId);
  const open = (c) => { setViewId(c.id); setNote(''); setActErr(''); setAssignee(c.assignedTo || ''); };
  const staffName = (id) => (db.settings.staff || []).find((s) => s.id === id)?.name || '—';
  const todayDay = db.days.find((d) => d.date === dayKey());
  const paalOf = (bookingId) => todayDay?.tents.find((x) => x.bookingId === bookingId)?.no;

  // ---- member: raise a complaint ----
  const submitNew = (e) => {
    e.preventDefault();
    if (!form.category || form.text.trim().length < 5) return setFormErr(t('complaintNeeded'));
    const c = store.addComplaint({ bookingId: me.id, personNo: mePersonNo, ...form });
    setNewOpen(false);
    setForm({ category: '', text: '' });
    setFormErr('');
    setSent(c.id);
  };

  // ---- actions from the detail sheet ----
  const act = (action, needNote = false) => {
    if (needNote && !note.trim()) return setActErr(t('noteNeeded'));
    if (action === 'assigned' && !assignee) return setActErr(t('chooseStaff'));
    const by = role === 'staff' ? staffMe.id : role;
    store.complaintAction(view.id, { action, by, note, ...(action === 'assigned' ? { assignedTo: assignee } : {}) });
    setNote('');
    setActErr('');
  };

  // ---- guided demo hooks ----
  useDemoAction('fillComplaint', ({ data }) => { setNewOpen(true); setFormErr(''); setForm({ category: data.category, text: data.text }); });
  useDemoAction('openComplaint', ({ id }) => {
    const c = db.complaints.find((x) => x.id === id);
    if (c) { setTab('all'); open(c); }
  });
  useDemoAction('fillNote', ({ note: n, staffId }) => { setNote(n || ''); if (staffId) setAssignee(staffId); setActErr(''); });

  const who = (h) =>
    h.by === 'member' ? (view?.name || t('yatri')) : h.by === 'admin' ? t('trustOffice') : staffName(h.by);

  const tabs = ['active', 'new', ...(role === 'member' ? [] : ['assigned', 'inProgress', 'reopened']), 'resolved', 'closed', 'all'];

  return (
    <>
      <PageHead
        title={t('complaints')}
        sub={role === 'member' ? t('complaintsSubMember') : role === 'staff' ? t('complaintsSubStaff') : t('complaintsSubAdmin')}
      >
        {role === 'member' && (
          <button className="btn btn-primary" onClick={() => { setNewOpen(true); setSent(null); }}>
            <Plus />{t('raiseComplaint')}
          </button>
        )}
      </PageHead>

      <div className="stack">
        {sent && (
          <div className="alert alert-success">
            <CircleCheck />{t('complaintSent')} <b className="mono">{sent}</b>
          </div>
        )}

        {role !== 'member' && (
          <div className="grid grid-4 cmp-kpis">
            {[
              ['new', role === 'staff' ? 'assigned' : 'new'],
              ['inProgress', 'inProgress'],
              ['reopened', 'reopened'],
              ['resolved', 'resolved'],
            ].map(([k, s]) => (
              <button key={k} className={`card kpi cmp-kpi ${tab === s ? 'on' : ''}`} onClick={() => setTab(s)}>
                <div className="kpi-top"><span>{t(`cs_${s}`)}</span><CircleDot className={`dot-${s}`} /></div>
                <div className="kpi-value">{count(s)}</div>
              </button>
            ))}
          </div>
        )}

        <Card bodyClass="">
          <div className="toolbar">
            <div className="cmp-tabs grow">
              {tabs.map((x) => (
                <button key={x} className={tab === x ? 'on' : ''} onClick={() => setTab(x)}>
                  {x === 'active' ? t('activeComplaints') : x === 'all' ? t('all') : t(`cs_${x}`)}
                  {x !== 'all' && x !== 'active' && count(x) > 0 && <span className="cmp-count">{count(x)}</span>}
                </button>
              ))}
            </div>
            {role !== 'member' && (
              <div className="input-icon">
                <Search />
                <input className="input" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
            )}
          </div>

          {!list.length ? (
            <Empty icon={MessageSquareWarning}>{role === 'member' && !mine.length ? t('noComplaintsMember') : t('noData')}</Empty>
          ) : role === 'member' ? (
            <ul className="rows">
              {list.map((c) => {
                const Icon = CAT_ICON[c.category] || CircleHelp;
                return (
                  <li key={c.id} className="clickable cmp-row" onClick={() => open(c)}>
                    <div className="cmp-icon"><Icon /></div>
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="strong">{t(`cat_${c.category}`)} <span className="mono xs muted">{c.id}</span></div>
                      <div className="small muted cmp-text">{c.text}</div>
                      <div className="xs muted">{fmtDateTime(c.updatedAt, lang)}</div>
                    </div>
                    <StatusBadge status={c.status} />
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th><th>{t('yatri')}</th><th>{t('category')}</th>
                    <th>{t('paalToday')}</th>{role === 'admin' && <th>{t('assignedTo')}</th>}
                    <th>{t('updated')}</th><th>{t('status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((c) => (
                    <tr key={c.id} className="clickable" onClick={() => open(c)}>
                      <td className="mono small">{c.id}</td>
                      <td>
                        <div className="cell-main">{c.name}</div>
                        <div className="xs muted">{c.bookingId} · {c.phone}</div>
                      </td>
                      <td>{t(`cat_${c.category}`)}</td>
                      <td className="num">{paalOf(c.bookingId) ?? '—'}</td>
                      {role === 'admin' && <td>{c.assignedTo ? staffName(c.assignedTo) : <span className="muted">{t('notAssigned')}</span>}</td>}
                      <td className="small muted">{fmtDateTime(c.updatedAt, lang)}</td>
                      <td><StatusBadge status={c.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* ---------- raise a complaint (member) ---------- */}
      <Dialog
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title={t('raiseComplaint')}
        description={t('raiseComplaintHelp')}
        footer={
          <>
            <button className="btn" onClick={() => setNewOpen(false)}>{t('cancel')}</button>
            <button className="btn btn-primary" form="cmp-new">{t('sendComplaint')}</button>
          </>
        }
      >
        <form id="cmp-new" className="stack" onSubmit={submitNew}>
          <Field label={t('category')}>
            <div className="option-grid">
              {CATEGORIES.map(([k, Icon]) => (
                <button key={k} type="button" className={`option ${form.category === k ? 'on' : ''}`} onClick={() => setForm({ ...form, category: k })}>
                  <Icon />{t(`cat_${k}`)}
                </button>
              ))}
            </div>
          </Field>
          <Field label={t('describeProblem')}>
            <textarea className="textarea" rows={4} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder={t('describePlaceholder')} />
          </Field>
          {formErr && <div className="alert alert-danger">{formErr}</div>}
        </form>
      </Dialog>

      {/* ---------- complaint details ---------- */}
      <Sheet
        open={!!view}
        onClose={() => setViewId(null)}
        title={view ? `${t(`cat_${view.category}`)} · ${view.id}` : ''}
        description={view ? fmtDateTime(view.createdAt, lang) : ''}
      >
        {view && (
          <div className="stack">
            <div className="hstack" style={{ flexWrap: 'wrap' }}>
              <StatusBadge status={view.status} />
              {view.assignedTo && <span className="badge badge-outline"><UserCheck />{staffName(view.assignedTo)}</span>}
            </div>

            <dl className="dl">
              <div><dt>{t('yatri')}</dt><dd>{view.name}</dd></div>
              <div><dt>{t('mobile')}</dt><dd>{view.phone ? <a href={`tel:${view.phone}`} className="link"><Phone size={13} /> {view.phone}</a> : '—'}</dd></div>
              <div><dt>{t('family')}</dt><dd>{view.bookingId}</dd></div>
              <div><dt>{t('paalToday')}</dt><dd>{paalOf(view.bookingId) ? `${t('tentNo')} ${paalOf(view.bookingId)}${todayDay ? ` · ${lang === 'gu' ? todayDay.placeGu : todayDay.place}` : ''}` : '—'}</dd></div>
            </dl>

            <div className="cmp-quote">{view.text}</div>

            <div>
              <div className="label" style={{ marginBottom: 8 }}>{t('history')}</div>
              <ol className="timeline">
                {view.history.map((h, i) => (
                  <li key={i} className={`tl-${h.status}`}>
                    <div className="tl-head">
                      <b>{who(h)}</b> <span>{t(`ca_${h.action}`)}{h.action === 'assigned' && h.assignedTo ? ` → ${staffName(h.assignedTo)}` : ''}</span>
                    </div>
                    <div className="xs muted">{fmtDateTime(h.at, lang)}</div>
                    {h.note && <div className="tl-note">{h.note}</div>}
                  </li>
                ))}
              </ol>
            </div>

            {/* ---- what this person can do now ---- */}
            {role === 'admin' && !isSuper && view.status !== 'closed' && (
              <div className="cmp-actions">
                <div className="label">{view.assignedTo ? t('reassign') : t('assignToStaff')}</div>
                <select className="select" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                  <option value="">{t('chooseStaff')}</option>
                  {staff.map((s) => <option key={s.id} value={s.id}>{[s.name, areaText(s, db.settings, tx)].filter(Boolean).join(' · ')}</option>)}
                </select>
                <textarea className="textarea" rows={2} placeholder={t('noteOptional')} value={note} onChange={(e) => setNote(e.target.value)} />
                {actErr && <div className="alert alert-danger">{actErr}</div>}
                <div className="hstack" style={{ flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" onClick={() => act('assigned')}><UserCheck />{view.assignedTo ? t('reassign') : t('assign')}</button>
                  <button className="btn" onClick={() => act('closed')}><Lock />{t('closeComplaint')}</button>
                </div>
              </div>
            )}

            {role === 'staff' && ['assigned', 'inProgress', 'reopened'].includes(view.status) && (
              <div className="cmp-actions">
                <div className="label">{t('updateStatus')}</div>
                <textarea className="textarea" rows={2} placeholder={t('whatDidYouDo')} value={note} onChange={(e) => setNote(e.target.value)} />
                {actErr && <div className="alert alert-danger">{actErr}</div>}
                <div className="hstack" style={{ flexWrap: 'wrap' }}>
                  {view.status !== 'inProgress' && <button className="btn" onClick={() => act('started')}><Play />{t('startWork')}</button>}
                  <button className="btn btn-primary" onClick={() => act('resolved', true)}><CircleCheck />{t('markResolved')}</button>
                </div>
              </div>
            )}
            {role === 'staff' && view.status === 'resolved' && <div className="alert alert-info">{t('waitingYatri')}</div>}

            {role === 'member' && view.status === 'resolved' && (
              <div className="cmp-actions">
                <div className="label">{t('areYouSatisfied')}</div>
                <textarea className="textarea" rows={2} placeholder={t('reopenReason')} value={note} onChange={(e) => setNote(e.target.value)} />
                {actErr && <div className="alert alert-danger">{actErr}</div>}
                <div className="hstack" style={{ flexWrap: 'wrap' }}>
                  <button className="btn btn-primary" onClick={() => act('closed')}><CircleCheck />{t('satisfiedClose')}</button>
                  <button className="btn" onClick={() => act('reopened', true)}><RotateCcw />{t('notSatisfiedReopen')}</button>
                </div>
              </div>
            )}
            {role === 'member' && view.status !== 'resolved' && view.status !== 'closed' && (
              <div className="alert alert-info">{view.assignedTo ? t('beingHandled') : t('waitingAssign')}</div>
            )}
          </div>
        )}
      </Sheet>
    </>
  );
}
