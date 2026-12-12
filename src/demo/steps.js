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
  email: 'bharat.pandya@example.com',
  password: 'yatra2345',
  payMode: 'upi',
  txnRef: 'UPI-406112',
  persons: [
    { name: 'Bharatbhai Pandya', age: '48', phone: '9000012345', email: 'bharat.pandya@example.com', aadhaar: '590000012345' },
    { name: 'Jyotiben Pandya', age: '45', phone: '9000012346', email: 'jyoti.pandya@example.com', aadhaar: '590000012346' },
    { name: 'Aarav Pandya', age: '10', phone: '', email: '', aadhaar: '590000012347' },
  ],
};
// the member who logs in during the demo (Jyotiben, person 2)
export const DEMO_MEMBER = { phone: '9000012346', email: 'jyoti.pandya@example.com', password: 'yatra2345', personNo: 2 };
// fallback if the presenter skipped the booking step
export const FALLBACK_MEMBER = { bookingId: 'B1001', phone: '9726000001', email: 'kokila.shah@example.com', password: 'yatri123', personNo: 2 };

export const DEMO_BHET = {
  amount: '5100', purpose: 'yatraNyochavar', name: 'Jyotiben Pandya', phone: '9000012346',
  city: 'Jamnagar', pan: 'ABCPP1234K', payMode: 'upi', txnRef: 'UPI-406188',
};

// staff member who handles the demo complaint
export const DEMO_STAFF = { id: 'st1', name: 'Rajubhai Parmar', phone: '9879000001', email: 'raju@motihaveli.test', password: 'staff123' };
export const DEMO_COMPLAINT = { category: 'electricity', text: 'No light in our paal since evening. Our paal is near the gate.' };
export const DEMO_NOTES = {
  assign: 'Rajubhai, please check the light near the gate.',
  resolve: 'New bulb fitted, light is working now.',
  reopen: 'Light works now, but the fan in the paal is still not running.',
};

// scans shown on the scanner step: [time, label en, label gu, person no]
export const DEMO_SCANS = [
  ['09:15', 'Savar no Prasad at 9:15 – allowed', 'સવારનો પ્રસાદ 9:15 – મંજૂર', 2],
  ['09:20', 'Same QR again at 9:20 – already taken', 'એ જ QR ફરી 9:20 – લઈ લીધું', 2],
  ['11:35', 'Lunch at 11:35 – must wait 2.5 hours', 'બપોરે 11:35 – 2.5 કલાક રાહ', 2],
  ['12:30', 'Lunch at 12:30 – allowed', 'બપોરે 12:30 – મંજૂર', 2],
  ['16:00', 'At 4:00 PM – no prasaad time', 'સાંજે 4:00 – પ્રસાદ સમય નથી', 2],
  ['19:00', 'Bharatbhai dinner at 7:00 PM – allowed', 'ભરતભાઈ રાત્રે 7:00 – મંજૂર', 1],
];

