import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Users, ArrowLeft, ArrowRight, CircleAlert, Banknote, Smartphone, FileText, Landmark, Info, IdCard, Upload, X } from 'lucide-react';
import { useLang } from '../../i18n/LangContext';
import { isEmail, normEmail, useStore } from '../../store/StoreContext';
import { Card, Field, PageHead } from '../../components/ui';
import DocModal from '../../components/DocModal';
import { inr } from '../../utils/format';
import { useDemoAction } from '../../demo/bus';

export const PAY_MODES = [
  ['cash', Banknote],
  ['upi', Smartphone],
  ['cheque', FileText],
  ['bank', Landmark],
];

const blankPerson = () => ({ name: '', age: '', phone: '', email: '', aadhaar: '', aadhaarImg: '' });
const aadhaarOk = (p) => (p.aadhaar || '').replace(/\D/g, '').length === 12 || !!p.aadhaarImg;
const fmtAadhaar = (v) => (v || '').replace(/\D/g, '').slice(0, 12).replace(/(\d{4})(?=\d)/g, '$1 ');

// Shrink the photo before saving, so a phone camera picture stays small.
const readPhoto = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.6));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
    img.src = url;
  });

const blankForm = { name: '', phone: '', email: '', city: '', password: '', payMode: 'cash', txnRef: '' };

