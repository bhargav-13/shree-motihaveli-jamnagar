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

- **Logins:** Trust (admin) `admin` / `admin123`
- **Family booked in step 3:** Bharatbhai Pandya, Jamnagar – Gold, 3 persons, PIN `2345`
  - Bharatbhai Pandya, 48 – `9000012345`
  - Jyotiben Pandya, 45 – `9000012346`
  - Aarav Pandya, 10 – child, no phone
- **Member who logs in:** `9000012346` / PIN `2345`
- **Bhet:** ₹5100, PAN `ABCPP1234K`

### Step 1. What this app does

**Say:** Shree Moti Haveli Yatra Seva runs the whole yatra from one place: tent booking with an instant invoice, tent layout for every camp, a meal QR for every family member, and bhet receipts. Everything works in Gujarati and English.

**Do:**

1. This is the login screen. Yatris and trust staff use the same app.
2. Click Next to log in as the trust.

### Step 2. Trust dashboard

**Say:** After login the trust sees today at a glance: tent bookings, tent collection, bhet collection and meals served, with today's camp and package-wise bookings.

**Do:**

1. Point at the four numbers on top.
2. Point at today's camp and its occupancy on the right.

### Step 3. Book a tent, give the invoice

**Say:** A family comes to the counter. We pick a package: ₹1,50,000 gives a 2-person tent, ₹90,000 a 3-person tent, and so on. We enter every member with their own mobile number, take the payment, and the invoice is ready on the spot.

**Do:**

1. Press "Fill demo family" below (or type it yourself).
2. Show the 3 members: each adult has their own mobile; a child under 12 needs none.
3. Click Next, choose UPI, then "Receive payment & make invoice".
4. Show the invoice, then Download PDF or Print.

*Panel buttons:* `Fill demo family`

### Step 4. All yatris in one list

**Say:** Every booking is here, with search and a package filter. Opening a family shows each member with their mobile number, the family PIN, and their tent number for every day.

**Do:**

1. Type "Pandya" in search.
2. Click the row to open the family panel; show the invoice button.

*Panel buttons:* `Open demo family`

### Step 5. Tent placement for each day

**Say:** Every yatra day has its own ground. The admin arranges the 60 tents in any shape just by dragging – rows, L shape, plus shape – nothing is fixed. Families still without a tent are on the left: drag a family onto a tent to give it to them.

**Do:**

1. Switch Day 1 to Day 5 to show different shapes.
2. Drag "Bharatbhai Pandya" from the left list onto a free (dashed) tent.
3. Draw a box on empty ground to select many tents, then drag them together.
4. Click a tent to see its family on the right. Lock the day when done.

*Panel buttons:* `Give a tent for me`

### Step 6. Each family member logs in

**Say:** Now the yatri side. Every family member logs in on their own phone, with their own mobile number and the family PIN. Here Jyotiben logs in.

**Do:**

1. Press "Fill Jyotiben's login".
2. Click Login.

*Panel buttons:* `Fill Jyotiben's login`

### Step 7. Yatri home

**Say:** The yatri sees today's camp and their tent number, their meal pass, the family invoice, and can give bhet. Below is the tent number for every day of the yatra.

**Do:**

1. Point at the name: it is Jyotiben, not the head of family.
2. Point at the tent number for each day.

### Step 8. My tent on the ground map

**Say:** The same ground map, read-only. Their own tent is highlighted, and on a phone the map zooms straight to it.

**Do:**

1. Switch days to show the tent each day.
2. Tap the highlighted tent to see "This is my tent".

### Step 9. Meal QR for every member

**Say:** Every member has their own QR, valid for today only. It works only in breakfast, lunch and dinner time, each open for 2.5 hours, at most 3 times a day.

**Do:**

1. Show Jyotiben's QR and the code under it.
2. Switch to Bharatbhai: a different QR.

### Step 10. Scanning at the dining hall

**Say:** The volunteer scans the QR with the phone camera, or types the code. Green means allowed; red means not allowed, with the reason. For the demo, each button scans Jyotiben's QR at a set time so every rule can be seen.

**Do:**

1. Press the scan buttons below one by one and read out the result.
2. Optional: click "Start camera" and scan the QR from a phone.

