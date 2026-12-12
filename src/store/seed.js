import { addDays, dayKey, uid } from '../utils/format';
import { DEFAULT_AREAS } from './access';

// Logical ground size; the map scales this to fit the screen.
export const GROUND_W = 960;
export const GROUND_H = 600;
export const TENT_W = 44;
export const TENT_H = 52;
export const MARKER_W = 60;
export const MARKER_H = 46;

// heads under which seva bhet is received
export const BHET_PURPOSES = ['yatraNyochavar', 'tapeliNyochavar', 'manorathNyochavar', 'mandanSeva'];

// Mandir with Maharaj Shree's paal beside it: every new day starts with these two
export const defaultMarkers = () => [
  { id: uid('m'), type: 'stage', x: 380, y: 8 },
  { id: uid('m'), type: 'maharaj', x: 500, y: 8 },
];

export const defaultSettings = {
  trustName: 'Shree Moti Haveli Trust',
  trustNameGu: 'શ્રી મોતી હવેલી ટ્રસ્ટ',
  address: 'Moti Haveli, Darbargadh, Jamnagar, Gujarat 361001',
  phone: '+91 98250 00000',
  // super admin only views everything and manages the logins below
  superAdmin: { email: 'superadmin@motihaveli.test', password: 'super123' },
  admin: { email: 'admin@motihaveli.test', password: 'admin123' },
  // staff (employees / sevaks) log in with email + password and handle complaints and prasaad scanning
  // work areas a staff member can be given (more can be added on the Users page)
  areas: structuredClone(DEFAULT_AREAS),
  staff: [
    { id: 'st1', name: 'Rajubhai Parmar', phone: '9879000001', email: 'raju@motihaveli.test', password: 'staff123', areas: ['paal', 'general'], access: ['complaints', 'mealScanner'] },
    { id: 'st2', name: 'Meenaben Joshi', phone: '9879000002', email: 'meena@motihaveli.test', password: 'staff123', areas: ['prasaad'], access: ['complaints', 'mealScanner', 'mealReport'] },
    { id: 'st3', name: 'Kishorbhai Vyas', phone: '9879000003', email: 'kishor@motihaveli.test', password: 'staff123', areas: ['general'], access: ['complaints'] },
  ],
  packages: [
    { id: 'p1', name: 'Premium', nameGu: 'પ્રીમિયમ', price: 150000, persons: 2 },
    { id: 'p2', name: 'Gold', nameGu: 'ગોલ્ડ', price: 90000, persons: 3 },
    { id: 'p3', name: 'Silver', nameGu: 'સિલ્વર', price: 70000, persons: 4 },
    { id: 'p4', name: 'Standard', nameGu: 'સ્ટાન્ડર્ડ', price: 50000, persons: 5 },
  ],
  meals: [
    { id: 'breakfast', start: '07:00' },
    { id: 'lunch', start: '11:30' },
    { id: 'dinner', start: '18:30' },
  ],
  mealDurationMin: 150,
  cooldownMin: 150,
  maxMealsPerDay: 3,
  tentsPerDay: 60,
};

// Tents parked neatly at the top-left; admin then drags them into any shape.
export function parkedTents(count, startNo = 1) {
  const cols = 15;
  return Array.from({ length: count }, (_, i) => ({
    id: uid('t'),
    no: startNo + i,
    x: 20 + (i % cols) * (TENT_W + 10),
    y: 20 + Math.floor(i / cols) * (TENT_H + 10),
    rot: 0,
    bookingId: null,
  }));
}

const tent = (i, x, y) => ({ id: uid('t'), no: i + 1, rot: 0, bookingId: null, x: Math.round(x), y: Math.round(y) });

// demo: 4 straight rows with a walking lane in the middle
const rowsLayout = (count) =>
  Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / 15);
    return tent(i, 60 + (i % 15) * (TENT_W + 12), 110 + row * (TENT_H + 14) + (row >= 2 ? 60 : 0));
  });

// demo: L shape along two edges of the ground
const lShape = (count) =>
  Array.from({ length: count }, (_, i) => {
    if (i < 24) return tent(i, 50 + (i % 3) * (TENT_W + 8), 30 + Math.floor(i / 3) * (TENT_H + 2));
    const k = i - 24;
    return tent(i, 230 + (k % 12) * (TENT_W + 10), 380 + Math.floor(k / 12) * (TENT_H + 8));
  });

