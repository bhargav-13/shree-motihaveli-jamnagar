# Shree Moti Haveli Yatra Seva – Demo Script
# શ્રી મોતી હવેલી યાત્રા સેવા – ડેમો સ્ક્રિપ્ટ

> Generated from `src/demo/steps.js` by `npm run demo:script`. Edit the steps there, then run the command again.

## English

Read the **Say** part aloud, then do the **Do** part on screen. The same steps appear inside the app in the demo panel (bottom right), with buttons that fill the forms for you.

### Before the demo

- [ ] Run `npm run demo`. The app opens with the demo panel.
- [ ] If you have shown the demo before, go to the last step and press **Reset demo data**.
- [ ] Use a laptop for the trust screens. To show the yatri side on a real phone, open the same address on the phone (both on the same Wi-Fi, `npm run demo -- --host`).
- [ ] Keep the panel open; minimise it with the – button when the audience should see the full screen.

### Demo data used

- **Logins:** Trust (admin) `admin@motihaveli.test` / `admin123` · Staff (sevak) Rajubhai Parmar `raju@motihaveli.test` / `staff123`
- **Family booked in step 3:** Bharatbhai Pandya, Jamnagar – Gold, 3 persons, password `yatra2345`
  - Bharatbhai Pandya, 48 – `9000012345` · `bharat.pandya@example.com`
  - Jyotiben Pandya, 45 – `9000012346` · `jyoti.pandya@example.com`
  - Aarav Pandya, 10 – child, no phone
- **Member who logs in:** `jyoti.pandya@example.com` / `yatra2345`
- **Bhet:** ₹5100, PAN `ABCPP1234K`

### Step 1. What this app does

**Say:** Shree Moti Haveli Yatra Seva runs the whole yatra from one place: paal booking with an instant invoice, paal layout for every camp, a prasaad QR for every family member, and bhet receipts. Everything works in Gujarati and English.

**Do:**

1. This is the login screen. Yatris and trust staff use the same app.
2. Click Next to log in as the trust.

### Step 2. Trust dashboard

**Say:** After login the trust sees today at a glance: paal bookings, paal collection, bhet collection and prasaad served, with today's camp and package-wise bookings.

**Do:**

1. Point at the four numbers on top.
2. Point at today's camp and its occupancy on the right.

### Step 3. Book a paal, give the invoice

**Say:** A family comes to the counter. We pick a package: ₹1,50,000 gives a 2-person paal, ₹90,000 a 3-person paal, and so on. We enter every member with their own mobile number and email, take the payment, and the invoice is ready on the spot.

**Do:**

1. Press "Fill demo family" below (or type it yourself).
2. Show the 3 members: each adult has their own mobile; a child under 12 needs none.
3. Click Next, choose UPI, then "Receive payment & make invoice".
4. Show the invoice, then Download PDF or Print.

*Panel buttons:* `Fill demo family`

### Step 4. All yatris in one list

**Say:** Every booking is here, with search and a package filter. Opening a family shows each member with their mobile number and email, the family password, and their paal number for every day.

**Do:**

1. Type "Pandya" in search.
2. Click the row to open the family panel; show the invoice button.

*Panel buttons:* `Open demo family`

### Step 5. Paal placement for each day

**Say:** Every yatra day has its own ground. The admin arranges the 60 paal in any shape just by dragging – rows, L shape, plus shape – nothing is fixed. Families still without a paal are on the left: drag a family onto a paal to give it to them.

**Do:**

1. Switch Day 1 to Day 5 to show different shapes. The ground opens in 3D: drag empty ground to turn it, scroll to zoom.
2. Drag "Bharatbhai Pandya" from the left list onto a free (white) paal.
3. Hold Shift and draw a box on empty ground to select many paal, then drag them together.
4. Click a paal to see its family on the right. Lock the day when done.

*Panel buttons:* `Give a paal for me`

### Step 6. Each family member logs in

**Say:** Now the yatri side. Every family member logs in on their own phone, with their own email and the family password. There is one login screen for everyone – the app opens the right side by itself. Here Jyotiben logs in.

**Do:**

1. Press "Fill Jyotiben's login".
2. Click Login.

*Panel buttons:* `Fill Jyotiben's login`

### Step 7. Yatri home

