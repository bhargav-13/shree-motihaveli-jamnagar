import { useState } from 'react';
import { Check, Search } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { useStore } from '../../store/StoreContext';
import { Card, PageHead } from '../../components/ui';
import { MEAL_ICONS } from '../member/MealPass';
import { dayKey, fmtTime } from '../../utils/format';

export default function MealReport() {
  const { t } = useLang();
  const { db } = useStore();
  const [date, setDate] = useState(dayKey());
  const [q, setQ] = useState('');
  const scans = db.mealScans.filter((s) => s.date === date);
  const meals = db.settings.meals.map((m) => m.id);
  const totalPeople = db.bookings.reduce((n, b) => n + b.persons.length, 0);

  const rows = db.bookings
    .flatMap((b) =>
      b.persons.map((p, i) => ({
        key: `${b.id}-${i}`, b, p, no: i + 1,
        s: Object.fromEntries(meals.map((m) => [m, scans.find((x) => x.bookingId === b.id && x.personNo === i + 1 && x.meal === m)])),
      }))
    )
    .filter((r) => !q.trim() || [r.p.name, r.b.name, r.b.id].some((v) => v.toLowerCase().includes(q.trim().toLowerCase())));

  return (
    <>
      <PageHead title={t('mealReport')}>
        <input type="date" className="input" style={{ width: 170 }} value={date} onChange={(e) => setDate(e.target.value)} />
      </PageHead>

      <div className="grid grid-3 mb">
        {meals.map((m) => {
          const Icon = MEAL_ICONS[m];
          const n = scans.filter((s) => s.meal === m).length;
          return (
            <div key={m} className="card kpi">
              <div className="kpi-top"><span>{t(m)}</span>{Icon && <Icon />}</div>
              <div className="kpi-value">{n} <span className="muted" style={{ fontSize: 15, fontWeight: 500 }}>/ {totalPeople}</span></div>
              <div className="progress mt" style={{ marginTop: 10 }}><div style={{ width: `${(n / Math.max(1, totalPeople)) * 100}%` }} /></div>
            </div>
          );
        })}
      </div>

      <Card bodyClass="">
        <div className="toolbar">
          <div className="input-icon">
            <Search />
            <input className="input" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>{t('name')}</th>
                {meals.map((m) => <th key={m}>{t(m)}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  <td className="mono small">{r.b.id}-{r.no}</td>
                  <td>
                    <div className="cell-main">{r.p.name}</div>
                    <div className="cell-sub">{r.b.name}</div>
                  </td>
                  {meals.map((m) => (
                    <td key={m}>
                      {r.s[m]
                        ? <span className="badge badge-success"><Check />{fmtTime(r.s[m].at)}</span>
                        : <span className="subtle">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
