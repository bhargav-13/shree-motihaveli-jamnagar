import { useState } from 'react';
import {
  Briefcase, Check, CircleAlert, ChartColumn, BookUser, MapPinned, ScanQrCode, TentTree, Eye, HandHeart, KeyRound, Map, MessageSquareWarning, Pencil, Plus, ScanLine, Search,
  ShieldCheck, Tent, Trash, UserPlus, Users as UsersIcon, X,
} from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { isEmail, normEmail, useStore } from '../../store/StoreContext';
import { DEFAULT_ACCESS, STAFF_PAGES, staffAreas } from '../../store/access';
import { Card, Dialog, Empty, Field, PageHead } from '../../components/ui';
import { uid } from '../../utils/format';

const PAGE_ICONS = {
  complaints: MessageSquareWarning, mealScanner: ScanQrCode, newBooking: TentTree, bookings: BookUser,
  placement: MapPinned, mealReport: ChartColumn, bhet: HandHeart,
};

const initials = (name) => String(name || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

/** A set of on/off buttons (used for work areas and for page access). */
function Toggles({ items, value, onChange }) {
  const flip = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <div className="toggle-grid">
      {items.map(({ id, label, icon: Icon }) => {
        const on = value.includes(id);
        return (
          <button type="button" key={id} className={`option ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => flip(id)}>
            {Icon && <Icon />}<span className="grow">{label}</span>{on && <Check className="toggle-tick" />}
          </button>
        );
      })}
    </div>
  );
}

/** Super admin only: every login of the app, with what each one can open. */
export default function Users() {
  const { t, tx } = useLang();
  const { db, saveUsers } = useStore();
  const { settings } = db;
  const staff = settings.staff || [];
  const areas = settings.areas || [];

  const [edit, setEdit] = useState(null); // { kind: 'super' | 'admin' | 'staff' | 'family', isNew, ...fields }
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState(false);
  const [q, setQ] = useState('');
  const [newArea, setNewArea] = useState({ name: '', nameGu: '' });

  const open = (e) => { setEdit(e); setErr(''); setSaved(false); };
  const set = (k) => (v) => { setEdit((e) => ({ ...e, [k]: v?.target ? v.target.value : v })); setErr(''); };
  const done = () => { setEdit(null); setSaved(true); };

  // every login email except the one being edited – an email may be used only once
  const otherEmails = (skip) => new Set([
    skip !== 'super' && settings.superAdmin.email,
    skip !== 'admin' && settings.admin.email,
    ...staff.filter((s) => s.id !== skip).map((s) => s.email),
    ...db.bookings.flatMap((b) => b.persons.map((p) => p.email)),
  ].filter(Boolean).map(normEmail));

  const save = () => {
    const e = edit;
    if (e.kind === 'family') {
      if (e.password.trim().length < 6) return setErr(t('passwordShort'));
      saveUsers({ familyPasswords: { [e.id]: e.password.trim() } });
      return done();
    }
    if (e.kind === 'staff' && !e.name.trim()) return setErr(t('required'));
    if (!isEmail(e.email)) return setErr(t('emailInvalid'));
    const skip = e.kind === 'staff' ? e.id : e.kind;
    if (otherEmails(skip).has(normEmail(e.email))) return setErr(t('emailDuplicate'));
    if ((e.password || '').length < 6) return setErr(t('passwordShort'));

    const login = { email: normEmail(e.email), password: e.password };
    if (e.kind === 'super') saveUsers({ superAdmin: login });
    else if (e.kind === 'admin') saveUsers({ admin: login });
    else {
      if (!e.access.length) return setErr(t('chooseAccess'));
      const row = { id: e.id, name: e.name.trim(), phone: e.phone || '', ...login, areas: e.areas, access: e.access };
      saveUsers({ staff: e.isNew ? [...staff, row] : staff.map((s) => (s.id === e.id ? row : s)) });
    }
    done();
  };

  const staffBusy = (id) => db.complaints.some((c) => c.assignedTo === id && c.status !== 'closed');
  const removeStaff = () => {
    if (!confirm(`${t('delete')}: ${edit.name}?`)) return;
    saveUsers({ staff: staff.filter((s) => s.id !== edit.id) });
    done();
  };

  const addArea = (ev) => {
    ev.preventDefault();
    const name = newArea.name.trim();
    if (!name) return;
    saveUsers({ areas: [...areas, { id: uid('ar'), name, nameGu: newArea.nameGu.trim() || name }] });
    setNewArea({ name: '', nameGu: '' });
  };
  const areaUsed = (id) => staff.some((s) => (s.areas || []).includes(id));

  const families = db.bookings.filter((b) => {
    const s = q.trim().toLowerCase();
    return !s || [b.name, b.id, b.city, b.phone, ...b.persons.map((p) => p.email)].some((v) => String(v || '').toLowerCase().includes(s));
  });

  const pageItems = STAFF_PAGES.map((p) => ({ id: p.key, label: t(p.key), icon: PAGE_ICONS[p.key] }));
  const areaItems = areas.map((a) => ({ id: a.id, label: tx(a.name, a.nameGu) }));

  const office = [
    { kind: 'super', name: t('superAdmin'), login: settings.superAdmin, icon: Eye, access: t('accessSuper') },
    { kind: 'admin', name: t('adminLogin'), login: settings.admin, icon: ShieldCheck, access: t('accessFull') },
  ];

  return (
    <>
      <PageHead title={t('users')} sub={t('usersSub')}>
        {saved && <span className="badge badge-success"><Check />{t('saved')}</span>}
        <button className="btn btn-primary" onClick={() => open({ kind: 'staff', isNew: true, id: uid('st'), name: '', phone: '', email: '', password: '', areas: [], access: [...DEFAULT_ACCESS] })}>
          <UserPlus />{t('addStaff')}
        </button>
      </PageHead>

      <div className="stack">
        {/* ---------- office logins ---------- */}
        <Card icon={ShieldCheck} title={t('officeLogins')} desc={t('officeLoginsHelp')} bodyClass="">
          <ul className="user-list">
            {office.map((u) => (
              <li key={u.kind} className="user-row">
                <div className={`avatar user-avatar user-avatar-${u.kind}`}><u.icon /></div>
                <div className="user-main">
                  <div className="user-title">{u.name}</div>
                  <div className="user-meta mono">{u.login.email}</div>
                </div>
                <div className="user-tags"><span className="badge badge-primary">{u.access}</span></div>
                <button className="btn btn-sm" onClick={() => open({ kind: u.kind, name: u.name, ...u.login })}><Pencil />{t('edit')}</button>
              </li>
            ))}
          </ul>
        </Card>

        {/* ---------- staff ---------- */}
        <Card icon={UsersIcon} title={`${t('staffMembers')} · ${staff.length}`} desc={t('staffHelp2')} bodyClass="">
          <ul className="user-list">
            {staff.map((s) => (
              <li key={s.id} className="user-row">
                <div className="avatar user-avatar">{initials(s.name)}</div>
                <div className="user-main">
                  <div className="user-title">{s.name}</div>
                  <div className="user-meta"><span className="mono">{s.email}</span>{s.phone ? ` · ${s.phone}` : ''}</div>
                </div>
                <div className="user-tags">
                  <div className="user-tag-line">
                    <span className="user-tag-lbl">{t('workAreas')}</span>
                    {staffAreas(s, settings).map((a) => <span key={a.id} className="badge badge-outline">{tx(a.name, a.nameGu)}</span>)}
                    {!staffAreas(s, settings).length && <span className="muted small">—</span>}
                  </div>
                  <div className="user-tag-line">
                    <span className="user-tag-lbl">{t('access')}</span>
                    {STAFF_PAGES.filter((p) => (s.access || []).includes(p.key)).map((p) => {
                      const Icon = PAGE_ICONS[p.key];
                      return <span key={p.key} className="badge badge-primary"><Icon />{t(p.key)}</span>;
                    })}
                  </div>
                </div>
                <button className="btn btn-sm" onClick={() => open({ kind: 'staff', ...s, areas: [...(s.areas || [])], access: [...(s.access || [])] })}><Pencil />{t('edit')}</button>
              </li>
            ))}
          </ul>
          {!staff.length && <Empty icon={UsersIcon}>{t('noData')}</Empty>}
        </Card>

        {/* ---------- work areas ---------- */}
        <Card icon={Briefcase} title={t('workAreas')} desc={t('workAreasHelp')}>
          <div className="area-chips">
            {areas.map((a) => (
              <span key={a.id} className="area-chip">
                {tx(a.name, a.nameGu)}
                <span className="area-chip-n">{staff.filter((s) => (s.areas || []).includes(a.id)).length}</span>
                <button type="button" disabled={areaUsed(a.id)} title={areaUsed(a.id) ? t('areaInUse') : t('delete')} aria-label={t('delete')}
                  onClick={() => saveUsers({ areas: areas.filter((x) => x.id !== a.id) })}><X /></button>
              </span>
            ))}
          </div>
          <form className="area-add" onSubmit={addArea}>
            <input className="input" placeholder={`${t('areaName')} (English)`} value={newArea.name} onChange={(e) => setNewArea({ ...newArea, name: e.target.value })} />
            <input className="input" placeholder={`${t('areaName')} (ગુજરાતી)`} value={newArea.nameGu} onChange={(e) => setNewArea({ ...newArea, nameGu: e.target.value })} />
            <button className="btn" disabled={!newArea.name.trim()}><Plus />{t('addArea')}</button>
          </form>
        </Card>

        {/* ---------- yatri families ---------- */}
        <Card bodyClass="">
          <div className="toolbar">
            <div className="grow">
              <div className="card-title">{t('yatriLogins')} · {db.bookings.length}</div>
              <div className="card-desc">{t('yatriLoginsHelp')}</div>
            </div>
            <div className="input-icon">
              <Search />
              <input className="input" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
          <ul className="user-list users-families">
            {families.map((b) => (
              <li key={b.id} className="user-row">
                <div className="avatar user-avatar">{initials(b.name)}</div>
                <div className="user-main">
                  <div className="user-title">{b.name}</div>
                  <div className="user-meta">{b.id} · {b.city} · {b.persons.length} {t('persons')}</div>
                </div>
                <div className="user-tags">
                  <div className="user-meta mono">{b.persons.filter((p) => p.email).map((p) => p.email).join(', ')}</div>
                </div>
                <button className="btn btn-sm" onClick={() => open({ kind: 'family', id: b.id, name: b.name, password: b.password })}><KeyRound />{t('password')}</button>
              </li>
            ))}
          </ul>
          {!families.length && <Empty icon={UsersIcon}>{t('noData')}</Empty>}
        </Card>
      </div>

      {/* ---------- edit dialog ---------- */}
      <Dialog
        open={!!edit}
        onClose={() => setEdit(null)}
        wide={edit?.kind === 'staff'}
        title={edit?.kind === 'staff' ? (edit.isNew ? t('addStaff') : edit.name) : edit?.name}
        description={edit?.kind === 'family' ? t('familyPassword') : edit?.kind === 'staff' ? t('staffLogin') : t('login')}
        footer={edit && (
          <>
            {edit.kind === 'staff' && !edit.isNew && (
              <button className="btn btn-danger" disabled={staffBusy(edit.id)} title={staffBusy(edit.id) ? t('staffBusy') : ''} onClick={removeStaff}><Trash />{t('delete')}</button>
            )}
            <div className="spacer" />
            <button className="btn" onClick={() => setEdit(null)}>{t('cancel')}</button>
            <button className="btn btn-primary" onClick={save}>{t('save')}</button>
          </>
        )}
      >
        {edit && (
          <div className="stack">
            {edit.kind === 'staff' && (
              <div className="form-grid">
                <Field label={t('name')}><input className="input" value={edit.name} onChange={set('name')} autoFocus /></Field>
                <Field label={t('mobile')} optional>
                  <input className="input num" inputMode="numeric" value={edit.phone || ''} onChange={(e) => set('phone')(e.target.value.replace(/\D/g, '').slice(0, 10))} />
                </Field>
              </div>
            )}
            <div className="form-grid">
              {edit.kind !== 'family' && (
                <Field label={t('email')}>
                  <input className="input" type="email" autoCapitalize="none" spellCheck={false} value={edit.email || ''} onChange={set('email')} />
                </Field>
              )}
              <Field label={edit.kind === 'family' ? t('familyPassword') : t('password')}>
                <input className="input mono" autoCapitalize="none" spellCheck={false} value={edit.password || ''} onChange={set('password')} />
              </Field>
            </div>
            {edit.kind === 'staff' && (
              <>
                <div>
                  <div className="label">{t('workAreas')}</div>
                  <div className="hint" style={{ marginBottom: 8 }}>{t('workAreasPick')}</div>
                  <Toggles items={areaItems} value={edit.areas} onChange={set('areas')} />
                </div>
                <div>
                  <div className="label">{t('access')}</div>
                  <div className="hint" style={{ marginBottom: 8 }}>{t('accessPick')}</div>
                  <Toggles items={pageItems} value={edit.access} onChange={set('access')} />
                </div>
              </>
            )}
            {err && <div className="alert alert-danger" role="alert"><CircleAlert />{err}</div>}
          </div>
        )}
      </Dialog>
    </>
  );
}
