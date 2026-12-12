import { useEffect } from 'react';
import { X, Inbox } from 'lucide-react';
import { useLang } from '../i18n/LangContext';

function useEsc(open, onClose) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
}

/** Centered dialog */
export function Dialog({ open, onClose, title, description, children, footer, wide }) {
  useEsc(open, onClose);
  if (!open) return null;
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className={`dialog ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true">
        <div className="ov-head">
          <div>
            <div className="ov-title">{title}</div>
            {description && <div className="ov-desc">{description}</div>}
          </div>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Close"><X /></button>
        </div>
        <div className="ov-body">{children}</div>
        {footer && <div className="ov-foot">{footer}</div>}
      </div>
    </>
  );
}

/** Side sheet that slides in from the right (record details) */
export function Sheet({ open, onClose, title, description, children, footer }) {
  useEsc(open, onClose);
  if (!open) return null;
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <aside className="sheet" role="dialog" aria-modal="true">
        <div className="ov-head">
          <div>
            <div className="ov-title">{title}</div>
            {description && <div className="ov-desc">{description}</div>}
          </div>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Close"><X /></button>
        </div>
        <div className="ov-body">{children}</div>
        {footer && <div className="ov-foot">{footer}</div>}
      </aside>
    </>
  );
}

export function PageHead({ title, sub, children }) {
  return (
    <div className="page-head">
      <div>
        <h1 className="page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}

export function Empty({ icon: Icon = Inbox, children }) {
  return (
    <div className="empty">
      <Icon />
      <div>{children}</div>
    </div>
  );
}

export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="segmented" role="group" aria-label="Language">
      <button className={lang === 'gu' ? 'on' : ''} onClick={() => setLang('gu')}>ગુજરાતી</button>
      <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
    </div>
  );
}

export function Field({ label, optional, hint, children, className = '' }) {
  const { t } = useLang();
  return (
    <label className={`field ${className}`}>
      {label && (
        <span className="label">
          {label} {optional && <span className="opt">({t('optional')})</span>}
        </span>
      )}
      {children}
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

export function Card({ title, icon: Icon, desc, action, children, footer, className = '', bodyClass = 'card-body' }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <div className="card-head">
          <div>
            {title && <div className="card-title">{Icon && <Icon />}{title}</div>}
            {desc && <div className="card-desc">{desc}</div>}
          </div>
          {action}
        </div>
      )}
      <div className={bodyClass}>{children}</div>
      {footer && <div className="card-foot">{footer}</div>}
    </section>
  );
}