**Say:** The yatri sees today's camp and their paal number, their prasaad pass, the family invoice, and can raise a complaint. Below is the paal number for every day of the yatra.

**Do:**

1. Point at the name: it is Jyotiben, not the head of family.
2. Point at the paal number for each day.

### Step 8. My paal on the ground map

**Say:** The same ground, read-only, in 3D. The camera flies straight to their own paal, which is marked with a flag and a pulsing ring. 2D is one tap away.

**Do:**

1. Switch days to show the paal each day.
2. Turn and zoom the ground; press the target button to fly back to my paal.
3. Tap the highlighted paal to see "This is my paal".

### Step 9. Prasaad QR for every member

**Say:** Every member has their own QR, valid for today only. It works only in breakfast, lunch and dinner time, each open for 2.5 hours, at most 3 times a day.

**Do:**

1. Show Jyotiben's QR and the code under it.
2. Switch to Bharatbhai: a different QR.

### Step 10. Yatri raises a complaint

**Say:** If anything is wrong – no light in the paal, water, cleaning, prasaad – the yatri raises a complaint from their own phone. It gets a number, and they can follow it here until it is solved.

**Do:**

1. Press "Fill demo complaint" (or "Raise a complaint" and type it).
2. Show the categories, then press "Send complaint".
3. The complaint shows as "New".

*Panel buttons:* `Fill demo complaint`

### Step 11. Office assigns it to a sevak

**Say:** The trust office sees every complaint, with the yatri's mobile and today's paal number. They give it to a sevak – staff are added in Settings, each with their own login.

**Do:**

1. Point at the counts on top: New, In progress, Reopened, Resolved.
2. Press "Open demo complaint", choose Rajubhai Parmar, press Assign.
3. Show the history: raised, then assigned.

*Panel buttons:* `Open demo complaint`, `Choose Rajubhai + note`

### Step 12. Sevak fixes it

**Say:** Rajubhai logs in on his phone with his own email and password. He sees only the complaints given to him, can call the yatri, starts work, and marks it resolved with a short note.

**Do:**

1. Press "Open demo complaint", then "Start work".
2. Press "Fill resolve note", then "Mark resolved".

*Panel buttons:* `Open demo complaint`, `Fill resolve note`

### Step 13. Yatri closes or reopens

**Say:** Jyotiben sees it resolved. If she is happy she closes it. If not, she reopens it with the reason – it goes back to Rajubhai and shows as "Reopened" for the office.

**Do:**

1. Press "Open demo complaint" and show the full history.
2. Press "Fill reopen reason", then "Not solved – reopen" (or "Yes, solved – close").

*Panel buttons:* `Open demo complaint`, `Fill reopen reason`

### Step 14. Scanning at the dining hall

**Say:** The sevak (staff login) or the office scans the QR with the phone camera, or types the code. Green means allowed; red means not allowed, with the reason. For the demo, each button scans Jyotiben's QR at a set time so every rule can be seen.

**Do:**

1. Press the scan buttons below one by one and read out the result.
2. Optional: click "Start camera" and scan the QR from a phone.

*Panel buttons:* `09:15 Breakfast at 9:15 – allowed`, `09:20 Same QR again at 9:20 – already taken`, `11:35 Lunch at 11:35 – must wait 2.5 hours`, `12:30 Lunch at 12:30 – allowed`, `16:00 At 4:00 PM – no prasaad time`, `19:00 Bharatbhai dinner at 7:00 PM – allowed`

### Step 15. Prasaad report

**Say:** The kitchen and the trust see how many people took each prasaad, and exactly who, for any date.

**Do:**

1. Point at the three prasaad counts.
2. Search "Pandya" to show Jyotiben's prasaad with times.

### Step 16. Bhet (donation) with receipt

**Say:** Bhet is entered only by the trust office, at the counter. Each bhet gets a receipt with its own number; with a PAN the receipt also carries the 80G line.

**Do:**

1. Press "Fill demo bhet", then click Give Bhet.
2. Show the receipt, then Download PDF.

*Panel buttons:* `Fill demo bhet`

### Step 17. Gujarati and English

**Say:** Every screen switches between Gujarati and English with one tap, at the top right. Invoices and receipts are always printed in both languages.

**Do:**

1. Switch to Gujarati, then back.

*Panel buttons:* `Show in Gujarati`, `Show in English`