*Panel buttons:* `09:15 Breakfast at 9:15 – allowed`, `09:20 Same QR again at 9:20 – already taken`, `11:35 Lunch at 11:35 – must wait 2.5 hours`, `12:30 Lunch at 12:30 – allowed`, `16:00 At 4:00 PM – no meal time`, `19:00 Bharatbhai dinner at 7:00 PM – allowed`

### Step 11. Meal report

**Say:** The kitchen and the trust see how many people ate each meal, and exactly who, for any date.

**Do:**

1. Point at the three meal counts.
2. Search "Pandya" to show Jyotiben's meals with times.

### Step 12. Bhet (donation) with receipt

**Say:** Anyone can give bhet: at the counter, or from their own phone after login. Each gets a receipt with its own number; with a PAN the receipt also carries the 80G line.

**Do:**

1. Press "Fill demo bhet", then click Give Bhet.
2. Show the receipt, then Download PDF.

*Panel buttons:* `Fill demo bhet`

### Step 13. Gujarati and English

**Say:** Every screen switches between Gujarati and English with one tap, at the top right. Invoices and receipts are always printed in both languages.

**Do:**

1. Switch to Gujarati, then back.

*Panel buttons:* `Show in Gujarati`, `Show in English`

### Step 14. Settings

**Say:** The trust controls package prices and tent sizes, meal timings, the trust name and address on invoices, and the admin password. That completes the demo.

**Do:**

1. Point at packages and meal timings.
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

- **લૉગિન:** ટ્રસ્ટ (એડમિન) `admin` / `admin123`
- **પગલું 3 માં બુક થતો પરિવાર:** Bharatbhai Pandya, Jamnagar – Gold, 3 વ્યક્તિ, PIN `2345`
  - Bharatbhai Pandya, 48 – `9000012345`
  - Jyotiben Pandya, 45 – `9000012346`
  - Aarav Pandya, 10 – બાળક, ફોન નહીં
- **લૉગિન કરનાર સભ્ય:** `9000012346` / PIN `2345`
- **ભેટ:** ₹5100, PAN `ABCPP1234K`

### પગલું 1. આ એપ શું કરે છે

**બોલો:** શ્રી મોતી હવેલી યાત્રા સેવા આખી યાત્રા એક જ જગ્યાએથી ચલાવે છે: તરત ઇન્વૉઇસ સાથે તંબુ બુકિંગ, દરેક પડાવ માટે તંબુ ગોઠવણી, પરિવારના દરેક સભ્ય માટે ભોજન QR અને ભેટની પાવતી. બધું ગુજરાતી અને અંગ્રેજીમાં ચાલે છે.

**કરો:**

1. આ લૉગિન સ્ક્રીન છે. યાત્રીઓ અને ટ્રસ્ટ બંને એક જ એપ વાપરે છે.
2. ટ્રસ્ટ તરીકે લૉગિન કરવા Next દબાવો.

### પગલું 2. ટ્રસ્ટ ડેશબોર્ડ

**બોલો:** લૉગિન પછી ટ્રસ્ટને આજની સ્થિતિ એક નજરમાં દેખાય છે: તંબુ બુકિંગ, તંબુ આવક, ભેટ આવક અને પીરસાયેલ ભોજન, સાથે આજનો પડાવ અને પેકેજ મુજબ બુકિંગ.

**કરો:**

1. ઉપરના ચાર આંકડા બતાવો.
2. જમણી બાજુ આજનો પડાવ અને ભરાયેલ તંબુ બતાવો.

### પગલું 3. તંબુ બુક કરો, ઇન્વૉઇસ આપો

**બોલો:** એક પરિવાર કાઉન્ટર પર આવે છે. આપણે પેકેજ પસંદ કરીએ: ₹1,50,000માં 2 વ્યક્તિનો તંબુ, ₹90,000માં 3 વ્યક્તિનો તંબુ વગેરે. દરેક સભ્યનું નામ અને પોતાનો મોબાઇલ નંબર લખીએ, ચુકવણી લઈએ અને તરત ઇન્વૉઇસ તૈયાર.

**કરો:**

