import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Tent, Users, Map, ScanLine, ClipboardList, HandHeart, Settings, LogOut, Menu, House, QrCode, Presentation,
  MessageSquareWarning,
} from 'lucide-react';
import { startDemo } from '../demo/DemoPanel';
import { useLang } from '../i18n/LangContext';
import { useStore } from '../store/StoreContext';
import { LangSwitch } from './ui';

const adminNav = [
  { section: 'overview' },
  { to: '/', icon: LayoutDashboard, key: 'dashboard' },
  { section: 'tents' },
  { to: '/booking/new', icon: Tent, key: 'newBooking' },
  { to: '/bookings', icon: Users, key: 'bookings' },
  { to: '/placement', icon: Map, key: 'placement' },
  { section: 'meals' },
  { to: '/meals/scan', icon: ScanLine, key: 'mealScanner' },
  { to: '/meals/report', icon: ClipboardList, key: 'mealReport' },
  { section: 'collection' },
  { to: '/bhet', icon: HandHeart, key: 'bhet' },
  { section: 'support' },
  { to: '/complaints', icon: MessageSquareWarning, key: 'complaints' },
  { to: '/settings', icon: Settings, key: 'settings' },
];

const memberNav = [
  { to: '/', icon: House, key: 'home' },
  { to: '/my-tent', icon: Tent, key: 'myTent' },
  { to: '/meal-pass', icon: QrCode, key: 'mealPass' },
  { to: '/complaints', icon: MessageSquareWarning, key: 'complaints' },
];

const staffNav = [
  { to: '/complaints', icon: MessageSquareWarning, key: 'complaints' },
  { to: '/meals/scan', icon: ScanLine, key: 'mealScanner' },
];

export function BrandMark({ className = '' }) {
  return <div className={`brand-mark ${className}`}>શ્રી</div>;
}

export default function Layout() {
  const { t, tx } = useLang();
  const { isAdmin, isStaff, staffMe, me, mePersonNo, logout, db } = useStore();
  const myName = me ? me.persons[mePersonNo - 1]?.name || me.name : '';
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const nav = isAdmin ? adminNav : isStaff ? staffNav : memberNav;
  const fullWidth = loc.pathname === '/placement';
  const current = nav.find((n) => n.to && (n.to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(n.to)));

  useEffect(() => setOpen(false), [loc.pathname]);

  const initials = (isAdmin ? 'Admin' : isStaff ? staffMe.name : myName || '?').split(' ').map((w) => w[0]).slice(0, 2).join('');

  return (
    <div className={`shell ${isAdmin ? 'is-admin' : isStaff ? 'is-member is-staff' : 'is-member'} ${fullWidth ? 'collapsed' : ''}`}>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <BrandMark />
          <div>
            <div className="brand-name">{t('appName')}</div>
            <div className="brand-sub">{t('appSub')}</div>
          </div>
        </div>
        <nav className="nav">
          {nav.map((n, i) =>
            n.section ? (
              <div key={i} className="nav-section">{t(n.section)}</div>
            ) : (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className="nav-item" title={t(n.key)}>
                <n.icon />
                <span>{t(n.key)}</span>
              </NavLink>
            )
          )}
        </nav>
        <div className="sidebar-foot">
          <div className="avatar">{initials}</div>
          <div className="grow">
            <div className="user-name">{isAdmin ? 'Admin' : isStaff ? staffMe.name : myName}</div>
            <div className="user-sub">{isAdmin ? tx(db.settings.trustName, db.settings.trustNameGu) : isStaff ? `${t('staff')} · ${t('area_' + staffMe.area)}` : `${me?.id} · ${me?.persons[mePersonNo - 1]?.phone || me?.phone}`}</div>
          </div>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={logout} title={t('logout')} aria-label={t('logout')}>
            <LogOut />
          </button>
        </div>
      </aside>
      <div className={`scrim ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />

      <div className="main">
        <header className="topbar">
          <button className="btn btn-ghost btn-icon menu-btn" onClick={() => setOpen(true)} aria-label="Menu"><Menu /></button>
          <div className="topbar-title">{current ? t(current.key) : t('appName')}</div>
          <div className="topbar-right">
            <button className="btn btn-ghost btn-sm demo-start" onClick={startDemo} title={t('startDemo')}>
              <Presentation /><span>Demo</span>
            </button>
            <LangSwitch />
            <button className="btn btn-ghost btn-icon topbar-logout" onClick={logout} title={t('logout')} aria-label={t('logout')}>
              <LogOut />
            </button>
          </div>
        </header>
        <main className={`content ${fullWidth ? 'full' : ''}`}>
          <Outlet />
        </main>
      </div>

      {!isAdmin && (
        <nav className="bottom-nav">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className="bn-item">
              <n.icon />
              <span>{t(n.key)}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}

// re-export so older imports keep working
export { PageHead } from './ui';
