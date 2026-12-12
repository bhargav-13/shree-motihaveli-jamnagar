/*
 * Pages a staff member can be given by the super admin.
 * key = translation key of the page, to = its route.
 */
export const STAFF_PAGES = [
  { key: 'complaints', to: '/complaints' },
  { key: 'mealScanner', to: '/meals/scan' },
  { key: 'newBooking', to: '/booking/new' },
  { key: 'bookings', to: '/bookings' },
  { key: 'placement', to: '/placement' },
  { key: 'mealReport', to: '/meals/report' },
  { key: 'bhet', to: '/bhet' },
];

export const DEFAULT_ACCESS = ['complaints', 'mealScanner'];

export const DEFAULT_AREAS = [
  { id: 'paal', name: 'Paal / Camp', nameGu: 'પાલ / પડાવ' },
  { id: 'prasaad', name: 'Prasaad / Kitchen', nameGu: 'પ્રસાદ / રસોડું' },
  { id: 'general', name: 'General', nameGu: 'સામાન્ય' },
];

/** A staff member's work areas as { id, name, nameGu } (unknown ids are dropped). */
export const staffAreas = (staff, settings) =>
  (staff?.areas || []).map((id) => (settings.areas || []).find((a) => a.id === id)).filter(Boolean);

/** "Paal / Camp, General" in the current language. tx comes from useLang(). */
export const areaText = (staff, settings, tx) =>
  staffAreas(staff, settings).map((a) => tx(a.name, a.nameGu)).join(', ');

/** Brings data saved by an older version up to date (edits and returns settings). */
export const upgradeSettings = (settings, seedSuperAdmin) => {
  if (!settings.superAdmin) settings.superAdmin = seedSuperAdmin;
  if (!settings.areas) settings.areas = structuredClone(DEFAULT_AREAS);
  (settings.staff || []).forEach((s) => {
    if (!s.areas) s.areas = s.area ? [s.area] : [];
    if (!s.access) s.access = [...DEFAULT_ACCESS];
    delete s.area;
  });
  return settings;
};