1. નીચે "ડેમો પરિવાર ભરો" દબાવો (અથવા જાતે લખો).
2. 3 સભ્યો બતાવો: દરેક મોટા સભ્યનો પોતાનો મોબાઇલ; 12 વર્ષથી નાના બાળક માટે જરૂરી નથી.
3. Next દબાવો, UPI પસંદ કરો, પછી "ચુકવણી લો અને ઇન્વૉઇસ બનાવો".
4. ઇન્વૉઇસ બતાવો, પછી PDF ડાઉનલોડ અથવા પ્રિન્ટ.

*પેનલ બટન:* `ડેમો પરિવાર ભરો`

### પગલું 4. બધા યાત્રીઓ એક યાદીમાં

**બોલો:** બધા બુકિંગ અહીં છે, શોધ અને પેકેજ ફિલ્ટર સાથે. પરિવાર ખોલતાં દરેક સભ્ય તેના મોબાઇલ નંબર સાથે, પરિવારનો પિન અને દરેક દિવસનો તંબુ નંબર દેખાય છે.

**કરો:**

1. શોધમાં "Pandya" લખો.
2. પરિવારની વિગત ખોલવા લાઇન પર ક્લિક કરો; ઇન્વૉઇસ બટન બતાવો.

*પેનલ બટન:* `ડેમો પરિવાર ખોલો`

### પગલું 5. દરેક દિવસની તંબુ ગોઠવણી

**બોલો:** દરેક યાત્રા દિવસનું પોતાનું મેદાન છે. એડમિન 60 તંબુને ફક્ત ખેંચીને કોઈ પણ આકારમાં ગોઠવે છે – લાઇન, L આકાર, + આકાર – કંઈ નક્કી નથી. જેમને તંબુ નથી મળ્યો તે પરિવારો ડાબી બાજુ છે: પરિવારને તંબુ પર ખેંચીને મૂકો એટલે તંબુ તેમનો.

**કરો:**

1. દિવસ 1 થી 5 બદલીને જુદા આકાર બતાવો.
2. ડાબી યાદીમાંથી "Bharatbhai Pandya"ને ખાલી (તૂટક લાઇન) તંબુ પર ખેંચો.
3. ઘણા તંબુ પસંદ કરવા ખાલી જગ્યા પર ચોરસ ખેંચો, પછી સાથે ખસેડો.
4. તંબુ પર ક્લિક કરી જમણી બાજુ પરિવાર બતાવો. પૂરું થાય ત્યારે લૉક કરો.

*પેનલ બટન:* `મારા બદલે તંબુ આપો`

### પગલું 6. પરિવારનો દરેક સભ્ય લૉગિન કરે

**બોલો:** હવે યાત્રીની બાજુ. પરિવારનો દરેક સભ્ય પોતાના ફોનમાં પોતાના મોબાઇલ નંબર અને પરિવારના પિન વડે લૉગિન કરે છે. અહીં જ્યોતિબેન લૉગિન કરે છે.

**કરો:**

1. "જ્યોતિબેનનું લૉગિન ભરો" દબાવો.
2. લૉગિન દબાવો.

*પેનલ બટન:* `જ્યોતિબેનનું લૉગિન ભરો`

### પગલું 7. યાત્રી હોમ

**બોલો:** યાત્રીને આજનો પડાવ અને તંબુ નંબર, ભોજન પાસ, પરિવારનું ઇન્વૉઇસ દેખાય છે અને ભેટ આપી શકે છે. નીચે યાત્રાના દરેક દિવસનો તંબુ નંબર છે.

**કરો:**

1. નામ બતાવો: આ જ્યોતિબેન છે, મુખ્ય વ્યક્તિ નહીં.
2. દરેક દિવસનો તંબુ નંબર બતાવો.

### પગલું 8. મેદાનના નકશામાં મારો તંબુ

**બોલો:** એ જ મેદાનનો નકશો, ફક્ત જોવા માટે. પોતાનો તંબુ અલગ રંગમાં દેખાય છે અને ફોનમાં નકશો સીધો તેના પર ઝૂમ થાય છે.

**કરો:**

1. દિવસ બદલીને દરેક દિવસનો તંબુ બતાવો.
2. હાઇલાઇટ તંબુ પર ટેપ કરી "આ મારો તંબુ છે" બતાવો.

