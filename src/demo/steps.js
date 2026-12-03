/*
 * Guided demo: every flow of the app, in order, with what to SAY and what to DO.
 * This one file feeds both the in-app demo panel and DEMO_SCRIPT.md
 * (npm run demo:script), so the script and the app never drift apart.
 *
 * role:  'none' = logged out, 'admin' = trust, 'member' = demo family member
 * route: page to open when the step starts
 */

export const DEMO_FAMILY = {
  packageId: 'p2',
  name: 'Bharatbhai Pandya',
  city: 'Jamnagar',
  phone: '9000012345',
  pin: '2345',
  payMode: 'upi',
  txnRef: 'UPI-406112',
  persons: [
    { name: 'Bharatbhai Pandya', age: '48', phone: '9000012345' },
    { name: 'Jyotiben Pandya', age: '45', phone: '9000012346' },
    { name: 'Aarav Pandya', age: '10', phone: '' },
  ],
};
// the member who logs in during the demo (Jyotiben, person 2)
export const DEMO_MEMBER = { phone: '9000012346', pin: '2345', personNo: 2 };
// fallback if the presenter skipped the booking step
export const FALLBACK_MEMBER = { bookingId: 'B1001', phone: '9726000001', pin: '1111', personNo: 2 };

export const DEMO_BHET = {
  amount: '5100', purpose: 'annadan', name: 'Jyotiben Pandya', phone: '9000012346',
  city: 'Jamnagar', pan: 'ABCPP1234K', payMode: 'upi', txnRef: 'UPI-406188',
};

// scans shown on the scanner step: [time, label en, label gu, person no]
export const DEMO_SCANS = [
  ['09:15', 'Breakfast at 9:15 – allowed', 'નાસ્તો 9:15 – મંજૂર', 2],
  ['09:20', 'Same QR again at 9:20 – already taken', 'એ જ QR ફરી 9:20 – લઈ લીધું', 2],
  ['11:35', 'Lunch at 11:35 – must wait 2.5 hours', 'બપોરે 11:35 – 2.5 કલાક રાહ', 2],
  ['12:30', 'Lunch at 12:30 – allowed', 'બપોરે 12:30 – મંજૂર', 2],
  ['16:00', 'At 4:00 PM – no meal time', 'સાંજે 4:00 – ભોજન સમય નથી', 2],
  ['19:00', 'Bharatbhai dinner at 7:00 PM – allowed', 'ભરતભાઈ રાત્રે 7:00 – મંજૂર', 1],
];

