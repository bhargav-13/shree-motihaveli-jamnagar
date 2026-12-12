import { Link, useNavigate } from 'react-router-dom';
import { Users, Tent, IndianRupee, HandHeart, Utensils, Plus, MapPin, ArrowRight, Package } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { useStore } from '../../store/StoreContext';
import { Card, PageHead } from '../../components/ui';
import { currentMeal } from '../../utils/meal';
import { dayKey, fmtDate, inr } from '../../utils/format';
import { BHET_PURPOSES } from '../../store/seed';

function Kpi({ icon: Icon, label, value, sub }) {
  return (
    <div className="card kpi">
      <div className="kpi-top"><span>{label}</span><Icon /></div>
      <div className="kpi-value">{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const { t, tx, lang } = useLang();
  const { db, isSuper } = useStore();
  const nav = useNavigate();
  const today = dayKey();
  const yatris = db.bookings.reduce((n, b) => n + b.persons.length, 0);
  const tentTotal = db.bookings.reduce((n, b) => n + b.amount, 0);
  const bhetTotal = db.bhet.reduce((n, b) => n + b.amount, 0);
  const scansToday = db.mealScans.filter((s) => s.date === today);
  const camp = db.days.find((d) => d.date === today);
  const campBooked = camp ? camp.tents.filter((x) => x.bookingId).length : 0;
  const meal = currentMeal(db.settings);

  return (
    <>
      <PageHead title={t('dashboard')} sub={fmtDate(new Date(), lang)}>
        {!isSuper && (
          <>
            <Link to="/bhet" className="btn"><HandHeart />{t('newBhet')}</Link>
            <Link to="/booking/new" className="btn btn-primary"><Plus />{t('newBooking')}</Link>
          </>
        )}
      </PageHead>

      <div className="grid grid-4 mb">
        <Kpi icon={Tent} label={t('totalBookings')} value={db.bookings.length} sub={`${t('totalYatris')}: ${yatris}`} />
        <Kpi icon={IndianRupee} label={t('tentCollection')} value={inr(tentTotal)} sub={`${t('invoice')}: ${db.bookings.length}`} />
        <Kpi icon={HandHeart} label={t('bhetCollection')} value={inr(bhetTotal)} sub={`${t('receipt')}: ${db.bhet.length}`} />
        <Kpi
          icon={Utensils}
          label={t('mealsToday')}
          value={scansToday.length}
          sub={meal ? `${t('validNow')}: ${t(meal.id)}` : t('notMealTime')}
        />
      </div>

      <div className="grid grid-main-side">
        <div className="stack">
          <Card
            title={t('recentBookings')}
            icon={Tent}
            action={<Link to="/bookings" className="btn btn-ghost btn-sm">{t('viewAll')}<ArrowRight /></Link>}
            bodyClass="table-wrap"
          >
            <table className="table">
              <thead>
                <tr>
                  <th>{t('name')}</th>
                  <th>{t('package')}</th>
                  <th className="hide-sm">{t('date')}</th>
                  <th className="right">{t('amount')}</th>
                </tr>
              </thead>
              <tbody>
                {[...db.bookings].reverse().slice(0, 6).map((b) => (
                  <tr key={b.id} className="clickable" onClick={() => nav('/bookings', { state: { open: b.id } })}>
                    <td>
                      <div className="cell-main">{b.name}</div>
                      <div className="cell-sub">{b.id} · {b.city}</div>
                    </td>
                    <td>{tx(b.packageName, b.packageNameGu)} <span className="muted hide-sm">· {b.tentPersons} {t('persons')}</span></td>
                    <td className="muted nowrap hide-sm">{fmtDate(b.createdAt, lang)}</td>
                    <td className="right num strong">{inr(b.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Card icon={HandHeart} title={t('bhetByHead')} action={<Link to="/bhet" className="btn btn-ghost btn-sm">{t('viewAll')}<ArrowRight /></Link>} bodyClass="">
            <ul className="rows">
              {BHET_PURPOSES.map((p) => {
                const list = db.bhet.filter((b) => b.purpose === p);
                return (
                  <li key={p}>
                    <div>
                      <div className="strong">{t(p)}</div>
                      <div className="small muted">{list.length} {t('receipts')}</div>
                    </div>
                    <div className="num strong">{inr(list.reduce((n, b) => n + b.amount, 0))}</div>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>

        <div className="stack">
          <Card icon={MapPin} title={t('todaysCamp')} action={camp && <Link to="/placement" className="btn btn-sm">{t('view')}</Link>}>
            {camp ? (
              <div className="stack">
                <div className="hstack">
                  <MapPin className="muted" size={18} />
                  <div>
                    <div className="strong">{tx(camp.place, camp.placeGu)}</div>
                    <div className="small muted">{tx(camp.ground, camp.groundGu)}</div>
                  </div>
                </div>
                <div>
                  <div className="between small mb" style={{ marginBottom: 8 }}>
                    <span className="muted">{t('occupancy')}</span>
                    <span className="num strong">{campBooked} / {camp.tents.length}</span>
                  </div>
                  <div className="progress"><div style={{ width: `${(campBooked / Math.max(1, camp.tents.length)) * 100}%` }} /></div>
                </div>
                <div>
                  <div className="stat-line"><span className="muted">{t('tentsCount')}</span><span className="v">{camp.tents.length}</span></div>
                  <div className="stat-line"><span className="muted">{t('booked')}</span><span className="v">{campBooked}</span></div>
                  <div className="stat-line"><span className="muted">{t('waitingFamilies')}</span><span className="v">{db.bookings.length - campBooked}</span></div>
                </div>
              </div>
            ) : (
              <p className="muted small">{t('noCampToday')}</p>
            )}
          </Card>

          <Card icon={Package} title={t('packageWise')}>
            <div className="stack">
              {db.settings.packages.map((p) => {
                const list = db.bookings.filter((b) => b.packageId === p.id);
                const pct = db.bookings.length ? (list.length / db.bookings.length) * 100 : 0;
                return (
                  <div key={p.id}>
                    <div className="between small" style={{ marginBottom: 6 }}>
                      <span>
                        <span className="strong">{tx(p.name, p.nameGu)}</span>
                        <span className="muted"> · {inr(p.price)} · {p.persons} {t('persons')}</span>
                      </span>
                      <span className="num strong">{list.length}</span>
                    </div>
                    <div className="progress"><div style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
