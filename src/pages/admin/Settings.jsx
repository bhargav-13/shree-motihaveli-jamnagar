import { useState } from 'react';
import { Plus, Trash, Check, RotateCcw } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { useStore } from '../../store/StoreContext';
import { Card, Field, PageHead } from '../../components/ui';
import { uid } from '../../utils/format';

function Section({ title, desc, children }) {
  return (
    <div className="settings-section">
      <div>
        <h3>{title}</h3>
        {desc && <p>{desc}</p>}
      </div>
      <div className="stack">{children}</div>
    </div>
  );
}

export default function Settings() {
  const { t } = useLang();
  const { db, saveSettings, resetDemo } = useStore();
  const [s, setS] = useState(() => structuredClone(db.settings));
  const [saved, setSaved] = useState(false);

  const set = (k, v) => { setS((o) => ({ ...o, [k]: v })); setSaved(false); };
  const setPkg = (i, k, v) => set('packages', s.packages.map((p, j) => (j === i ? { ...p, [k]: v } : p)));
  const setMeal = (i, v) => set('meals', s.meals.map((m, j) => (j === i ? { ...m, start: v } : m)));

  const save = () => {
    saveSettings({
      ...s,
      packages: s.packages
        .filter((p) => p.name.trim())
        .map((p) => ({ ...p, price: Number(p.price) || 0, persons: Number(p.persons) || 1 })),
      tentsPerDay: Number(s.tentsPerDay) || 60,
    });
    setSaved(true);
  };

  return (
    <>
      <PageHead title={t('settings')}>
        {saved && <span className="badge badge-success"><Check />{t('saved')}</span>}
        <button className="btn btn-primary" onClick={save}>{t('save')}</button>
      </PageHead>

      <Card>
        <Section title={t('trustDetails')} desc={`${t('invoice')} / ${t('receipt')}`}>
          <div className="form-grid">
            <Field label={`${t('trustName')} (English)`}>
              <input className="input" value={s.trustName} onChange={(e) => set('trustName', e.target.value)} />
            </Field>
            <Field label={`${t('trustName')} (ગુજરાતી)`}>
              <input className="input" value={s.trustNameGu} onChange={(e) => set('trustNameGu', e.target.value)} />
            </Field>
            <Field label={t('address')} className="col-2">
              <textarea className="textarea" rows={2} value={s.address} onChange={(e) => set('address', e.target.value)} />
            </Field>
            <Field label={t('phone')}>
              <input className="input" value={s.phone} onChange={(e) => set('phone', e.target.value)} />
            </Field>
          </div>
        </Section>

        <Section title={t('packages')} desc={t('choosePackage')}>
          <div className="card table-wrap" style={{ boxShadow: 'none' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>{t('packageName')} (EN)</th>
                  <th>{t('packageName')} (GU)</th>
                  <th>{t('price')} (₹)</th>
                  <th>{t('tentSize')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {s.packages.map((p, i) => {
                  const used = db.bookings.some((b) => b.packageId === p.id);
                  return (
                    <tr key={p.id}>
                      <td><input className="input" value={p.name} onChange={(e) => setPkg(i, 'name', e.target.value)} /></td>
                      <td><input className="input" value={p.nameGu} onChange={(e) => setPkg(i, 'nameGu', e.target.value)} /></td>
                      <td><input className="input num" inputMode="numeric" value={p.price} onChange={(e) => setPkg(i, 'price', e.target.value.replace(/\D/g, ''))} /></td>
                      <td style={{ width: 110 }}><input className="input" type="number" min={1} max={20} value={p.persons} onChange={(e) => setPkg(i, 'persons', e.target.value)} /></td>
                      <td className="right">
                        <button className="btn btn-ghost btn-icon btn-sm" disabled={used} title={t('delete')}
                          onClick={() => set('packages', s.packages.filter((_, j) => j !== i))}><Trash /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div>
            <button className="btn btn-sm" onClick={() => set('packages', [...s.packages, { id: uid('p'), name: '', nameGu: '', price: '', persons: 2 }])}>
              <Plus />{t('addPackage')}
            </button>
          </div>
        </Section>

        <Section title={t('mealTimings')} desc={t('mealWindow')}>
          <div className="form-grid">
            {s.meals.map((m, i) => (
              <Field key={m.id} label={`${t(m.id)} – ${t('startTime')}`}>
                <input className="input" type="time" value={m.start} onChange={(e) => setMeal(i, e.target.value)} />
              </Field>
            ))}
          </div>
        </Section>

        <Section title={t('placement')}>
          <Field label={t('defaultTents')}>
            <input className="input" type="number" min={1} style={{ maxWidth: 160 }} value={s.tentsPerDay} onChange={(e) => set('tentsPerDay', e.target.value)} />
          </Field>
        </Section>

        <Section title={t('loginSettings')}>
          <div className="form-grid">
            <Field label={t('username')}>
              <input className="input" value={s.admin.username} onChange={(e) => set('admin', { ...s.admin, username: e.target.value })} />
            </Field>
            <Field label={t('password')}>
              <input className="input" type="password" value={s.admin.password} onChange={(e) => set('admin', { ...s.admin, password: e.target.value })} />
            </Field>
          </div>
        </Section>

        <Section title={t('data')} desc={t('resetConfirm')}>
          <div>
            <button className="btn btn-danger" onClick={() => { if (confirm(t('resetConfirm'))) { resetDemo(); location.hash = '#/'; } }}>
              <RotateCcw />{t('resetData')}
            </button>
          </div>
        </Section>
      </Card>
    </>
  );
}
