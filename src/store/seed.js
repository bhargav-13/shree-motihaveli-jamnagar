import { addDays, dayKey, uid } from '../utils/format';

// Logical ground size; the map scales this to fit the screen.
export const GROUND_W = 960;
export const GROUND_H = 600;
export const TENT_W = 44;
export const TENT_H = 52;
export const MARKER_W = 60;
export const MARKER_H = 46;

export const defaultSettings = {
  trustName: 'Shree Moti Haveli Trust',
  trustNameGu: 'શ્રી મોતી હવેલી ટ્રસ્ટ',
  address: 'Moti Haveli, Darbargadh, Jamnagar, Gujarat 361001',
  phone: '+91 98250 00000',
  admin: { username: 'admin', password: 'admin123' },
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
      pin: phone.slice(-4),
      packageId: pkg.id,
      packageName: pkg.name,
      packageNameGu: pkg.nameGu,
      tentPersons: pkg.persons,
      amount: pkg.price,
      payMode: ['cash', 'upi', 'cheque', 'bank'][i % 4],
      txnRef: i % 4 === 0 ? '' : `REF${8800 + i}`,
      // every member has their own mobile number (used for their login + meal QR)
      persons: persons.map((n, j) => ({
        name: n,
        age: String([56, 52, 24, 21, 78][j] ?? 30),
        phone: j === 0 ? phone : `9726${String(i * 10 + j).padStart(6, '0')}`,
      })),
      createdAt: now - (10 - i) * 86400000,
    };
  });

  const places = [
    ['Nathdwara', 'નાથદ્વારા', 'Lalbagh Ground', 'લાલબાગ મેદાન', rowsLayout],
    ['Kankroli', 'કાંકરોલી', 'Rajsamand Lake Ground', 'રાજસમંદ તળાવ મેદાન', lShape],
    ['Gokul', 'ગોકુલ', 'Yamuna Ghat Ground', 'યમુના ઘાટ મેદાન', plusShape],
    ['Mathura', 'મથુરા', 'Vishram Ghat Ground', 'વિશ્રામ ઘાટ મેદાન', rowsLayout],
    ['Vrindavan', 'વૃંદાવન', 'Parikrama Marg Ground', 'પરિક્રમા માર્ગ મેદાન', lShape],
  ];

  const days = places.map(([place, placeGu, ground, groundGu, layout], i) => {
    const tents = layout(settings.tentsPerDay);
    // today's camp (index 1) keeps 4 families without a tent, to show drag-to-assign
    bookings.forEach((b, bi) => { if (!(i === 1 && bi >= 6)) tents[(bi * 3 + i) % tents.length].bookingId = b.id; });
    return {
      id: uid('d'),
      date: addDays(today, i - 1),
      place, placeGu, ground, groundGu,
      tents,
      markers: [
        { id: uid('m'), type: 'gate', x: 450, y: 552 },
        { id: uid('m'), type: 'kitchen', x: 880, y: 16 },
        { id: uid('m'), type: 'toilet', x: 880, y: 540 },
        { id: uid('m'), type: 'stage', x: 450, y: 8 },
      ],
      locked: false,
    };
  });

  const bhet = [
    { name: 'Rameshbhai Shah', phone: bookings[0].phone, city: 'Jamnagar', amount: 11000, purpose: 'annadan' },
    { name: 'Vipulbhai Patel', phone: '9898012345', city: 'Ahmedabad', amount: 5100, purpose: 'generalBhet' },
    { name: 'Kiritbhai Kotecha', phone: bookings[5].phone, city: 'Jamnagar', amount: 21000, purpose: 'mandirSeva' },
    { name: 'Gitaben Doshi', phone: '9426054321', city: 'Rajkot', amount: 2100, purpose: 'gaushala' },
  ].map((d, i) => ({
    ...d,
    id: uid('bh'),
    receiptNo: `BHT-2026-${String(i + 1).padStart(4, '0')}`,
    payMode: i % 2 ? 'upi' : 'cash',
    txnRef: '',
    createdAt: now - (4 - i) * 3600000 * 7,
  }));

  return { version: 1, settings, bookings, days, bhet, mealScans: [] };
}