// demo: plus shape around a central mandir
const plusShape = (count) =>
  Array.from({ length: count }, (_, i) => {
    const arm = Math.floor(i / 15);
    const k = i % 15;
    const cx = 480, cy = 290;
    const c = k % 5, r = Math.floor(k / 5);
    const step = TENT_W + 6;
    const pos = [
      [cx - 140 - TENT_W - c * step, cy - 85 + r * (TENT_H + 6)], // left
      [cx + 140 + c * step, cy - 85 + r * (TENT_H + 6)], // right
      [cx - 125 + c * step, cy - 70 - TENT_H - r * (TENT_H + 2)], // up
      [cx - 125 + c * step, cy + 70 + r * (TENT_H + 2)], // down
    ][arm];
    return tent(i, pos[0], pos[1]);
  });
const demoPeople = [
  ['Rameshbhai Shah', 'Jamnagar', ['Rameshbhai Shah', 'Kokilaben Shah']],
  ['Hasmukhbhai Parikh', 'Rajkot', ['Hasmukhbhai Parikh', 'Nirmalaben Parikh']],
  ['Dineshbhai Mehta', 'Jamnagar', ['Dineshbhai Mehta', 'Bhavnaben Mehta', 'Krish Mehta']],
  ['Jayeshbhai Thakkar', 'Dwarka', ['Jayeshbhai Thakkar', 'Hetalben Thakkar', 'Riya Thakkar']],
  ['Prakashbhai Vora', 'Porbandar', ['Prakashbhai Vora', 'Minaben Vora', 'Darshan Vora', 'Pooja Vora']],
  ['Kiritbhai Kotecha', 'Jamnagar', ['Kiritbhai Kotecha', 'Ilaben Kotecha', 'Harsh Kotecha', 'Nidhi Kotecha']],
  ['Maheshbhai Raval', 'Morbi', ['Maheshbhai Raval', 'Sarlaben Raval', 'Jay Raval', 'Kavya Raval', 'Kantaben Raval']],
  ['Sureshbhai Joshi', 'Khambhalia', ['Sureshbhai Joshi', 'Rekhaben Joshi', 'Meet Joshi', 'Dhruvi Joshi', 'Babubhai Joshi']],
  ['Nileshbhai Gandhi', 'Jamnagar', ['Nileshbhai Gandhi', 'Pritiben Gandhi']],
  ['Ashokbhai Dave', 'Rajkot', ['Ashokbhai Dave', 'Bhartiben Dave', 'Parth Dave']],
];
// 'Rameshbhai Shah' -> ramesh.shah@example.com
export const demoEmail = (name) => {
  const [first, last] = name.toLowerCase().split(' ');
  return `${first.replace(/(bhai|ben)$/, '')}.${last}@example.com`;
};
const pkgOrder = ['p1', 'p1', 'p2', 'p2', 'p3', 'p3', 'p4', 'p4', 'p1', 'p2'];

