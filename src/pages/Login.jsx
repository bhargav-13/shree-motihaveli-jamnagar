import { useState } from 'react';
import { ArrowRight, CircleAlert, Presentation } from 'lucide-react';
import { useDemoAction } from '../demo/bus';
import { startDemo } from '../demo/DemoPanel';
import { useLang } from '../i18n/LangContext';
import { useStore } from '../store/StoreContext';
import { BrandMark } from '../components/Layout';
import { Field, LangSwitch } from '../components/ui';

export default function Login() {
  const { t, tx, lang } = useLang();
  const { loginAdmin, loginMember, loginStaff, db } = useStore();
  const [mode, setMode] = useState('member');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [err, setErr] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const ok = mode === 'admin' ? loginAdmin(a, b) : mode === 'staff' ? loginStaff(a.replace(/\s/g, ''), b) : loginMember(a.replace(/\s/g, ''), b);
    setErr(ok ? '' : t('wrongLogin'));
  };
  useDemoAction('fillLogin', (x) => { setMode(x.mode || 'member'); setA(x.phone); setB(x.pin); setErr(''); });
  const switchMode = (m) => { setMode(m); setA(''); setB(''); setErr(''); };
  const demo = db.bookings[0];

  return (
    <div className="login">
      <aside className="login-aside">
        <div className="hstack">
          <BrandMark />
          <div>
            <div className="strong">{tx(db.settings.trustName, db.settings.trustNameGu)}</div>
            <div className="small" style={{ opacity: 0.75 }}>{t('appSub')}</div>
          </div>
        </div>
        <div>
          <div className={`login-quote ${lang === 'gu' ? 'login-quote-gu' : ''}`}>{t('loginTitle')}</div>
          <p>{t('loginSide')}</p>
        </div>
        <div className="small" style={{ opacity: 0.6 }}>{db.settings.address}</div>
      </aside>

      <main className="login-main">
        <div className="login-main-top"><LangSwitch /></div>
        <div className="login-form-wrap">
          <form className="login-form" onSubmit={submit}>
            <div>
              <h1>{t('login')}</h1>
              <p className="muted mt" style={{ marginTop: 6 }}>{mode === 'member' ? t('loginHint') : mode === 'staff' ? t('staffHelp') : t('adminLogin')}</p>
            </div>

            <div className="segmented lg" style={{ display: 'flex' }}>
              <button type="button" className={`grow ${mode === 'member' ? 'on' : ''}`} onClick={() => switchMode('member')}>{t('memberLogin')}</button>
              <button type="button" className={`grow ${mode === 'staff' ? 'on' : ''}`} onClick={() => switchMode('staff')}>{t('staffLogin')}</button>
              <button type="button" className={`grow ${mode === 'admin' ? 'on' : ''}`} onClick={() => switchMode('admin')}>{t('adminLogin')}</button>
            </div>

            <Field label={mode === 'admin' ? t('username') : t('mobile')}>
              <input
                className="input"
                value={a}
                onChange={(e) => setA(e.target.value)}
                inputMode={mode === 'admin' ? 'text' : 'numeric'}
                autoComplete="username"
                autoFocus
              />
            </Field>
            <Field label={mode === 'admin' ? t('password') : t('pin')}>
              <input
                className="input"
                type="password"
                value={b}
                onChange={(e) => setB(e.target.value)}
                inputMode={mode === 'admin' ? 'text' : 'numeric'}
                autoComplete="current-password"
              />
            </Field>

            {err && <div className="alert alert-danger"><CircleAlert />{err}</div>}

            <button className="btn btn-primary btn-lg btn-block">
              {t('login')} <ArrowRight />
            </button>

            <div className="demo-note">
              <b>{t('demoLogins')}</b>
              <div>{t('adminLogin')}: admin / admin123</div>
              {demo && <div>{t('memberLogin')}: {demo.phone} / {demo.pin}</div>}
              {db.settings.staff?.[0] && <div>{t('staffLogin')}: {db.settings.staff[0].phone} / {db.settings.staff[0].pin}</div>}
              <button type="button" className="btn btn-sm mt" style={{ marginTop: 10 }} onClick={startDemo}>
                <Presentation />{t('startDemo')}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