### Step 18. Settings

**Say:** The trust controls package prices and paal sizes, prasaad timings, the trust name and address on invoices, and the admin and staff logins. That completes the demo.

**Do:**

1. Point at packages and prasaad timings.
2. Before the next demo, press "Reset demo data" below.

*Panel buttons:* `Reset demo data`

---

## ગુજરાતી

**બોલો** ભાગ મોટેથી વાંચો, પછી **કરો** ભાગ સ્ક્રીન પર કરો. આ જ પગલાં એપમાં ડેમો પેનલમાં (નીચે જમણી બાજુ) દેખાય છે, ફોર્મ ભરવાના બટન સાથે.

### ડેમો પહેલાં

- [ ] `npm run demo` ચલાવો. એપ ડેમો પેનલ સાથે ખુલશે.
- [ ] પહેલાં ડેમો બતાવ્યો હોય તો છેલ્લા પગલે જઈ **ડેમો ડેટા ફરી લાવો** દબાવો.
- [ ] ટ્રસ્ટની સ્ક્રીન લેપટોપ પર બતાવો. યાત્રીની બાજુ ફોનમાં બતાવવા એ જ સરનામું ફોનમાં ખોલો (એક જ Wi-Fi, `npm run demo -- --host`).
- [ ] પેનલ ખુલ્લી રાખો; આખી સ્ક્રીન બતાવવી હોય ત્યારે – બટનથી નાની કરો.

### ડેમો ડેટા

- **લૉગિન:** ટ્રસ્ટ (એડમિન) `admin@motihaveli.test` / `admin123` · સેવક Rajubhai Parmar `raju@motihaveli.test` / `staff123`
- **પગલું 3 માં બુક થતો પરિવાર:** Bharatbhai Pandya, Jamnagar – Gold, 3 વ્યક્તિ, પાસવર્ડ `yatra2345`
  - Bharatbhai Pandya, 48 – `9000012345` · `bharat.pandya@example.com`
  - Jyotiben Pandya, 45 – `9000012346` · `jyoti.pandya@example.com`
  - Aarav Pandya, 10 – બાળક, ફોન નહીં
- **લૉગિન કરનાર સભ્ય:** `jyoti.pandya@example.com` / `yatra2345`
- **ભેટ:** ₹5100, PAN `ABCPP1234K`

### પગલું 1. આ એપ શું કરે છે

**બોલો:** શ્રી મોતી હવેલી યાત્રા સેવા આખી યાત્રા એક જ જગ્યાએથી ચલાવે છે: તરત ઇન્વૉઇસ સાથે પાલ બુકિંગ, દરેક પડાવ માટે પાલ ગોઠવણી, પરિવારના દરેક સભ્ય માટે પ્રસાદ QR અને ભેટની પાવતી. બધું ગુજરાતી અને અંગ્રેજીમાં ચાલે છે.

**કરો:**

1. આ લૉગિન સ્ક્રીન છે. યાત્રીઓ અને ટ્રસ્ટ બંને એક જ એપ વાપરે છે.
2. ટ્રસ્ટ તરીકે લૉગિન કરવા Next દબાવો.

### પગલું 2. ટ્રસ્ટ ડેશબોર્ડ

**બોલો:** લૉગિન પછી ટ્રસ્ટને આજની સ્થિતિ એક નજરમાં દેખાય છે: પાલ બુકિંગ, પાલ આવક, ભેટ આવક અને પીરસાયેલ પ્રસાદ, સાથે આજનો પડાવ અને પેકેજ મુજબ બુકિંગ.

**કરો:**

1. ઉપરના ચાર આંકડા બતાવો.
2. જમણી બાજુ આજનો પડાવ અને ભરાયેલ પાલ બતાવો.

### પગલું 3. પાલ બુક કરો, ઇન્વૉઇસ આપો

**બોલો:** એક પરિવાર કાઉન્ટર પર આવે છે. આપણે પેકેજ પસંદ કરીએ: ₹1,50,000માં 2 વ્યક્તિની પાલ, ₹90,000માં 3 વ્યક્તિની પાલ વગેરે. દરેક સભ્યનું નામ, પોતાનો મોબાઇલ નંબર અને ઇમેઇલ લખીએ, ચુકવણી લઈએ અને તરત ઇન્વૉઇસ તૈયાર.

