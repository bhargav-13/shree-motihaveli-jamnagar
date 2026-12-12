import { useState } from 'react';
import { ArrowRight, CircleAlert, Eye, EyeOff, Lock, Mail, Presentation } from 'lucide-react';
import { useDemoAction } from '../demo/bus';
import { startDemo } from '../demo/DemoPanel';
import { useLang } from '../i18n/LangContext';
import { useStore } from '../store/StoreContext';
import { BrandMark } from '../components/Layout';
import { Field, LangSwitch } from '../components/ui';

export default function Login() {
  const { t, lang } = useLang();
  const { login, db } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');

  const submit = (e) => {
    e.preventDefault();
    setErr(login(email, password) ? '' : t('wrongLogin'));
  };
  const fill = (x) => { setEmail(x.email); setPassword(x.password); setErr(''); };
  useDemoAction('fillLogin', fill);

  // test accounts, read from the current data so they always work
  const head = db.bookings[0];
  const staff = db.settings.staff?.[0];
  const tests = [
    db.settings.superAdmin && { label: t('superAdmin'), email: db.settings.superAdmin.email, password: db.settings.superAdmin.password },
    { label: t('adminLogin'), email: db.settings.admin.email, password: db.settings.admin.password },
    head?.persons[0]?.email && { label: t('memberLogin'), email: head.persons[0].email, password: head.password },
    staff?.email && { label: t('staffLogin'), email: staff.email, password: staff.password },
  ].filter(Boolean);

  return (
    <div className="login">
      <aside className="login-aside">
        <div className="hstack login-brand">
          <BrandMark />
          <div>
            <div className="strong">{t('appName')}</div>
          </div>
        </div>
        <div className="login-pitch">
          <div className={`login-quote ${lang === 'gu' ? 'login-quote-gu' : ''}`}>{t('loginTitle')}</div>
          <p>{t('loginSide')}</p>
        </div>
        <div className="small login-addr">{db.settings.address}</div>
      </aside>

      <main className="login-main">
        <div className="login-main-top"><LangSwitch /></div>
        <div className="login-form-wrap">
          <form className="login-form" onSubmit={submit}>
            <div>
              <h1>{t('login')}</h1>
              <p className="muted" style={{ marginTop: 6 }}>{t('loginHint')}</p>
            </div>

            <Field label={t('email')}>
              <div className="input-icon">
                <Mail />
                <input
                  className="input input-xl"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  autoFocus
                  required
                />
              </div>
            </Field>
            <Field label={t('password')}>
              <div className="input-icon input-action">
                <Lock />
                <input
                  className="input input-xl"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-action-btn"
                  onClick={() => setShow((v) => !v)}
                  aria-label={t(show ? 'hidePassword' : 'showPassword')}
                  title={t(show ? 'hidePassword' : 'showPassword')}
                >
                  {show ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </Field>

            {err && <div className="alert alert-danger" role="alert"><CircleAlert />{err}</div>}

            <button className="btn btn-primary btn-xl btn-block">
              {t('login')} <ArrowRight />
            </button>

            <div className="demo-note">
              <div className="demo-note-title">{t('demoLogins')}</div>
              <div className="test-logins">
                {tests.map((x) => (
                  <button key={x.email} type="button" className="test-login" onClick={() => fill(x)}>
                    <span className="test-login-role">{x.label}</span>
                    <span className="test-login-cred mono">{x.email}</span>
                    <span className="test-login-cred mono">{x.password}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="btn btn-sm btn-block" onClick={startDemo}>
                <Presentation />{t('startDemo')}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
