import { Navigate, Route, Routes } from 'react-router-dom';
import { useStore } from './store/StoreContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/admin/Dashboard';
import NewBooking from './pages/admin/NewBooking';
import Bookings from './pages/admin/Bookings';
import Placement from './pages/admin/Placement';
import MealScanner from './pages/admin/MealScanner';
import MealReport from './pages/admin/MealReport';
import Settings from './pages/admin/Settings';
import Bhet from './pages/Bhet';
import MemberHome from './pages/member/MemberHome';
import MyTent from './pages/member/MyTent';
import MealPass from './pages/member/MealPass';
import DemoPanel from './demo/DemoPanel';
import Complaints from './pages/Complaints';

export default function App() {
  const { session, isAdmin, isStaff, me } = useStore();

  const loggedOut = !session || (session.role === 'member' && !me) || (session.role === 'staff' && !isStaff);

  // DemoPanel keeps the same place in the tree so it survives login / logout
  return (
    <>
    {loggedOut ? <Login /> : (
    <Routes>
      <Route element={<Layout />}>
        {isAdmin ? (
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
            <Route index element={<Navigate to="/complaints" replace />} />
            <Route path="meals/scan" element={<MealScanner />} />
          </>
        ) : (
          <>
            <Route index element={<MemberHome />} />
            <Route path="my-tent" element={<MyTent />} />
            <Route path="meal-pass" element={<MealPass />} />
          </>
        )}
        <Route path="complaints" element={<Complaints key={session?.role} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
    )}
    <DemoPanel />
    </>
  );
}
