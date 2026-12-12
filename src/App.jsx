import { Navigate, Route, Routes } from 'react-router-dom';
import { useStore } from './store/StoreContext';
import { useLang } from './i18n/LangContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/admin/Dashboard';
import NewBooking from './pages/admin/NewBooking';
import Bookings from './pages/admin/Bookings';
import Placement from './pages/admin/Placement';
import MealScanner from './pages/admin/MealScanner';
import MealReport from './pages/admin/MealReport';
import Settings from './pages/admin/Settings';
import UsersPage from './pages/admin/Users';
import Bhet from './pages/Bhet';
import MemberHome from './pages/member/MemberHome';
import MyTent from './pages/member/MyTent';
import MealPass from './pages/member/MealPass';
import DemoPanel from './demo/DemoPanel';
import Complaints from './pages/Complaints';
import { STAFF_PAGES } from './store/access';

// pages a staff member can be given (complaints is a shared route below)
const STAFF_ELEMENTS = {
  mealScanner: <MealScanner />, newBooking: <NewBooking />, bookings: <Bookings />,
  placement: <Placement />, mealReport: <MealReport />, bhet: <Bhet />,
};

function NoAccess() {
  const { t } = useLang();
  return <div className="card card-body center muted">{t('noAccess')}</div>;
}

export default function App() {
  const { session, isAdmin, isSuper, isStaff, staffMe, me } = useStore();
  const staffPages = isStaff ? STAFF_PAGES.filter((p) => (staffMe.access || []).includes(p.key)) : [];

  const loggedOut = !session || (session.role === 'member' && !me) || (session.role === 'staff' && !isStaff);

  // DemoPanel keeps the same place in the tree so it survives login / logout
  return (
    <>
    {loggedOut ? <Login /> : (
    <Routes>
      <Route element={<Layout />}>
        {isSuper ? (
          <>
            {/* super admin: the same pages, view only, plus the users page */}
            <Route index element={<Dashboard />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="placement" element={<Placement />} />
            <Route path="meals/report" element={<MealReport />} />
            <Route path="settings" element={<Settings />} />
            <Route path="bhet" element={<Bhet />} />
            <Route path="users" element={<UsersPage />} />
          </>
        ) : isAdmin ? (
          <>
            <Route index element={<Dashboard />} />
            <Route path="booking/new" element={<NewBooking />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="placement" element={<Placement />} />
            <Route path="meals/scan" element={<MealScanner />} />
            <Route path="meals/report" element={<MealReport />} />
            <Route path="settings" element={<Settings />} />
            <Route path="bhet" element={<Bhet />} />
          </>
        ) : isStaff ? (
          <>
            <Route index element={staffPages[0] ? <Navigate to={staffPages[0].to} replace /> : <NoAccess />} />
            {staffPages.filter((p) => STAFF_ELEMENTS[p.key]).map((p) => (
              <Route key={p.key} path={p.to.slice(1)} element={STAFF_ELEMENTS[p.key]} />
            ))}
          </>
        ) : (
          <>
            <Route index element={<MemberHome />} />
            <Route path="my-tent" element={<MyTent />} />
            <Route path="meal-pass" element={<MealPass />} />
          </>
        )}
        {(!isStaff || staffPages.some((p) => p.key === 'complaints')) && <Route path="complaints" element={<Complaints key={session?.role} />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
    )}
    <DemoPanel />
    </>
  );
}