**કરો:**

1. નીચે "ડેમો પરિવાર ભરો" દબાવો (અથવા જાતે લખો).
2. 3 સભ્યો બતાવો: દરેક મોટા સભ્યનો પોતાનો મોબાઇલ; 12 વર્ષથી નાના બાળક માટે જરૂરી નથી.
3. Next દબાવો, UPI પસંદ કરો, પછી "ચુકવણી લો અને ઇન્વૉઇસ બનાવો".
4. ઇન્વૉઇસ બતાવો, પછી PDF ડાઉનલોડ અથવા પ્રિન્ટ.

*પેનલ બટન:* `ડેમો પરિવાર ભરો`

### પગલું 4. બધા યાત્રીઓ એક યાદીમાં

**બોલો:** બધા બુકિંગ અહીં છે, શોધ અને પેકેજ ફિલ્ટર સાથે. પરિવાર ખોલતાં દરેક સભ્ય તેના મોબાઇલ નંબર અને ઇમેઇલ સાથે, પરિવારનો પાસવર્ડ અને દરેક દિવસનો પાલ નંબર દેખાય છે.

**કરો:**

1. શોધમાં "Pandya" લખો.
2. પરિવારની વિગત ખોલવા લાઇન પર ક્લિક કરો; ઇન્વૉઇસ બટન બતાવો.

*પેનલ બટન:* `ડેમો પરિવાર ખોલો`

### પગલું 5. દરેક દિવસની પાલ ગોઠવણી

**બોલો:** દરેક યાત્રા દિવસનું પોતાનું મેદાન છે. એડમિન 60 પાલને ફક્ત ખેંચીને કોઈ પણ આકારમાં ગોઠવે છે – લાઇન, L આકાર, + આકાર – કંઈ નક્કી નથી. જેમને પાલ નથી મળી તે પરિવારો ડાબી બાજુ છે: પરિવારને પાલ પર ખેંચીને મૂકો એટલે પાલ તેમની.

**કરો:**

1. દિવસ 1 થી 5 બદલીને જુદા આકાર બતાવો. મેદાન 3Dમાં ખુલે છે: ફેરવવા ખાલી જગ્યા ખેંચો, ઝૂમ માટે સ્ક્રોલ કરો.
2. ડાબી યાદીમાંથી "Bharatbhai Pandya"ને ખાલી (સફેદ) પાલ પર ખેંચો.
3. Shift દબાવી ખાલી જગ્યા પર ચોરસ ખેંચી ઘણા પાલ પસંદ કરો, પછી સાથે ખસેડો.
4. પાલ પર ક્લિક કરી જમણી બાજુ પરિવાર બતાવો. પૂરું થાય ત્યારે લૉક કરો.

*પેનલ બટન:* `મારા બદલે પાલ આપો`

### પગલું 6. પરિવારનો દરેક સભ્ય લૉગિન કરે

**બોલો:** હવે યાત્રીની બાજુ. પરિવારનો દરેક સભ્ય પોતાના ફોનમાં પોતાના ઇમેઇલ અને પરિવારના પાસવર્ડ વડે લૉગિન કરે છે. બધા માટે એક જ લૉગિન સ્ક્રીન છે – ઍપ પોતે સાચી બાજુ ખોલે છે. અહીં જ્યોતિબેન લૉગિન કરે છે.

**કરો:**

1. "જ્યોતિબેનનું લૉગિન ભરો" દબાવો.
2. લૉગિન દબાવો.

*પેનલ બટન:* `જ્યોતિબેનનું લૉગિન ભરો`

### પગલું 7. યાત્રી હોમ

**બોલો:** યાત્રીને આજનો પડાવ અને પાલ નંબર, પ્રસાદ પાસ, પરિવારનું ઇન્વૉઇસ દેખાય છે અને ફરિયાદ કરી શકે છે. નીચે યાત્રાના દરેક દિવસનો પાલ નંબર છે.

**કરો:**

1. નામ બતાવો: આ જ્યોતિબેન છે, મુખ્ય વ્યક્તિ નહીં.
2. દરેક દિવસનો પાલ નંબર બતાવો.

### પગલું 8. મેદાનના નકશામાં મારી પાલ

