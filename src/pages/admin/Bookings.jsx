import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus, Search, Receipt, Trash, Users } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { useStore } from '../../store/StoreContext';
import { Card, Empty, PageHead, Sheet } from '../../components/ui';
import DocModal from '../../components/DocModal';
import { fmtDate, inr } from '../../utils/format';

export default function Bookings() {
  const { t, tx, lang } = useLang();
  const { db, deleteBooking, isAdmin, can } = useStore();
  const loc = useLocation();
  const [q, setQ] = useState('');
  const [pkg, setPkg] = useState('');
  const [viewId, setViewId] = useState(loc.state?.open || null);
  const [invoice, setInvoice] = useState(null);
  useEffect(() => { if (loc.state?.open) setViewId(loc.state.open); }, [loc.state]);

  const view = db.bookings.find((b) => b.id === viewId);
  const list = db.bookings
    .filter((b) => !pkg || b.packageId === pkg)
    .filter((b) => {
      const s = q.trim().toLowerCase();
      return !s || [b.name, b.phone, b.city, b.id, b.invoiceNo, ...b.persons.flatMap((p) => [p.name, p.email])].some((v) => String(v).toLowerCase().includes(s));
    })
    .reverse();
  const total = list.reduce((n, b) => n + b.amount, 0);

  return (
    <>
      <PageHead title={t('bookings')} sub={`${t('totalBookings')}: ${db.bookings.length} · ${t('totalYatris')}: ${db.bookings.reduce((n, b) => n + b.persons.length, 0)}`}>
        {can('newBooking') && <Link to="/booking/new" className="btn btn-primary"><Plus />{t('newBooking')}</Link>}
      </PageHead>

      <Card bodyClass="">
        <div className="toolbar">
          <div className="input-icon">
            <Search />
            <input className="input" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="select" value={pkg} onChange={(e) => setPkg(e.target.value)}>
            <option value="">{t('package')}: {t('allFamilies')}</option>
            {db.settings.packages.map((p) => <option key={p.id} value={p.id}>{tx(p.name, p.nameGu)}</option>)}
          </select>
          <div className="grow" />
          <span className="small muted">{list.length} · <span className="num strong" style={{ color: 'var(--fg)' }}>{inr(total)}</span></span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t('name')}</th>
                <th>{t('mobile')}</th>
                <th>{t('package')}</th>
                <th>{t('paidBy')}</th>
                <th>{t('date')}</th>
                <th className="right">{t('amount')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id} className="clickable" onClick={() => setViewId(b.id)}>
                  <td>
                    <div className="cell-main">{b.name}</div>
                    <div className="cell-sub">{b.id} · {b.city} · {b.persons.length} {t('persons')}</div>
                  </td>
                  <td className="num">{b.phone}</td>
                  <td><span className="badge badge-outline">{tx(b.packageName, b.packageNameGu)}</span></td>
                  <td>{t(b.payMode)}</td>
                  <td className="muted nowrap">{fmtDate(b.createdAt, lang)}</td>
                  <td className="right num strong">{inr(b.amount)}</td>
                  <td className="right">
                    <button className="btn btn-sm" onClick={(e) => { e.stopPropagation(); setInvoice(b); }}>
                      <Receipt />{t('invoice')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <Empty icon={Users}>{t('noData')}</Empty>}
        </div>
      </Card>

      <Sheet
        open={!!view}
        onClose={() => setViewId(null)}
        title={view?.name}
        description={view && `${view.id} · ${view.invoiceNo}`}
        footer={view && (
          <>
            {isAdmin && (
              <button
                className="btn btn-danger"
                onClick={() => { if (confirm(`${t('delete')}: ${view.name}?`)) { deleteBooking(view.id); setViewId(null); } }}
              ><Trash />{t('delete')}</button>
            )}
            <div className="spacer" />
            <button className="btn btn-primary" onClick={() => setInvoice(view)}><Receipt />{t('invoice')}</button>
          </>
        )}
      >
        {view && (
          <div className="stack">
            <dl className="dl">
              <div><dt>{t('mobile')}</dt><dd className="num">{view.phone}</dd></div>
              <div><dt>{t('password')}</dt><dd className="mono">{view.password}</dd></div>
              <div><dt>{t('city')}</dt><dd>{view.city}</dd></div>
              <div><dt>{t('package')}</dt><dd>{tx(view.packageName, view.packageNameGu)} · {view.tentPersons} {t('persons')}</dd></div>
              <div><dt>{t('amount')}</dt><dd className="num">{inr(view.amount)}</dd></div>
              <div><dt>{t('paidBy')}</dt><dd>{t(view.payMode)}{view.txnRef ? ` · ${view.txnRef}` : ''}</dd></div>
            </dl>

            <div>
              <div className="label" style={{ marginBottom: 8 }}>{t('familyMembers')}</div>
              <div className="card" style={{ boxShadow: 'none' }}>
                <ul className="rows">
                  {view.persons.map((p, i) => (
                    <li key={i} style={{ padding: '10px 14px' }}>
                      <span className="hstack"><span className="member-idx">{i + 1}</span>{p.name}</span>
                      <span className="muted small num" style={{ textAlign: 'right' }}>
                        {[p.phone, p.age ? `${t('age')} ${p.age}` : ''].filter(Boolean).join(' · ')}
                        {(p.aadhaar || p.aadhaarImg) && (
                          <span style={{ display: 'block' }}>
                            {t('aadhaar')}: {p.aadhaar ? `XXXX XXXX ${p.aadhaar.slice(-4)}` : ''}
                            {p.aadhaarImg && <> <a href={p.aadhaarImg} target="_blank" rel="noreferrer">{t('aadhaarPhoto')}</a></>}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <div className="label" style={{ marginBottom: 8 }}>{t('tentsByDay')}</div>
              <div className="card" style={{ boxShadow: 'none' }}>
                <ul className="rows">
                  {db.days.map((d) => {
                    const tent = d.tents.find((x) => x.bookingId === view.id);
                    return (
                      <li key={d.id} style={{ padding: '10px 14px' }}>
                        <span>
                          <span className="strong">{tx(d.place, d.placeGu)}</span>
                          <span className="muted small"> · {fmtDate(d.date, lang)}</span>
                        </span>
                        {tent
                          ? <span className="badge badge-primary">{t('tentNo')} {tent.no}</span>
                          : <span className="badge">{t('notPlaced')}</span>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        )}
      </Sheet>

      <DocModal open={!!invoice} type="booking" data={invoice} onClose={() => setInvoice(null)} />
    </>
  );
}