export const DEMO_STEPS = [
  {
    id: 'intro',
    role: 'none',
    route: '/',
    title: { en: 'What this app does', gu: 'આ એપ શું કરે છે' },
    say: {
      en: 'Shree Moti Haveli Yatra Seva runs the whole yatra from one place: tent booking with an instant invoice, tent layout for every camp, a meal QR for every family member, and bhet receipts. Everything works in Gujarati and English.',
      gu: 'શ્રી મોતી હવેલી યાત્રા સેવા આખી યાત્રા એક જ જગ્યાએથી ચલાવે છે: તરત ઇન્વૉઇસ સાથે તંબુ બુકિંગ, દરેક પડાવ માટે તંબુ ગોઠવણી, પરિવારના દરેક સભ્ય માટે ભોજન QR અને ભેટની પાવતી. બધું ગુજરાતી અને અંગ્રેજીમાં ચાલે છે.',
    },
    do: {
      en: ['This is the login screen. Yatris and trust staff use the same app.', 'Click Next to log in as the trust.'],
      gu: ['આ લૉગિન સ્ક્રીન છે. યાત્રીઓ અને ટ્રસ્ટ બંને એક જ એપ વાપરે છે.', 'ટ્રસ્ટ તરીકે લૉગિન કરવા Next દબાવો.'],
    },
  },
  {
    id: 'dashboard',
    role: 'admin',
    route: '/',
    title: { en: 'Trust dashboard', gu: 'ટ્રસ્ટ ડેશબોર્ડ' },
    say: {
      en: 'After login the trust sees today at a glance: tent bookings, tent collection, bhet collection and meals served, with today\'s camp and package-wise bookings.',
      gu: 'લૉગિન પછી ટ્રસ્ટને આજની સ્થિતિ એક નજરમાં દેખાય છે: તંબુ બુકિંગ, તંબુ આવક, ભેટ આવક અને પીરસાયેલ ભોજન, સાથે આજનો પડાવ અને પેકેજ મુજબ બુકિંગ.',
    },
    do: {
      en: ['Point at the four numbers on top.', 'Point at today\'s camp and its occupancy on the right.'],
      gu: ['ઉપરના ચાર આંકડા બતાવો.', 'જમણી બાજુ આજનો પડાવ અને ભરાયેલ તંબુ બતાવો.'],
    },
  },
  {
    id: 'booking',
    role: 'admin',
    route: '/booking/new',
    title: { en: 'Book a tent, give the invoice', gu: 'તંબુ બુક કરો, ઇન્વૉઇસ આપો' },
    say: {
      en: 'A family comes to the counter. We pick a package: ₹1,50,000 gives a 2-person tent, ₹90,000 a 3-person tent, and so on. We enter every member with their own mobile number, take the payment, and the invoice is ready on the spot.',
      gu: 'એક પરિવાર કાઉન્ટર પર આવે છે. આપણે પેકેજ પસંદ કરીએ: ₹1,50,000માં 2 વ્યક્તિનો તંબુ, ₹90,000માં 3 વ્યક્તિનો તંબુ વગેરે. દરેક સભ્યનું નામ અને પોતાનો મોબાઇલ નંબર લખીએ, ચુકવણી લઈએ અને તરત ઇન્વૉઇસ તૈયાર.',
    },
    do: {
      en: [
        'Press "Fill demo family" below (or type it yourself).',
        'Show the 3 members: each adult has their own mobile; a child under 12 needs none.',
        'Click Next, choose UPI, then "Receive payment & make invoice".',
        'Show the invoice, then Download PDF or Print.',
      ],
      gu: [
        'નીચે "ડેમો પરિવાર ભરો" દબાવો (અથવા જાતે લખો).',
        '3 સભ્યો બતાવો: દરેક મોટા સભ્યનો પોતાનો મોબાઇલ; 12 વર્ષથી નાના બાળક માટે જરૂરી નથી.',
        'Next દબાવો, UPI પસંદ કરો, પછી "ચુકવણી લો અને ઇન્વૉઇસ બનાવો".',
        'ઇન્વૉઇસ બતાવો, પછી PDF ડાઉનલોડ અથવા પ્રિન્ટ.',
      ],
    },
    actions: [{ id: 'fillBooking', label: { en: 'Fill demo family', gu: 'ડેમો પરિવાર ભરો' } }],
  },
  {
    id: 'bookings',
    role: 'admin',
    route: '/bookings',
    title: { en: 'All yatris in one list', gu: 'બધા યાત્રીઓ એક યાદીમાં' },
    say: {
      en: 'Every booking is here, with search and a package filter. Opening a family shows each member with their mobile number, the family PIN, and their tent number for every day.',
      gu: 'બધા બુકિંગ અહીં છે, શોધ અને પેકેજ ફિલ્ટર સાથે. પરિવાર ખોલતાં દરેક સભ્ય તેના મોબાઇલ નંબર સાથે, પરિવારનો પિન અને દરેક દિવસનો તંબુ નંબર દેખાય છે.',
    },
    do: {
      en: ['Type "Pandya" in search.', 'Click the row to open the family panel; show the invoice button.'],
      gu: ['શોધમાં "Pandya" લખો.', 'પરિવારની વિગત ખોલવા લાઇન પર ક્લિક કરો; ઇન્વૉઇસ બટન બતાવો.'],
    },
    actions: [{ id: 'openFamily', label: { en: 'Open demo family', gu: 'ડેમો પરિવાર ખોલો' } }],
  },
  {
    id: 'placement',
    role: 'admin',
    route: '/placement',
    title: { en: 'Tent placement for each day', gu: 'દરેક દિવસની તંબુ ગોઠવણી' },
    say: {
      en: 'Every yatra day has its own ground. The admin arranges the 60 tents in any shape just by dragging – rows, L shape, plus shape – nothing is fixed. Families still without a tent are on the left: drag a family onto a tent to give it to them.',
      gu: 'દરેક યાત્રા દિવસનું પોતાનું મેદાન છે. એડમિન 60 તંબુને ફક્ત ખેંચીને કોઈ પણ આકારમાં ગોઠવે છે – લાઇન, L આકાર, + આકાર – કંઈ નક્કી નથી. જેમને તંબુ નથી મળ્યો તે પરિવારો ડાબી બાજુ છે: પરિવારને તંબુ પર ખેંચીને મૂકો એટલે તંબુ તેમનો.',
    },
    do: {
      en: [
        'Switch Day 1 to Day 5 to show different shapes.',
        'Drag "Bharatbhai Pandya" from the left list onto a free (dashed) tent.',
        'Draw a box on empty ground to select many tents, then drag them together.',
        'Click a tent to see its family on the right. Lock the day when done.',
      ],
      gu: [
        'દિવસ 1 થી 5 બદલીને જુદા આકાર બતાવો.',
        'ડાબી યાદીમાંથી "Bharatbhai Pandya"ને ખાલી (તૂટક લાઇન) તંબુ પર ખેંચો.',
        'ઘણા તંબુ પસંદ કરવા ખાલી જગ્યા પર ચોરસ ખેંચો, પછી સાથે ખસેડો.',
        'તંબુ પર ક્લિક કરી જમણી બાજુ પરિવાર બતાવો. પૂરું થાય ત્યારે લૉક કરો.',
      ],
    },
    actions: [{ id: 'placeFamily', label: { en: 'Give a tent for me', gu: 'મારા બદલે તંબુ આપો' } }],
  },
  {
    id: 'memberLogin',
    role: 'none',
    route: '/',
    title: { en: 'Each family member logs in', gu: 'પરિવારનો દરેક સભ્ય લૉગિન કરે' },
    say: {
      en: 'Now the yatri side. Every family member logs in on their own phone, with their own mobile number and the family PIN. Here Jyotiben logs in.',
      gu: 'હવે યાત્રીની બાજુ. પરિવારનો દરેક સભ્ય પોતાના ફોનમાં પોતાના મોબાઇલ નંબર અને પરિવારના પિન વડે લૉગિન કરે છે. અહીં જ્યોતિબેન લૉગિન કરે છે.',
    },
    do: {
      en: ['Press "Fill Jyotiben\'s login".', 'Click Login.'],
      gu: ['"જ્યોતિબેનનું લૉગિન ભરો" દબાવો.', 'લૉગિન દબાવો.'],
    },
    actions: [{ id: 'fillLogin', label: { en: 'Fill Jyotiben\'s login', gu: 'જ્યોતિબેનનું લૉગિન ભરો' } }],
  },
  {
    id: 'memberHome',
    role: 'member',
    route: '/',
    title: { en: 'Yatri home', gu: 'યાત્રી હોમ' },
    say: {
      en: 'The yatri sees today\'s camp and their tent number, their meal pass, the family invoice, and can give bhet. Below is the tent number for every day of the yatra.',
      gu: 'યાત્રીને આજનો પડાવ અને તંબુ નંબર, ભોજન પાસ, પરિવારનું ઇન્વૉઇસ દેખાય છે અને ભેટ આપી શકે છે. નીચે યાત્રાના દરેક દિવસનો તંબુ નંબર છે.',
    },
    do: {
      en: ['Point at the name: it is Jyotiben, not the head of family.', 'Point at the tent number for each day.'],
      gu: ['નામ બતાવો: આ જ્યોતિબેન છે, મુખ્ય વ્યક્તિ નહીં.', 'દરેક દિવસનો તંબુ નંબર બતાવો.'],
    },
  },
  {
    id: 'myTent',
    role: 'member',
    route: '/my-tent',
    title: { en: 'My tent on the ground map', gu: 'મેદાનના નકશામાં મારો તંબુ' },
    say: {
      en: 'The same ground map, read-only. Their own tent is highlighted, and on a phone the map zooms straight to it.',
      gu: 'એ જ મેદાનનો નકશો, ફક્ત જોવા માટે. પોતાનો તંબુ અલગ રંગમાં દેખાય છે અને ફોનમાં નકશો સીધો તેના પર ઝૂમ થાય છે.',
    },
    do: {
      en: ['Switch days to show the tent each day.', 'Tap the highlighted tent to see "This is my tent".'],
      gu: ['દિવસ બદલીને દરેક દિવસનો તંબુ બતાવો.', 'હાઇલાઇટ તંબુ પર ટેપ કરી "આ મારો તંબુ છે" બતાવો.'],
    },
  },
  {
    id: 'mealPass',
    role: 'member',
    route: '/meal-pass',
    title: { en: 'Meal QR for every member', gu: 'દરેક સભ્ય માટે ભોજન QR' },
    say: {
      en: 'Every member has their own QR, valid for today only. It works only in breakfast, lunch and dinner time, each open for 2.5 hours, at most 3 times a day.',
      gu: 'દરેક સભ્યનો પોતાનો QR છે, ફક્ત આજ માટે માન્ય. તે ફક્ત નાસ્તો, બપોર અને રાત્રિ ભોજનના સમયે ચાલે છે, દરેક 2.5 કલાક, દિવસમાં વધુમાં વધુ 3 વખત.',
    },
    do: {
      en: ['Show Jyotiben\'s QR and the code under it.', 'Switch to Bharatbhai: a different QR.'],
      gu: ['જ્યોતિબેનનો QR અને નીચેનો કોડ બતાવો.', 'ભરતભાઈ પસંદ કરો: અલગ QR.'],
    },
  },
  {
    id: 'scanner',
    role: 'admin',
    route: '/meals/scan',
    title: { en: 'Scanning at the dining hall', gu: 'ભોજનશાળામાં સ્કેન' },
    say: {
      en: 'The volunteer scans the QR with the phone camera, or types the code. Green means allowed; red means not allowed, with the reason. For the demo, each button scans Jyotiben\'s QR at a set time so every rule can be seen.',
      gu: 'સ્વયંસેવક ફોનના કેમેરાથી QR સ્કેન કરે છે અથવા કોડ લખે છે. લીલું એટલે મંજૂર, લાલ એટલે નામંજૂર અને કારણ. ડેમો માટે દરેક બટન જ્યોતિબેનનો QR નક્કી સમયે સ્કેન કરે છે, જેથી દરેક નિયમ દેખાય.',
    },
    do: {
      en: ['Press the scan buttons below one by one and read out the result.', 'Optional: click "Start camera" and scan the QR from a phone.'],
      gu: ['નીચેના સ્કેન બટન એક પછી એક દબાવો અને પરિણામ વાંચો.', 'વૈકલ્પિક: "કેમેરા ચાલુ કરો" દબાવી ફોનમાંથી QR સ્કેન કરો.'],
    },
    actions: DEMO_SCANS.map(([time, en, gu, personNo]) => ({ id: 'scan', time, personNo, label: { en, gu } })),
  },
  {
    id: 'mealReport',
    role: 'admin',
    route: '/meals/report',
    title: { en: 'Meal report', gu: 'ભોજન રિપોર્ટ' },
    say: {
      en: 'The kitchen and the trust see how many people ate each meal, and exactly who, for any date.',
      gu: 'રસોડું અને ટ્રસ્ટ કોઈ પણ તારીખે દરેક ભોજનમાં કેટલા લોકો જમ્યા અને કોણ જમ્યું તે જોઈ શકે છે.',
    },
    do: {
      en: ['Point at the three meal counts.', 'Search "Pandya" to show Jyotiben\'s meals with times.'],
      gu: ['ત્રણ ભોજનના આંકડા બતાવો.', '"Pandya" શોધી જ્યોતિબેનનું ભોજન સમય સાથે બતાવો.'],
    },
  },
  {
    id: 'bhet',
    role: 'admin',
    route: '/bhet',
    title: { en: 'Bhet (donation) with receipt', gu: 'પાવતી સાથે ભેટ (દાન)' },
    say: {
      en: 'Anyone can give bhet: at the counter, or from their own phone after login. Each gets a receipt with its own number; with a PAN the receipt also carries the 80G line.',
      gu: 'કોઈ પણ ભેટ આપી શકે: કાઉન્ટર પર અથવા લૉગિન પછી પોતાના ફોનમાંથી. દરેકને પોતાના નંબર સાથે પાવતી મળે; PAN આપે તો પાવતીમાં 80G ની લાઇન પણ આવે.',
    },
    do: {
      en: ['Press "Fill demo bhet", then click Give Bhet.', 'Show the receipt, then Download PDF.'],
      gu: ['"ડેમો ભેટ ભરો" દબાવો, પછી ભેટ આપો દબાવો.', 'પાવતી બતાવો, પછી PDF ડાઉનલોડ.'],
    },
    actions: [{ id: 'fillBhet', label: { en: 'Fill demo bhet', gu: 'ડેમો ભેટ ભરો' } }],
  },
  {
    id: 'language',
    role: 'admin',
    route: '/',
    title: { en: 'Gujarati and English', gu: 'ગુજરાતી અને અંગ્રેજી' },
    say: {
      en: 'Every screen switches between Gujarati and English with one tap, at the top right. Invoices and receipts are always printed in both languages.',
      gu: 'ઉપર જમણી બાજુ એક ટેપથી દરેક સ્ક્રીન ગુજરાતી અને અંગ્રેજી વચ્ચે બદલાય છે. ઇન્વૉઇસ અને પાવતી હંમેશા બંને ભાષામાં છપાય છે.',
    },
    do: {
      en: ['Switch to Gujarati, then back.'],
      gu: ['ગુજરાતી કરો, પછી પાછું અંગ્રેજી.'],
    },
    actions: [
      { id: 'lang', lang: 'gu', label: { en: 'Show in Gujarati', gu: 'ગુજરાતીમાં બતાવો' } },
      { id: 'lang', lang: 'en', label: { en: 'Show in English', gu: 'અંગ્રેજીમાં બતાવો' } },
    ],
  },
  {
    id: 'settings',
    role: 'admin',
    route: '/settings',
    title: { en: 'Settings', gu: 'સેટિંગ્સ' },
    say: {
      en: 'The trust controls package prices and tent sizes, meal timings, the trust name and address on invoices, and the admin password. That completes the demo.',
      gu: 'ટ્રસ્ટ પેકેજની કિંમત અને તંબુનું કદ, ભોજનનો સમય, ઇન્વૉઇસ પરનું ટ્રસ્ટનું નામ-સરનામું અને એડમિન પાસવર્ડ બદલી શકે છે. ડેમો પૂરો.',
    },
    do: {
      en: ['Point at packages and meal timings.', 'Before the next demo, press "Reset demo data" below.'],
      gu: ['પેકેજ અને ભોજનનો સમય બતાવો.', 'આગલા ડેમો પહેલાં નીચે "ડેમો ડેટા ફરી લાવો" દબાવો.'],
    },
    actions: [{ id: 'reset', label: { en: 'Reset demo data', gu: 'ડેમો ડેટા ફરી લાવો' } }],
  },
];
