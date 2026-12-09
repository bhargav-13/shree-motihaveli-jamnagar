# Shree Moti Haveli Jamnagar – Yatra Seva (frontend)

React + Vite app for the trust's religious yatra: paal booking with invoices, drag-and-drop paal placement, prasaad QR passes, bhet (donation) receipts and yatri complaints. Gujarati / English switch on every screen.

> Frontend only for now. All data is saved in the browser (localStorage). `src/store/StoreContext.jsx` is the only file that needs to change when a backend is added: each function there maps to one API call.

## Run

```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run demo     # opens the app with the guided demo panel
npm run demo:script   # rewrites DEMO_SCRIPT.md from src/demo/steps.js
```

## Demo logins

| Who | Login |
| --- | --- |
| Trust / Admin | `admin@motihaveli.test` / `admin123` |
| Yatri (member) | `ramesh.shah@example.com` / `yatri123` (head of family B1001) |
| Another member of the same family | `kokila.shah@example.com` / `yatri123` |
| Staff (sevak) | `raju@motihaveli.test` / `staff123` (Rajubhai Parmar; more staff in Settings) |

There is one login screen for everyone: email + password. The account decides what opens (trust, staff or yatri). Every family member logs in with their own email plus the family password (set at booking). Each member then sees their own prasaad QR. Children under 12 may be booked without a number or email.

Settings → "Reset demo data" brings back the sample data.

## Guided demo

`npm run demo` (or the **Demo** button in the top bar, or **Start guided demo** on the login page) opens a panel at the bottom right that walks through every flow in 18 steps: dashboard, booking with invoice, bookings list, paal placement, member login, member home, my paal, prasaad pass, the complaint flow (yatri raises, office assigns, sevak resolves, yatri closes or reopens), prasaad scanning (every rule, with set times), prasaad report, bhet receipt, language switch and settings. Each step shows what to **say** and what to **do**, switches between trust, sevak and yatri login for you, and has buttons that fill the forms with a sample family.

The printable presenter script is [DEMO_SCRIPT.md](DEMO_SCRIPT.md) (English and Gujarati). Both come from `src/demo/steps.js`; after editing the steps, run `npm run demo:script`.

## Features

1. **Paal booking** – pick a package (₹1,50,000 → 2-person, ₹90,000 → 3, ₹70,000 → 4, ₹50,000 → 5; editable in Settings), enter the family, take payment (cash / UPI / cheque / bank), and a bilingual invoice opens right away with **Download PDF** and **Print**. The yatri gets a login (email + password).
2. **Paal placement** – a one-screen workspace (pattern taken from seating-chart editors):
   - left: families without a paal; **drag a family onto a paal** to give it (dropping on an occupied paal swaps the two families)
   - centre: the ground, always fitted to the screen; paal are drawn as tent shapes and coloured by package; every paal and marker (gate, kitchen, toilet, water, mandir, office) is dragged freely – no fixed shapes
   - right: day details, occupancy, the selected paal's family, legend
   - select many with Ctrl/Shift, "Select many", or a box drawn on empty ground; arrow keys nudge, Delete removes, Esc clears
   - rotate, add/remove paal, lock a day, copy a layout from another day, auto-give free paal
   - yatris see the same map read-only with **their paal highlighted**; on phones it zooms straight to their paal
   - **3D view** (default; 2D/3D switch, remembered per device): the same ground drawn with three.js – paal as ridge tents coloured by package, landmarks as small buildings, trees around the camp. Turn, zoom and pan; reset / top-view buttons. Admins click, drag paal, drop families and box-select (Shift + drag, or "Select many") in 3D too. For yatris the camera flies to their own paal, which has a flag, a ring and a pulsing label. three.js loads only when 3D is first opened; devices without WebGL get the 2D map. All tents are drawn as instanced meshes with GPU labels and the canvas renders only when something changes, so it stays smooth on phones
3. **Prasaad QR** – each person gets their own QR (changes every day). Scanner (camera or typed code) checks the rules:
   - only during breakfast / lunch / dinner (each open 2.5 h, times in Settings)
   - once per prasaad
   - after a scan, next entry only after 2.5 h
   - max 3 per day
   A "test time" box on the scanner lets you try the rules at any time of day. Prasaad Report shows who ate what.
4. **Bhet** – trust office only: records a donation at the counter with purpose and gives a receipt PDF. An optional PAN adds the 80G line to the receipt.
5. **Complaints** – three roles:
   - yatri: raises a complaint from their phone (paal, prasaad, water, cleaning, light, bus, other) and follows it
   - trust office: sees all complaints with the yatri's mobile and today's paal number, assigns / reassigns to a staff member, can close
   - staff (sevak): logs in with their own email + password, sees only complaints given to them, starts work, marks resolved with a note (staff can also use the prasaad scanner)
   - yatri: once resolved, closes it ("yes, solved") or reopens it with a reason, which sends it back to the same sevak
   - every step is kept in the complaint's history. Staff are managed in Settings.

## UI

Neutral stone palette with one maroon accent, Inter + Noto Sans Gujarati, Lucide icons (no emojis), shadcn-admin style cards, tables and side sheets. All styles are in `src/styles.css`; shared pieces (Dialog, Sheet, Field, Card, LangSwitch) are in `src/components/ui.jsx`.

## Folder map

```
src/
  i18n/            translations.js (all English + Gujarati text), LangContext
  store/           StoreContext (data + actions), seed.js (demo data, ground size)
  utils/           format (₹, dates, amount in words), meal (prasaad QR code + rules), pdf
  components/      Layout, GroundMap (2D drag-drop ground), Ground3D (3D ground), GroundView (2D/3D switch),
                   InvoiceDoc, DocModal, Modal
  pages/admin/     Dashboard, NewBooking, Bookings, Placement, MealScanner, MealReport, Settings
  pages/member/    MemberHome, MyTent, MealPass
  pages/Bhet.jsx   trust office only
  pages/Complaints.jsx  one page, three views (yatri / office / staff)
```

## Before going live (needs the backend)

- QR signing happens in the browser now (demo only); real signing must be on the server.
- Passwords are stored as plain text in localStorage; move them to the server with hashing.
- Camera scanning needs HTTPS (or localhost) on phones.