### પગલું 9. દરેક સભ્ય માટે ભોજન QR

**બોલો:** દરેક સભ્યનો પોતાનો QR છે, ફક્ત આજ માટે માન્ય. તે ફક્ત નાસ્તો, બપોર અને રાત્રિ ભોજનના સમયે ચાલે છે, દરેક 2.5 કલાક, દિવસમાં વધુમાં વધુ 3 વખત.

**કરો:**

1. જ્યોતિબેનનો QR અને નીચેનો કોડ બતાવો.
2. ભરતભાઈ પસંદ કરો: અલગ QR.

### પગલું 10. ભોજનશાળામાં સ્કેન

**બોલો:** સ્વયંસેવક ફોનના કેમેરાથી QR સ્કેન કરે છે અથવા કોડ લખે છે. લીલું એટલે મંજૂર, લાલ એટલે નામંજૂર અને કારણ. ડેમો માટે દરેક બટન જ્યોતિબેનનો QR નક્કી સમયે સ્કેન કરે છે, જેથી દરેક નિયમ દેખાય.

**કરો:**

1. નીચેના સ્કેન બટન એક પછી એક દબાવો અને પરિણામ વાંચો.
2. વૈકલ્પિક: "કેમેરા ચાલુ કરો" દબાવી ફોનમાંથી QR સ્કેન કરો.

*પેનલ બટન:* `09:15 નાસ્તો 9:15 – મંજૂર`, `09:20 એ જ QR ફરી 9:20 – લઈ લીધું`, `11:35 બપોરે 11:35 – 2.5 કલાક રાહ`, `12:30 બપોરે 12:30 – મંજૂર`, `16:00 સાંજે 4:00 – ભોજન સમય નથી`, `19:00 ભરતભાઈ રાત્રે 7:00 – મંજૂર`

### પગલું 11. ભોજન રિપોર્ટ

**બોલો:** રસોડું અને ટ્રસ્ટ કોઈ પણ તારીખે દરેક ભોજનમાં કેટલા લોકો જમ્યા અને કોણ જમ્યું તે જોઈ શકે છે.

**કરો:**

1. ત્રણ ભોજનના આંકડા બતાવો.
2. "Pandya" શોધી જ્યોતિબેનનું ભોજન સમય સાથે બતાવો.

### પગલું 12. પાવતી સાથે ભેટ (દાન)

**બોલો:** કોઈ પણ ભેટ આપી શકે: કાઉન્ટર પર અથવા લૉગિન પછી પોતાના ફોનમાંથી. દરેકને પોતાના નંબર સાથે પાવતી મળે; PAN આપે તો પાવતીમાં 80G ની લાઇન પણ આવે.

**કરો:**

1. "ડેમો ભેટ ભરો" દબાવો, પછી ભેટ આપો દબાવો.
2. પાવતી બતાવો, પછી PDF ડાઉનલોડ.

*પેનલ બટન:* `ડેમો ભેટ ભરો`

### પગલું 13. ગુજરાતી અને અંગ્રેજી

**બોલો:** ઉપર જમણી બાજુ એક ટેપથી દરેક સ્ક્રીન ગુજરાતી અને અંગ્રેજી વચ્ચે બદલાય છે. ઇન્વૉઇસ અને પાવતી હંમેશા બંને ભાષામાં છપાય છે.

**કરો:**

1. ગુજરાતી કરો, પછી પાછું અંગ્રેજી.

*પેનલ બટન:* `ગુજરાતીમાં બતાવો`, `અંગ્રેજીમાં બતાવો`

### પગલું 14. સેટિંગ્સ

**બોલો:** ટ્રસ્ટ પેકેજની કિંમત અને તંબુનું કદ, ભોજનનો સમય, ઇન્વૉઇસ પરનું ટ્રસ્ટનું નામ-સરનામું અને એડમિન પાસવર્ડ બદલી શકે છે. ડેમો પૂરો.

**કરો:**

1. પેકેજ અને ભોજનનો સમય બતાવો.
2. આગલા ડેમો પહેલાં નીચે "ડેમો ડેટા ફરી લાવો" દબાવો.

*પેનલ બટન:* `ડેમો ડેટા ફરી લાવો`
