import { useState } from 'react';
import { Search, HandHeart, CircleAlert, Receipt } from 'lucide-react';
import { useLang } from '../i18n/LangContext';
import { useStore } from '../store/StoreContext';
import { Card, Empty, Field, PageHead } from '../components/ui';
import DocModal from '../components/DocModal';
import { PAY_MODES } from './admin/NewBooking';
import { fmtDateTime, inr } from '../utils/format';
import { useDemoAction } from '../demo/bus';

const PURPOSES = ['generalBhet', 'annadan', 'mandirSeva', 'gaushala'];
const QUICK = [501, 1100, 2100, 5100, 11000, 21000];

export default function Bhet() {
  const { t, lang } = useLang();
  const { db, addBhet, isAdmin, me } = useStore();
  const blank = () => ({
    name: me?.name || '', phone: me?.phone || '', city: me?.city || '', pan: '',
    amount: '', purpose: 'generalBhet', payMode: isAdmin ? 'cash' : 'upi', txnRef: '',
  });
  const [f, setF] = useState(blank);
  const [err, setErr] = useState('');
  const [doc, setDoc] = useState(null);
  const [fresh, setFresh] = useState(false);
  const [q, setQ] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useDemoAction('fillBhet', ({ data }) => { setErr(''); setF({ ...blank(), ...data }); });

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim() || !(Number(f.amount) > 0)) return setErr(t('required'));
    if (f.payMode !== 'cash' && !f.txnRef.trim()) return setErr(t('required'));
    if (f.pan && !/^[A-Z]{5}\d{4}[A-Z]$/i.test(f.pan.trim())) return setErr(`${t('pan')}: ABCDE1234F`);
    setErr('');
    setFresh(true);
    setDoc(addBhet(f));
    setF(blank());
  };

  const mine = db.bhet.filter((b) => isAdmin || b.phone === me?.phone);
  const list = [...mine]
    .filter((b) => !q || [b.name, b.phone, b.city, b.receiptNo].some((v) => String(v).toLowerCase().includes(q.toLowerCase())))
    .reverse();
  const total = mine.reduce((n, b) => n + b.amount, 0);

  return (
    <>
      <PageHead title={t('bhet')} sub={`${t('total')}: ${inr(total)} · ${t('receipt')}: ${mine.length}`} />

      <div className="grid grid-side-main">
        <form onSubmit={submit}>
          <Card
            title={t('giveBhet')}
            footer={
              <button className="btn btn-primary btn-block">
                <HandHeart />{t('giveBhet')}{Number(f.amount) > 0 ? ` · ${inr(f.amount)}` : ''}
              </button>
            }
          >
            <div className="stack">
              <Field label={t('amountRs')}>
                <div className="input-prefix">
                  <span>₹</span>
                  <input className="input input-lg num" value={f.amount} inputMode="numeric" placeholder="0"
                    onChange={(e) => setF({ ...f, amount: e.target.value.replace(/\D/g, '').slice(0, 9) })} />
                </div>
              </Field>
              <div className="option-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                {QUICK.map((a) => (
                  <button type="button" key={a} className={`option num ${Number(f.amount) === a ? 'on' : ''}`} style={{ justifyContent: 'center' }}
                    onClick={() => setF({ ...f, amount: String(a) })}>{inr(a)}</button>
                ))}
              </div>

              <Field label={t('bhetFor')}>
                <select className="select" value={f.purpose} onChange={set('purpose')}>
                  {PURPOSES.map((p) => <option key={p} value={p}>{t(p)}</option>)}
                </select>
              </Field>

              <Field label={t('name')}>
                <input className="input" value={f.name} onChange={set('name')} />
              </Field>
              <div className="form-grid">
                <Field label={t('mobile')} optional>
                  <input className="input" value={f.phone} onChange={set('phone')} inputMode="numeric" />
                </Field>
                <Field label={t('city')} optional>
                  <input className="input" value={f.city} onChange={set('city')} />
                </Field>
              </div>
              <Field label={t('pan')} optional>
                <input className="input mono" value={f.pan} maxLength={10} placeholder="ABCDE1234F"
                  onChange={(e) => setF({ ...f, pan: e.target.value.toUpperCase() })} />
              </Field>

              <Field label={t('paymentMode')}>
                <div className="option-grid">
                  {PAY_MODES.map(([m, Icon]) => (
                    <button type="button" key={m} className={`option ${f.payMode === m ? 'on' : ''}`} onClick={() => setF({ ...f, payMode: m })}>
                      <Icon />{t(m)}
                    </button>
                  ))}
                </div>
              </Field>
              {f.payMode !== 'cash' && (
                <Field label={t('txnRef')}>
                  <input className="input" value={f.txnRef} onChange={set('txnRef')} />
                </Field>
              )}
              {err && <div className="alert alert-danger"><CircleAlert />{err}</div>}
            </div>
          </Card>
        </form>

        <Card bodyClass="">
          <div className="toolbar">
            <div className="card-title grow">{isAdmin ? t('allBhet') : t('myBhet')}</div>
            {isAdmin && (
              <div className="input-icon">
                <Search />
                <input className="input" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
            )}
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('receiptNo')}</th>
                  <th>{t('name')}</th>
                  <th>{t('bhetFor')}</th>
                  <th className="right">{t('amount')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.map((b) => (
                  <tr key={b.id} className="clickable" onClick={() => { setFresh(false); setDoc(b); }}>
                    <td>
                      <div className="cell-main mono small">{b.receiptNo}</div>
                      <div className="cell-sub">{fmtDateTime(b.createdAt, lang)}</div>
                    </td>
                    <td>
                      <div className="cell-main">{b.name}</div>
                      <div className="cell-sub">{[b.city, t(b.payMode)].filter(Boolean).join(' · ')}</div>
                    </td>
                    <td>{t(b.purpose)}</td>
                    <td className="right num strong">{inr(b.amount)}</td>
                    <td className="right"><button className="btn btn-ghost btn-icon btn-sm" aria-label={t('receipt')}><Receipt /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!list.length && <Empty icon={HandHeart}>{t('noData')}</Empty>}
          </div>
        </Card>
      </div>

      <DocModal open={!!doc} type="bhet" data={doc} successText={fresh ? t('bhetDone') : null} onClose={() => setDoc(null)} />
    </>
  );
}