**બોલો:** એ જ મેદાન, ફક્ત જોવા માટે, 3Dમાં. કૅમેરા સીધો પોતાની પાલ પર જાય છે, જે ધજા અને ધબકતા વર્તુળથી દેખાય છે. 2D એક ટૅપ દૂર છે.

**કરો:**

1. દિવસ બદલીને દરેક દિવસનો પાલ બતાવો.
2. મેદાન ફેરવો અને ઝૂમ કરો; નિશાન બટન દબાવી પાછા મારી પાલ પર જાઓ.
3. હાઇલાઇટ પાલ પર ટેપ કરી "આ મારી પાલ છે" બતાવો.

### પગલું 9. દરેક સભ્ય માટે પ્રસાદ QR

**બોલો:** દરેક સભ્યનો પોતાનો QR છે, ફક્ત આજ માટે માન્ય. તે ફક્ત નાસ્તો, બપોર અને રાત્રિ પ્રસાદના સમયે ચાલે છે, દરેક 2.5 કલાક, દિવસમાં વધુમાં વધુ 3 વખત.

**કરો:**

1. જ્યોતિબેનનો QR અને નીચેનો કોડ બતાવો.
2. ભરતભાઈ પસંદ કરો: અલગ QR.

### પગલું 10. યાત્રી ફરિયાદ કરે

**બોલો:** કંઈ પણ તકલીફ હોય – પાલમાં લાઇટ નથી, પાણી, સફાઈ, પ્રસાદ – યાત્રી પોતાના ફોનમાંથી ફરિયાદ કરે છે. ફરિયાદને નંબર મળે છે અને ઉકેલ આવે ત્યાં સુધી અહીં જોઈ શકાય છે.

**કરો:**

1. "ડેમો ફરિયાદ ભરો" દબાવો (અથવા "ફરિયાદ કરો" દબાવી જાતે લખો).
2. પ્રકાર બતાવો, પછી "ફરિયાદ મોકલો" દબાવો.
3. ફરિયાદ "નવી" તરીકે દેખાય છે.

*પેનલ બટન:* `ડેમો ફરિયાદ ભરો`

### પગલું 11. ઑફિસ સેવકને સોંપે

**બોલો:** ટ્રસ્ટ ઑફિસ દરેક ફરિયાદ યાત્રીના મોબાઇલ અને આજના પાલ નંબર સાથે જુએ છે. તે ફરિયાદ કોઈ સેવકને સોંપે છે – સેવકો સેટિંગ્સમાં ઉમેરાય છે, દરેકનું પોતાનું લૉગિન.

**કરો:**

1. ઉપરના આંકડા બતાવો: નવી, કામ ચાલુ, ફરી ખોલી, ઉકેલાઈ.
2. "ડેમો ફરિયાદ ખોલો" દબાવો, રાજુભાઈ પરમાર પસંદ કરો, સોંપો દબાવો.
3. ઇતિહાસ બતાવો: ફરિયાદ કરી, પછી સોંપી.

*પેનલ બટન:* `ડેમો ફરિયાદ ખોલો`, `રાજુભાઈ + નોંધ ભરો`

### પગલું 12. સેવક ઉકેલ લાવે

**બોલો:** રાજુભાઈ પોતાના ફોનમાં પોતાના ઇમેઇલ અને પાસવર્ડ વડે લૉગિન કરે છે. તેમને ફક્ત પોતાને સોંપેલી ફરિયાદ દેખાય છે, યાત્રીને ફોન કરી શકે, કામ શરૂ કરે અને ટૂંકી નોંધ સાથે ઉકેલાઈ ગઈ તેમ નોંધે.

**કરો:**

1. "ડેમો ફરિયાદ ખોલો" દબાવો, પછી "કામ શરૂ કરો".
2. "ઉકેલની નોંધ ભરો" દબાવો, પછી "ઉકેલાઈ ગઈ".

*પેનલ બટન:* `ડેમો ફરિયાદ ખોલો`, `ઉકેલની નોંધ ભરો`

### પગલું 13. યાત્રી બંધ કરે કે ફરી ખોલે

**બોલો:** જ્યોતિબેનને ફરિયાદ ઉકેલાઈ ગઈ તેમ દેખાય છે. સંતોષ હોય તો બંધ કરે. ન હોય તો કારણ લખી ફરી ખોલે – તે ફરી રાજુભાઈ પાસે જાય અને ઑફિસમાં "ફરી ખોલી" તરીકે દેખાય.