export default function NewBooking() {
  const { t, tx } = useLang();
  const { db, addBooking } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [pkgId, setPkgId] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [persons, setPersons] = useState([]);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(null);

  const pkg = db.settings.packages.find((p) => p.id === pkgId);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setPerson = (i, k, v) => setPersons((ps) => ps.map((p, j) => (j === i ? { ...p, [k]: v } : p)));

  const choose = (p) => {
    setPkgId(p.id);
    setPersons((old) => Array.from({ length: p.persons }, (_, i) => old[i] || blankPerson()));
  };

  const pickPhoto = async (i, file) => {
    if (!file) return;
    try {
      setPerson(i, 'aadhaarImg', await readPhoto(file));
      setErr('');
    } catch { setErr(t('photoError')); }
  };

  const next = () => {
    setErr('');
    if (step === 1) {
      if (!pkg) return setErr(t('choosePackage'));
      return setStep(2);
    }
    if (step === 2) {
      const phone = form.phone.replace(/\D/g, '');
      const email = normEmail(form.email);
      if (!form.name.trim() || phone.length !== 10 || !form.city.trim()) return setErr(t('required'));
      if (!isEmail(email)) return setErr(t('emailNeeded'));
      const filled = persons.map((p, i) => ({
        ...p,
        name: p.name.trim() || (i === 0 ? form.name.trim() : ''),
        phone: i === 0 ? phone : (p.phone || '').replace(/\D/g, ''),
        email: i === 0 ? email : normEmail(p.email),
      }));
      if (filled.some((p) => !p.name)) return setErr(t('required'));
      // every member needs their own number (children under 12 may use a parent's login)
      const bad = filled.find((p) => (p.phone ? p.phone.length !== 10 : !(Number(p.age) > 0 && Number(p.age) < 12)));
      if (bad) return setErr(`${t('memberPhoneNeeded')}: ${bad.name}`);
      const noId = filled.find((p) => !aadhaarOk(p));
      if (noId) return setErr(`${t('aadhaarNeeded')}: ${noId.name}`);
      const used = new Set(db.bookings.flatMap((b) => [b.phone, ...b.persons.map((x) => x.phone)]).filter(Boolean));
      const mine = filled.map((p) => p.phone).filter(Boolean);
      const dup = mine.find((x, i) => used.has(x) || mine.indexOf(x) !== i);
      if (dup) return setErr(`${t('duplicateMobile')}: ${dup}`);
      // an email is a login, so it must be valid and belong to one person only
      const badMail = filled.find((p) => p.email && !isEmail(p.email));
      if (badMail) return setErr(`${t('emailNeeded')}: ${badMail.name}`);
      const usedMail = new Set([db.settings.admin.email, ...(db.settings.staff || []).map((x) => x.email), ...db.bookings.flatMap((b) => b.persons.map((x) => x.email))].filter(Boolean).map(normEmail));
      const mails = filled.map((p) => p.email).filter(Boolean);
      const dupMail = mails.find((x, i) => usedMail.has(x) || mails.indexOf(x) !== i);
      if (dupMail) return setErr(`${t('duplicateEmail')}: ${dupMail}`);
      setPersons(filled);
      setForm((f) => ({ ...f, phone, email, password: f.password || `yatra${phone.slice(-4)}` }));
      return setStep(3);
    }
    if (form.password.trim().length < 6) return setErr(t('passwordShort'));
    if (form.payMode !== 'cash' && !form.txnRef.trim()) return setErr(t('required'));
    setDone(addBooking({ ...form, packageId: pkgId, persons }));
  };

  // guided demo: fill a sample family and jump to the members step
  useDemoAction('fillBooking', ({ data }) => {
    setDone(null); setErr('');
    setPkgId(data.packageId);
    setPersons(data.persons.map((p) => ({ ...blankPerson(), ...p })));
    setForm({ name: data.name, phone: data.phone, email: data.email, city: data.city, password: data.password, payMode: data.payMode, txnRef: data.txnRef });
    setStep(2);
  });

  const back = () => { setErr(''); setStep((s) => s - 1); };
  const reset = () => { setDone(null); setStep(1); setPkgId(null); setPersons([]); setForm(blankForm); };
  const steps = [t('step1'), t('step2'), t('step3')];

  return (
    <>
      <PageHead title={t('newBooking')} sub={t('choosePackage')} />

      <div className="stepper">
        {steps.map((s, i) => (
          <Fragment key={s}>
            {i > 0 && <div className="stepper-line" />}
            <div className={`stepper-item ${step === i + 1 ? 'on' : ''} ${step > i + 1 ? 'done' : ''}`}>
              <span className="stepper-num">{step > i + 1 ? <Check /> : i + 1}</span>
              <span className="txt">{s}</span>
            </div>
          </Fragment>
        ))}
      </div>

      <div className="grid grid-main-side">
        <Card
          title={steps[step - 1]}
          footer={
            <>
              {step > 1 && <button className="btn" onClick={back}><ArrowLeft />{t('back')}</button>}
              <div className="grow" />
              <button className="btn btn-primary" onClick={next}>
                {step === 3 ? <><Check />{t('confirmPay')}</> : <>{t('next')}<ArrowRight /></>}
              </button>
            </>
          }
        >
          <div className="stack">
            {step === 1 && (
              <div className="pkg-list">
                {db.settings.packages.map((p) => (
                  <button key={p.id} type="button" className={`pkg ${pkgId === p.id ? 'on' : ''}`} onClick={() => choose(p)}>
                    <div className="pkg-top">
                      <span className="pkg-name">{tx(p.name, p.nameGu)}</span>
                      <span className="pkg-radio" />
                    </div>
                    <div className="pkg-price">{inr(p.price)}</div>
                    <div className="pkg-meta"><Users />{p.persons} {t('personTent')}</div>
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <>
                <div className="form-grid">
                  <Field label={t('headName')} className="col-2">
                    <input className="input" value={form.name} onChange={set('name')} autoFocus />
                  </Field>
                  <Field label={t('mobile')}>
                    <input className="input" value={form.phone} onChange={set('phone')} inputMode="numeric" maxLength={11} placeholder="10 digits" />
                  </Field>
                  <Field label={t('city')}>
                    <input className="input" value={form.city} onChange={set('city')} />
                  </Field>
                  <Field label={t('email')} hint={t('loginEmailHint')} className="col-2">
                    <input className="input" type="email" value={form.email} onChange={set('email')} placeholder="name@example.com" autoCapitalize="none" spellCheck={false} />
                  </Field>
                </div>
                <div>
                  <div className="label">{t('familyMembers')} ({pkg.persons})</div>
                  <div className="hint" style={{ margin: '2px 0 6px' }}>{t('memberPhoneHint')}</div>
                  <div className="hint" style={{ margin: '0 0 10px' }}>{t('aadhaarHint')}</div>
                  <div className="member-head">
                    <span />
                    <span>{t('memberName')}</span>
                    <span>{t('mobile')}</span>
                    <span>{t('email')}</span>
                    <span>{t('age')}</span>
                  </div>
                  <div className="stack-sm">
                    {persons.map((p, i) => (
                      <div key={i} className="member-block">
                      <div className="member-row">
                        <span className="member-idx">{i + 1}</span>
                        <input
                          className="input"
                          placeholder={i === 0 ? form.name || t('memberName') : t('memberName')}
                          value={p.name}
                          onChange={(e) => setPerson(i, 'name', e.target.value)}
                        />
                        <input
                          className="input num"
                          inputMode="numeric"
                          maxLength={10}
                          placeholder={i === 0 ? form.phone || '10 digits' : '10 digits'}
                          value={i === 0 ? form.phone.replace(/\D/g, '') : p.phone}
                          disabled={i === 0}
                          title={i === 0 ? t('headPhoneNote') : undefined}
                          onChange={(e) => setPerson(i, 'phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                        />
                        <input
                          className="input"
                          type="email"
                          placeholder={i === 0 ? form.email || t('email') : t('email')}
                          value={i === 0 ? form.email : p.email || ''}
                          disabled={i === 0}
                          autoCapitalize="none"
                          spellCheck={false}
                          onChange={(e) => setPerson(i, 'email', e.target.value)}
                        />
                        <input
                          className="input"
                          placeholder={t('age')}
                          inputMode="numeric"
                          value={p.age}
                          onChange={(e) => setPerson(i, 'age', e.target.value.replace(/\D/g, '').slice(0, 3))}
                        />
                      </div>
                      <div className={`member-id ${aadhaarOk(p) ? 'ok' : ''}`}>
                        <span className="member-id-icon">{aadhaarOk(p) ? <Check /> : <IdCard />}</span>
                        <input
                          className="input num"
                          inputMode="numeric"
                          maxLength={14}
                          placeholder={`${t('aadhaar')} · 0000 0000 0000`}
                          aria-label={`${t('aadhaar')} ${i + 1}`}
                          value={fmtAadhaar(p.aadhaar)}
                          onChange={(e) => setPerson(i, 'aadhaar', e.target.value.replace(/\D/g, '').slice(0, 12))}
                        />
                        <span className="member-id-or">{t('or')}</span>
                        {p.aadhaarImg ? (
                          <span className="member-id-photo">
                            <a href={p.aadhaarImg} target="_blank" rel="noreferrer" title={t('aadhaarPhoto')}><img src={p.aadhaarImg} alt={t('aadhaarPhoto')} /></a>
                            <span className="small">{t('photoAdded')}</span>
                            <button type="button" className="btn btn-ghost btn-icon btn-sm" title={t('removePhoto')} aria-label={t('removePhoto')} onClick={() => setPerson(i, 'aadhaarImg', '')}><X /></button>
                          </span>
                        ) : (
                          <label className="btn btn-sm member-id-upload">
                            <Upload />{t('uploadAadhaar')}
                            <input type="file" accept="image/*" hidden onChange={(e) => { pickPhoto(i, e.target.files[0]); e.target.value = ''; }} />
                          </label>
                        )}
                      </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <Field label={t('paymentMode')}>
                  <div className="option-grid">
                    {PAY_MODES.map(([m, Icon]) => (
                      <button key={m} type="button" className={`option ${form.payMode === m ? 'on' : ''}`} onClick={() => setForm((f) => ({ ...f, payMode: m }))}>
                        <Icon />{t(m)}
                      </button>
                    ))}
                  </div>
                </Field>
                {form.payMode !== 'cash' && (
                  <Field label={t('txnRef')}>
                    <input className="input" value={form.txnRef} onChange={set('txnRef')} />
                  </Field>
                )}
                <div className="form-grid">
                  <Field label={t('email')}>
                    <input className="input" value={form.email} disabled />
                  </Field>
                  <Field label={t('password')}>
                    <input className="input mono" value={form.password} onChange={set('password')} autoCapitalize="none" spellCheck={false} />
                  </Field>
                </div>
                <div className="alert alert-info"><Info />{t('loginPinNote')}</div>
              </>
            )}

            {err && <div className="alert alert-danger"><CircleAlert />{err}</div>}
          </div>
        </Card>

        <Card title={t('summary')}>
          {pkg ? (
            <>
              <div className="summary-row"><span className="k">{t('package')}</span><span className="strong">{tx(pkg.name, pkg.nameGu)}</span></div>
              <div className="summary-row"><span className="k">{t('capacity')}</span><span>{pkg.persons} {t('personTent')}</span></div>
              {form.name && <div className="summary-row"><span className="k">{t('headName')}</span><span>{form.name}</span></div>}
              {form.city && <div className="summary-row"><span className="k">{t('city')}</span><span>{form.city}</span></div>}
              {step === 3 && <div className="summary-row"><span className="k">{t('paymentMode')}</span><span>{t(form.payMode)}</span></div>}
              <div className="summary-total"><span className="muted">{t('total')}</span><span className="v">{inr(pkg.price)}</span></div>
            </>
          ) : (
            <p className="muted small">{t('choosePackage')}</p>
          )}
        </Card>
      </div>

      <DocModal
        open={!!done}
        type="booking"
        data={done}
        successText={t('bookingDone')}
        onClose={() => { reset(); nav('/bookings'); }}
      />
    </>
  );
}