export const DEMO_STEPS = [
  {
    id: 'intro',
    role: 'none',
    route: '/',
    title: { en: 'What this app does', gu: 'આ એપ શું કરે છે' },
    say: {
      en: 'Shree Moti Haveli Yatra Seva runs the whole yatra from one place: paal booking with an instant invoice, paal layout for every camp, a prasaad QR for every family member, and bhet receipts. Everything works in Gujarati and English.',
      gu: 'શ્રી મોતી હવેલી યાત્રા સેવા આખી યાત્રા એક જ જગ્યાએથી ચલાવે છે: તરત ઇન્વૉઇસ સાથે પાલ બુકિંગ, દરેક પડાવ માટે પાલ ગોઠવણી, પરિવારના દરેક સભ્ય માટે પ્રસાદ QR અને ભેટની પાવતી. બધું ગુજરાતી અને અંગ્રેજીમાં ચાલે છે.',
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
      en: 'After login the trust sees today at a glance: paal bookings, paal collection, bhet collection and prasaad served, with today\'s camp and package-wise bookings.',
      gu: 'લૉગિન પછી ટ્રસ્ટને આજની સ્થિતિ એક નજરમાં દેખાય છે: પાલ બુકિંગ, પાલ આવક, ભેટ આવક અને પીરસાયેલ પ્રસાદ, સાથે આજનો પડાવ અને પેકેજ મુજબ બુકિંગ.',
    },
    do: {
      en: ['Point at the four numbers on top.', 'Point at today\'s camp and its occupancy on the right.'],
      gu: ['ઉપરના ચાર આંકડા બતાવો.', 'જમણી બાજુ આજનો પડાવ અને ભરાયેલ પાલ બતાવો.'],
    },
  },
  {
    id: 'booking',
    role: 'admin',
    route: '/booking/new',
    title: { en: 'Book a paal, give the invoice', gu: 'પાલ બુક કરો, ઇન્વૉઇસ આપો' },
    say: {
      en: 'A family comes to the counter. We pick a package: ₹1,50,000 gives a 2-person paal, ₹90,000 a 3-person paal, and so on. We enter every member with their own mobile number and email, take the payment, and the invoice is ready on the spot.',
      gu: 'એક પરિવાર કાઉન્ટર પર આવે છે. આપણે પેકેજ પસંદ કરીએ: ₹1,50,000માં 2 વ્યક્તિની પાલ, ₹90,000માં 3 વ્યક્તિની પાલ વગેરે. દરેક સભ્યનું નામ, પોતાનો મોબાઇલ નંબર અને ઇમેઇલ લખીએ, ચુકવણી લઈએ અને તરત ઇન્વૉઇસ તૈયાર.',
    },
    do: {
      en: [
        'Press "Fill demo family" below (or type it yourself).',
        'Show the 3 members: each adult has their own mobile; a child under 12 needs none. Everyone has an Aadhaar number or photo.',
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
      en: 'Every booking is here, with search and a package filter. Opening a family shows each member with their mobile number and email, the family password, and their paal number for every day.',
      gu: 'બધા બુકિંગ અહીં છે, શોધ અને પેકેજ ફિલ્ટર સાથે. પરિવાર ખોલતાં દરેક સભ્ય તેના મોબાઇલ નંબર અને ઇમેઇલ સાથે, પરિવારનો પાસવર્ડ અને દરેક દિવસનો પાલ નંબર દેખાય છે.',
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
    title: { en: 'Paal placement for each day', gu: 'દરેક દિવસની પાલ ગોઠવણી' },
    say: {
      en: 'Every yatra day has its own ground. The Yatra Nayak arranges the 60 paal in any shape just by dragging – rows, L shape, plus shape – nothing is fixed. Families still without a paal are on the left: drag a family onto a paal to give it to them.',
      gu: 'દરેક યાત્રા દિવસનું પોતાનું મેદાન છે. યાત્રા નાયક 60 પાલને ફક્ત ખેંચીને કોઈ પણ આકારમાં ગોઠવે છે – લાઇન, L આકાર, + આકાર – કંઈ નક્કી નથી. જેમને પાલ નથી મળી તે પરિવારો ડાબી બાજુ છે: પરિવારને પાલ પર ખેંચીને મૂકો એટલે પાલ તેમની.',
    },
    do: {
      en: [
        'Switch between Day 1 and Day 2 to show different shapes; more days are added with Add day. The ground opens in 3D: drag empty ground to turn it, scroll to zoom.',
        'Drag "Bharatbhai Pandya" from the left list onto a free (white) paal.',
        'Hold Shift and draw a box on empty ground to select many paal, then drag them together.',
        'Click a paal to see its family on the right. Lock the day when done.',
      ],
      gu: [
        'દિવસ 1 થી 5 બદલીને જુદા આકાર બતાવો. મેદાન 3Dમાં ખુલે છે: ફેરવવા ખાલી જગ્યા ખેંચો, ઝૂમ માટે સ્ક્રોલ કરો.',
        'ડાબી યાદીમાંથી "Bharatbhai Pandya"ને ખાલી (સફેદ) પાલ પર ખેંચો.',
        'Shift દબાવી ખાલી જગ્યા પર ચોરસ ખેંચી ઘણા પાલ પસંદ કરો, પછી સાથે ખસેડો.',
        'પાલ પર ક્લિક કરી જમણી બાજુ પરિવાર બતાવો. પૂરું થાય ત્યારે લૉક કરો.',
      ],
    },
    actions: [{ id: 'placeFamily', label: { en: 'Give a paal for me', gu: 'મારા બદલે પાલ આપો' } }],
  },
  {
    id: 'memberLogin',
    role: 'none',
    route: '/',
    title: { en: 'Each family member logs in', gu: 'પરિવારનો દરેક સભ્ય લૉગિન કરે' },
    say: {
      en: 'Now the yatri side. Every family member logs in on their own phone, with their own email and the family password. There is one login screen for everyone – the app opens the right side by itself. Here Jyotiben logs in.',
      gu: 'હવે યાત્રીની બાજુ. પરિવારનો દરેક સભ્ય પોતાના ફોનમાં પોતાના ઇમેઇલ અને પરિવારના પાસવર્ડ વડે લૉગિન કરે છે. બધા માટે એક જ લૉગિન સ્ક્રીન છે – ઍપ પોતે સાચી બાજુ ખોલે છે. અહીં જ્યોતિબેન લૉગિન કરે છે.',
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
      en: 'The yatri sees today\'s camp and their paal number, their prasaad pass, the family invoice, and can raise a complaint. Below is the paal number for every day of the yatra.',
      gu: 'યાત્રીને આજનો પડાવ અને પાલ નંબર, પ્રસાદ પાસ, પરિવારનું ઇન્વૉઇસ દેખાય છે અને ફરિયાદ કરી શકે છે. નીચે યાત્રાના દરેક દિવસનો પાલ નંબર છે.',
    },
    do: {
      en: ['Point at the name: it is Jyotiben, not the head of family.', 'Point at the paal number for each day.'],
      gu: ['નામ બતાવો: આ જ્યોતિબેન છે, મુખ્ય વ્યક્તિ નહીં.', 'દરેક દિવસનો પાલ નંબર બતાવો.'],
    },
  },
  {
    id: 'myTent',
    role: 'member',
    route: '/my-tent',
    title: { en: 'My paal on the ground map', gu: 'મેદાનના નકશામાં મારી પાલ' },
    say: {
      en: 'The same ground, read-only, in 3D. The camera flies straight to their own paal, which is marked with a flag and a pulsing ring. 2D is one tap away.',
      gu: 'એ જ મેદાન, ફક્ત જોવા માટે, 3Dમાં. કૅમેરા સીધો પોતાની પાલ પર જાય છે, જે ધજા અને ધબકતા વર્તુળથી દેખાય છે. 2D એક ટૅપ દૂર છે.',
    },
    do: {
      en: ['Switch days to show the paal each day.', 'Turn and zoom the ground; press the target button to fly back to my paal.', 'Tap the highlighted paal to see "This is my paal".'],
      gu: ['દિવસ બદલીને દરેક દિવસનો પાલ બતાવો.', 'મેદાન ફેરવો અને ઝૂમ કરો; નિશાન બટન દબાવી પાછા મારી પાલ પર જાઓ.', 'હાઇલાઇટ પાલ પર ટેપ કરી "આ મારી પાલ છે" બતાવો.'],
    },
  },
  {
    id: 'mealPass',
    role: 'member',
    route: '/meal-pass',
    title: { en: 'Prasaad QR for every member', gu: 'દરેક સભ્ય માટે પ્રસાદ QR' },
    say: {
      en: 'Every member has their own QR, valid for today only. It works only at savar no prasad, lunch and dinner time, each open for 2.5 hours, at most 3 times a day.',
      gu: 'દરેક સભ્યનો પોતાનો QR છે, ફક્ત આજ માટે માન્ય. તે ફક્ત સવાર, બપોર અને રાત્રિ પ્રસાદના સમયે ચાલે છે, દરેક 2.5 કલાક, દિવસમાં વધુમાં વધુ 3 વખત.',
    },
    do: {
      en: ['Show Jyotiben\'s QR and the code under it.', 'Switch to Bharatbhai: a different QR.'],
      gu: ['જ્યોતિબેનનો QR અને નીચેનો કોડ બતાવો.', 'ભરતભાઈ પસંદ કરો: અલગ QR.'],
    },
  },
  {
    id: 'complaintRaise',
    role: 'member',
    route: '/complaints',
    title: { en: 'Yatri raises a complaint', gu: 'યાત્રી ફરિયાદ કરે' },
    say: {
      en: 'If anything is wrong – no light in the paal, water, cleaning, prasaad – the yatri raises a complaint from their own phone. It gets a number, and they can follow it here until it is solved.',
      gu: 'કંઈ પણ તકલીફ હોય – પાલમાં લાઇટ નથી, પાણી, સફાઈ, પ્રસાદ – યાત્રી પોતાના ફોનમાંથી ફરિયાદ કરે છે. ફરિયાદને નંબર મળે છે અને ઉકેલ આવે ત્યાં સુધી અહીં જોઈ શકાય છે.',
    },
    do: {
      en: ['Press "Fill demo complaint" (or "Raise a complaint" and type it).', 'Show the categories, then press "Send complaint".', 'The complaint shows as "New".'],
      gu: ['"ડેમો ફરિયાદ ભરો" દબાવો (અથવા "ફરિયાદ કરો" દબાવી જાતે લખો).', 'પ્રકાર બતાવો, પછી "ફરિયાદ મોકલો" દબાવો.', 'ફરિયાદ "નવી" તરીકે દેખાય છે.'],
    },
    actions: [{ id: 'fillComplaint', label: { en: 'Fill demo complaint', gu: 'ડેમો ફરિયાદ ભરો' } }],
  },
  {
    id: 'complaintAssign',
    role: 'admin',
    route: '/complaints',
    title: { en: 'Office assigns it to a sevak', gu: 'ઑફિસ સેવકને સોંપે' },
    say: {
      en: 'The trust office sees every complaint, with the yatri\'s mobile and today\'s paal number. They give it to a sevak – staff are added in Settings, each with their own login.',
      gu: 'ટ્રસ્ટ ઑફિસ દરેક ફરિયાદ યાત્રીના મોબાઇલ અને આજના પાલ નંબર સાથે જુએ છે. તે ફરિયાદ કોઈ સેવકને સોંપે છે – સેવકો સેટિંગ્સમાં ઉમેરાય છે, દરેકનું પોતાનું લૉગિન.',
    },
    do: {
      en: ['Point at the counts on top: New, In progress, Reopened, Resolved.', 'Press "Open demo complaint", choose Rajubhai Parmar, press Assign.', 'Show the history: raised, then assigned.'],
      gu: ['ઉપરના આંકડા બતાવો: નવી, કામ ચાલુ, ફરી ખોલી, ઉકેલાઈ.', '"ડેમો ફરિયાદ ખોલો" દબાવો, રાજુભાઈ પરમાર પસંદ કરો, સોંપો દબાવો.', 'ઇતિહાસ બતાવો: ફરિયાદ કરી, પછી સોંપી.'],
    },
    actions: [
      { id: 'openComplaint', label: { en: 'Open demo complaint', gu: 'ડેમો ફરિયાદ ખોલો' } },
      { id: 'fillNote', note: 'assign', staffId: 'st1', label: { en: 'Choose Rajubhai + note', gu: 'રાજુભાઈ + નોંધ ભરો' } },
    ],
  },
  {
    id: 'complaintStaff',
    role: 'staff',
    route: '/complaints',
    title: { en: 'Sevak fixes it', gu: 'સેવક ઉકેલ લાવે' },
    say: {
      en: 'Rajubhai logs in on his phone with his own email and password. He sees only the complaints given to him, can call the yatri, starts work, and marks it resolved with a short note.',
      gu: 'રાજુભાઈ પોતાના ફોનમાં પોતાના ઇમેઇલ અને પાસવર્ડ વડે લૉગિન કરે છે. તેમને ફક્ત પોતાને સોંપેલી ફરિયાદ દેખાય છે, યાત્રીને ફોન કરી શકે, કામ શરૂ કરે અને ટૂંકી નોંધ સાથે ઉકેલાઈ ગઈ તેમ નોંધે.',
    },
    do: {
      en: ['Press "Open demo complaint", then "Start work".', 'Press "Fill resolve note", then "Mark resolved".'],
      gu: ['"ડેમો ફરિયાદ ખોલો" દબાવો, પછી "કામ શરૂ કરો".', '"ઉકેલની નોંધ ભરો" દબાવો, પછી "ઉકેલાઈ ગઈ".'],
    },
    actions: [
      { id: 'openComplaint', label: { en: 'Open demo complaint', gu: 'ડેમો ફરિયાદ ખોલો' } },
      { id: 'fillNote', note: 'resolve', label: { en: 'Fill resolve note', gu: 'ઉકેલની નોંધ ભરો' } },
    ],
  },
  {
    id: 'complaintReopen',
    role: 'member',
    route: '/complaints',
    title: { en: 'Yatri closes or reopens', gu: 'યાત્રી બંધ કરે કે ફરી ખોલે' },
    say: {
      en: 'Jyotiben sees it resolved. If she is happy she closes it. If not, she reopens it with the reason – it goes back to Rajubhai and shows as "Reopened" for the office.',
      gu: 'જ્યોતિબેનને ફરિયાદ ઉકેલાઈ ગઈ તેમ દેખાય છે. સંતોષ હોય તો બંધ કરે. ન હોય તો કારણ લખી ફરી ખોલે – તે ફરી રાજુભાઈ પાસે જાય અને ઑફિસમાં "ફરી ખોલી" તરીકે દેખાય.',
    },
    do: {
      en: ['Press "Open demo complaint" and show the full history.', 'Press "Fill reopen reason", then "Not solved – reopen" (or "Yes, solved – close").'],
      gu: ['"ડેમો ફરિયાદ ખોલો" દબાવી આખો ઇતિહાસ બતાવો.', '"ફરી ખોલવાનું કારણ ભરો" દબાવો, પછી "નથી થયું – ફરી ખોલો" (અથવા "હા, થઈ ગયું – બંધ કરો").'],
    },
    actions: [
      { id: 'openComplaint', label: { en: 'Open demo complaint', gu: 'ડેમો ફરિયાદ ખોલો' } },
      { id: 'fillNote', note: 'reopen', label: { en: 'Fill reopen reason', gu: 'ફરી ખોલવાનું કારણ ભરો' } },
    ],
  },
  {
    id: 'scanner',
    role: 'admin',
    route: '/meals/scan',
    title: { en: 'Scanning at the dining hall', gu: 'ભોજનશાળામાં સ્કેન' },
    say: {
      en: 'The sevak (staff login) or the office scans the QR with the phone camera, or types the code. Green means allowed; red means not allowed, with the reason. For the demo, each button scans Jyotiben\'s QR at a set time so every rule can be seen.',
      gu: 'સેવક (સેવક લૉગિન) અથવા ઑફિસ ફોનના કેમેરાથી QR સ્કેન કરે છે અથવા કોડ લખે છે. લીલું એટલે મંજૂર, લાલ એટલે નામંજૂર અને કારણ. ડેમો માટે દરેક બટન જ્યોતિબેનનો QR નક્કી સમયે સ્કેન કરે છે, જેથી દરેક નિયમ દેખાય.',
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
    title: { en: 'Prasaad report', gu: 'પ્રસાદ રિપોર્ટ' },
    say: {
      en: 'Bhitar and the trust see how many people took each prasaad, and exactly who, for any date.',
      gu: 'ભીતર અને ટ્રસ્ટ કોઈ પણ તારીખે દરેક પ્રસાદમાં કેટલા લોકો જમ્યા અને કોણ જમ્યું તે જોઈ શકે છે.',
    },
    do: {
      en: ['Point at the three prasaad counts.', 'Search "Pandya" to show Jyotiben\'s prasaad with times.'],
      gu: ['ત્રણ પ્રસાદના આંકડા બતાવો.', '"Pandya" શોધી જ્યોતિબેનનો પ્રસાદ સમય સાથે બતાવો.'],
    },
  },
  {
    id: 'bhet',
    role: 'admin',
    route: '/bhet',
    title: { en: 'Seva bhet with receipt', gu: 'પાવતી સાથે સેવા ભેટ' },
    say: {
      en: 'Bhet is entered only by the trust office, at the counter. Each bhet gets a receipt with its own number; with a PAN the receipt also carries the 80G line.',
      gu: 'ભેટ ફક્ત ટ્રસ્ટ ઑફિસ કાઉન્ટર પર નોંધે છે. દરેક ભેટને પોતાના નંબર સાથે પાવતી મળે; PAN આપે તો પાવતીમાં 80G ની લાઇન પણ આવે.',
    },
    do: {
      en: ['Press "Fill demo bhet", then click Give Seva Bhet.', 'Show the receipt, then Download PDF.'],
      gu: ['"ડેમો ભેટ ભરો" દબાવો, પછી સેવા ભેટ આપો દબાવો.', 'પાવતી બતાવો, પછી PDF ડાઉનલોડ.'],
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
      en: 'The trust controls package prices and paal sizes, prasaad timings, the trust name and address on invoices, and the admin and staff logins. That completes the demo.',
      gu: 'ટ્રસ્ટ પેકેજની કિંમત અને પાલનું કદ, પ્રસાદનો સમય, ઇન્વૉઇસ પરનું ટ્રસ્ટનું નામ-સરનામું અને એડમિન તથા સેવકના લૉગિન બદલી શકે છે. ડેમો પૂરો.',
    },
    do: {
      en: ['Point at packages and prasaad timings.', 'Before the next demo, press "Reset demo data" below.'],
      gu: ['પેકેજ અને પ્રસાદનો સમય બતાવો.', 'આગલા ડેમો પહેલાં નીચે "ડેમો ડેટા ફરી લાવો" દબાવો.'],
    },
    actions: [{ id: 'reset', label: { en: 'Reset demo data', gu: 'ડેમો ડેટા ફરી લાવો' } }],
  },
];