**કરો:**

1. "ડેમો ફરિયાદ ખોલો" દબાવી આખો ઇતિહાસ બતાવો.
2. "ફરી ખોલવાનું કારણ ભરો" દબાવો, પછી "નથી થયું – ફરી ખોલો" (અથવા "હા, થઈ ગયું – બંધ કરો").

*પેનલ બટન:* `ડેમો ફરિયાદ ખોલો`, `ફરી ખોલવાનું કારણ ભરો`

### પગલું 14. ભોજનશાળામાં સ્કેન

**બોલો:** સેવક (સેવક લૉગિન) અથવા ઑફિસ ફોનના કેમેરાથી QR સ્કેન કરે છે અથવા કોડ લખે છે. લીલું એટલે મંજૂર, લાલ એટલે નામંજૂર અને કારણ. ડેમો માટે દરેક બટન જ્યોતિબેનનો QR નક્કી સમયે સ્કેન કરે છે, જેથી દરેક નિયમ દેખાય.

**કરો:**

1. નીચેના સ્કેન બટન એક પછી એક દબાવો અને પરિણામ વાંચો.
2. વૈકલ્પિક: "કેમેરા ચાલુ કરો" દબાવી ફોનમાંથી QR સ્કેન કરો.

*પેનલ બટન:* `09:15 નાસ્તો 9:15 – મંજૂર`, `09:20 એ જ QR ફરી 9:20 – લઈ લીધું`, `11:35 બપોરે 11:35 – 2.5 કલાક રાહ`, `12:30 બપોરે 12:30 – મંજૂર`, `16:00 સાંજે 4:00 – પ્રસાદ સમય નથી`, `19:00 ભરતભાઈ રાત્રે 7:00 – મંજૂર`

### પગલું 15. પ્રસાદ રિપોર્ટ

**બોલો:** રસોડું અને ટ્રસ્ટ કોઈ પણ તારીખે દરેક પ્રસાદમાં કેટલા લોકો જમ્યા અને કોણ જમ્યું તે જોઈ શકે છે.

**કરો:**

1. ત્રણ પ્રસાદના આંકડા બતાવો.
2. "Pandya" શોધી જ્યોતિબેનનો પ્રસાદ સમય સાથે બતાવો.

### પગલું 16. પાવતી સાથે ભેટ (દાન)

**બોલો:** ભેટ ફક્ત ટ્રસ્ટ ઑફિસ કાઉન્ટર પર નોંધે છે. દરેક ભેટને પોતાના નંબર સાથે પાવતી મળે; PAN આપે તો પાવતીમાં 80G ની લાઇન પણ આવે.

**કરો:**

1. "ડેમો ભેટ ભરો" દબાવો, પછી ભેટ આપો દબાવો.
2. પાવતી બતાવો, પછી PDF ડાઉનલોડ.

*પેનલ બટન:* `ડેમો ભેટ ભરો`

### પગલું 17. ગુજરાતી અને અંગ્રેજી

**બોલો:** ઉપર જમણી બાજુ એક ટેપથી દરેક સ્ક્રીન ગુજરાતી અને અંગ્રેજી વચ્ચે બદલાય છે. ઇન્વૉઇસ અને પાવતી હંમેશા બંને ભાષામાં છપાય છે.

**કરો:**

1. ગુજરાતી કરો, પછી પાછું અંગ્રેજી.

*પેનલ બટન:* `ગુજરાતીમાં બતાવો`, `અંગ્રેજીમાં બતાવો`

### પગલું 18. સેટિંગ્સ

**બોલો:** ટ્રસ્ટ પેકેજની કિંમત અને પાલનું કદ, પ્રસાદનો સમય, ઇન્વૉઇસ પરનું ટ્રસ્ટનું નામ-સરનામું અને એડમિન તથા સેવકના લૉગિન બદલી શકે છે. ડેમો પૂરો.

**કરો:**

1. પેકેજ અને પ્રસાદનો સમય બતાવો.
2. આગલા ડેમો પહેલાં નીચે "ડેમો ડેટા ફરી લાવો" દબાવો.

*પેનલ બટન:* `ડેમો ડેટા ફરી લાવો`