export function createSeed() {
  const today = dayKey();
  const settings = structuredClone(defaultSettings);
  const now = Date.now();

  const bookings = demoPeople.map(([name, city, persons], i) => {
    const pkg = settings.packages.find((p) => p.id === pkgOrder[i]);
    const phone = `98250${String(11111 + i * 1111).slice(0, 5)}`;
    return {
      id: `B${1001 + i}`,
      invoiceNo: `INV-2026-${String(i + 1).padStart(4, '0')}`,
      name, city, phone,
      password: 'yatri123',
      packageId: pkg.id,
      packageName: pkg.name,
      packageNameGu: pkg.nameGu,
      tentPersons: pkg.persons,
      amount: pkg.price,
      payMode: ['cash', 'upi', 'cheque', 'bank'][i % 4],
      txnRef: i % 4 === 0 ? '' : `REF${8800 + i}`,
      // every member has their own email (login) and mobile number (contact + meal QR)
      persons: persons.map((n, j) => ({
        name: n,
        age: String([56, 52, 24, 21, 78][j] ?? 30),
        phone: j === 0 ? phone : `9726${String(i * 10 + j).padStart(6, '0')}`,
        email: demoEmail(n),
        aadhaar: `${4821 + i}${String(10007 * (j + 3) + i * 131).padStart(8, '0')}`, // demo numbers only
      })),
      createdAt: now - (10 - i) * 86400000,
    };
  });

  const places = [
    ['Madhuvan', 'મધુવન', 'Madhuvan Ground', 'મધુવન મેદાન', lShape],
    ['Santan Kund', 'સંતાન કુંડ', 'Santan Kund Ground', 'સંતાન કુંડ મેદાન', rowsLayout],
    ['Bhitar', 'ભીતર', 'Bhitar Ground', 'ભીતર મેદાન', plusShape],
    ['Mathura', 'મથુરા', 'Vishram Ghat Ground', 'વિશ્રામ ઘાટ મેદાન', rowsLayout],
    ['Vrindavan', 'વૃંદાવન', 'Parikrama Marg Ground', 'પરિક્રમા માર્ગ મેદાન', lShape],
  ];

  const days = places.map(([place, placeGu, ground, groundGu, layout], i) => {
    const tents = layout(settings.tentsPerDay);
    // today's camp (day 1) keeps 4 families without a tent, to show drag-to-assign
    bookings.forEach((b, bi) => { if (!(i === 0 && bi >= 6)) tents[(bi * 3 + i) % tents.length].bookingId = b.id; });
    return {
      id: uid('d'),
      date: addDays(today, i),
      place, placeGu, ground, groundGu,
      tents,
      markers: [
        { id: uid('m'), type: 'gate', x: 450, y: 552 },
        { id: uid('m'), type: 'kitchen', x: 880, y: 16 },
        { id: uid('m'), type: 'toilet', x: 880, y: 540 },
        ...defaultMarkers(),
      ],
      locked: false,
    };
  });

  const bhet = [
    { name: 'Rameshbhai Shah', phone: bookings[0].phone, city: 'Jamnagar', amount: 11000, purpose: 'yatraNyochavar' },
    { name: 'Vipulbhai Patel', phone: '9898012345', city: 'Ahmedabad', amount: 5100, purpose: 'tapeliNyochavar' },
    { name: 'Kiritbhai Kotecha', phone: bookings[5].phone, city: 'Jamnagar', amount: 21000, purpose: 'manorathNyochavar' },
    { name: 'Gitaben Doshi', phone: '9426054321', city: 'Rajkot', amount: 2100, purpose: 'mandanSeva' },
  ].map((d, i) => ({
    ...d,
    id: uid('bh'),
    receiptNo: `BHT-2026-${String(i + 1).padStart(4, '0')}`,
    payMode: i % 2 ? 'upi' : 'cash',
    txnRef: '',
    createdAt: now - (4 - i) * 3600000 * 7,
  }));

  // sample complaints in different states
  const H = 3600000;
  const ev = (at, by, action, status, note = '') => ({ at, by, action, status, note });
  const complaints = [
    {
      b: bookings[2], p: 1, category: 'water', text: 'No water in the bathroom near our paal since morning.',
      status: 'new', assignedTo: null,
      history: [ev(now - 1 * H, 'member', 'created', 'new')],
    },
    {
      b: bookings[4], p: 2, category: 'prasaad', text: 'Lunch prasaad was cold when we reached at 12:30.',
      status: 'inProgress', assignedTo: 'st2',
      history: [
        ev(now - 5 * H, 'member', 'created', 'new'),
        ev(now - 4.5 * H, 'admin', 'assigned', 'assigned', 'Meenaben, please check with the kitchen.'),
        ev(now - 4 * H, 'st2', 'started', 'inProgress', 'Talked to the kitchen team.'),
      ],
    },
    {
      b: bookings[1], p: 1, category: 'paal', text: 'The paal zip is broken, it does not close at night.',
      status: 'closed', assignedTo: 'st1',
      history: [
        ev(now - 30 * H, 'member', 'created', 'new'),
        ev(now - 29 * H, 'admin', 'assigned', 'assigned'),
        ev(now - 27 * H, 'st1', 'resolved', 'resolved', 'Zip replaced.'),
        ev(now - 26 * H, 'member', 'closed', 'closed', 'Thank you.'),
      ],
    },
  ].map((c, i) => ({
    id: `CMP-${String(i + 1).padStart(4, '0')}`,
    bookingId: c.b.id,
    personNo: c.p,
    name: c.b.persons[c.p - 1].name,
    phone: c.b.persons[c.p - 1].phone,
    category: c.category,
    text: c.text,
    status: c.status,
    assignedTo: c.assignedTo,
    createdAt: c.history[0].at,
    updatedAt: c.history[c.history.length - 1].at,
    history: c.history,
  }));

  return { version: 1, settings, bookings, days, bhet, mealScans: [], complaints };
}