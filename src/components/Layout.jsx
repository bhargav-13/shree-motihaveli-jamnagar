import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Tent, TentTree, BookUser, MapPinned, ScanQrCode, ChartColumn, HandHeart, Settings, LogOut, Menu, House, QrCode, Presentation,
  MessageSquareWarning, UserCog, Eye,
} from 'lucide-react';
import { startDemo } from '../demo/DemoPanel';
import { useLang } from '../i18n/LangContext';
import { useStore } from '../store/StoreContext';
import { LangSwitch } from './ui';
import { STAFF_PAGES, areaText } from '../store/access';

const adminNav = [
  { section: 'overview' },
  { to: '/', icon: LayoutDashboard, key: 'dashboard' },
  { section: 'tents' },
  { to: '/booking/new', icon: TentTree, key: 'newBooking' },
  { to: '/bookings', icon: BookUser, key: 'bookings' },
  { to: '/placement', icon: MapPinned, key: 'placement' },
  { section: 'meals' },
  { to: '/meals/scan', icon: ScanQrCode, key: 'mealScanner' },
  { to: '/meals/report', icon: ChartColumn, key: 'mealReport' },
  { section: 'collection' },
  { to: '/bhet', icon: HandHeart, key: 'bhet' },
  { section: 'support' },
  { to: '/complaints', icon: MessageSquareWarning, key: 'complaints' },
  { to: '/settings', icon: Settings, key: 'settings' },
];

// super admin: everything view-only (no booking entry, no scanner) + users
const superNav = [
  ...adminNav.filter((n) => !['/booking/new', '/meals/scan'].includes(n.to)),
  { section: 'users' },
  { to: '/users', icon: UserCog, key: 'users' },
];

const memberNav = [
  { to: '/', icon: House, key: 'home' },
  { to: '/my-tent', icon: Tent, key: 'myTent' },
  { to: '/meal-pass', icon: QrCode, key: 'mealPass' },
  { to: '/complaints', icon: MessageSquareWarning, key: 'complaints' },
];

// staff: only the pages the super admin gave them
const staffNavFor = (access = []) => STAFF_PAGES.filter((p) => access.includes(p.key)).map((p) => adminNav.find((n) => n.to === p.to));

export function BrandMark({ className = '' }) {
  return <div className={`brand-mark ${className}`}>શ્રી</div>;
}

export default function Layout() {
  const { t, tx } = useLang();
  const { isAdmin: isYatraNayak, isSuper, isStaff, staffMe, me, mePersonNo, logout, db } = useStore();
  const staffNav = isStaff ? staffNavFor(staffMe.access) : [];
  // office (sidebar) layout: Yatra Nayak, super admin, and staff with many pages
  const isAdmin = isYatraNayak || isSuper || staffNav.length > 4;
  const myName = me ? me.persons[mePersonNo - 1]?.name || me.name : '';
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const nav = isSuper ? superNav : isYatraNayak ? adminNav : isStaff ? staffNav : memberNav;
  const fullWidth = loc.pathname === '/placement';
  const current = nav.find((n) => n.to && (n.to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(n.to)));

  useEffect(() => setOpen(false), [loc.pathname]);

  const initials = (isSuper ? 'Super Admin' : isYatraNayak ? 'Yatra Nayak' : isStaff ? staffMe.name : myName || '?').split(' ').map((w) => w[0]).slice(0, 2).join('');

  return (
    <div className={`shell ${isAdmin ? 'is-admin' : isStaff ? 'is-member is-staff' : 'is-member'} ${fullWidth ? 'collapsed' : ''}`}>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <BrandMark />
          <div>
            <div className="brand-name">{t('appName')}</div>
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
            <div className="user-name">{isSuper ? t('superAdmin') : isYatraNayak ? t('adminLogin') : isStaff ? staffMe.name : myName}</div>
            <div className="user-sub">{isSuper || isYatraNayak ? tx(db.settings.trustName, db.settings.trustNameGu) : isStaff ? [t('staff'), areaText(staffMe, db.settings, tx)].filter(Boolean).join(' · ') : `${me?.id} · ${me?.persons[mePersonNo - 1]?.phone || me?.phone}`}</div>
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
          <div className="topbar-title">{current && <span className="topbar-ico"><current.icon /></span>}<span>{current ? t(current.key) : t('appName')}</span></div>
          <div className="topbar-right">
            {isSuper && <span className="badge badge-warning view-only-badge" title={t('viewOnlyHelp')}><Eye />{t('viewOnly')}</span>}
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
