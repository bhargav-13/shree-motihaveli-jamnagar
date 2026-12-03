# Shree Moti Haveli Jamnagar – Yatra Seva (frontend)

React + Vite app for the trust's religious yatra: tent booking with invoices, drag-and-drop tent placement, meal QR passes and bhet (donation) receipts. Gujarati / English switch on every screen.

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
| Trust / Admin | `admin` / `admin123` |
| Yatri (member) | mobile `9825011111`, PIN `1111` (head of family B1001) |
| Another member of the same family | mobile `9726000001`, PIN `1111` |

Every family member has their own mobile number and logs in with it plus the family PIN (default PIN = last 4 digits of the head's mobile). Each member then sees their own meal QR. Children under 12 may be booked without a number.

Settings → "Reset demo data" brings back the sample data.

## Guided demo

`npm run demo` (or the **Demo** button in the top bar, or **Start guided demo** on the login page) opens a panel at the bottom right that walks through every flow in 14 steps: dashboard, booking with invoice, bookings list, tent placement, member login, member home, my tent, meal pass, meal scanning (every rule, with set times), meal report, bhet receipt, language switch and settings. Each step shows what to **say** and what to **do**, switches between trust and yatri login for you, and has buttons that fill the forms with a sample family.

The printable presenter script is [DEMO_SCRIPT.md](DEMO_SCRIPT.md) (English and Gujarati). Both come from `src/demo/steps.js`; after editing the steps, run `npm run demo:script`.

## Features

1. **Tent booking** – pick a package (₹1,50,000 → 2-person, ₹90,000 → 3, ₹70,000 → 4, ₹50,000 → 5; editable in Settings), enter the family, take payment (cash / UPI / cheque / bank), and a bilingual invoice opens right away with **Download PDF** and **Print**. The yatri gets a login (mobile + PIN).
2. **Tent placement** – a one-screen workspace (pattern taken from seating-chart editors):
   - left: families without a tent; **drag a family onto a tent** to give it (dropping on an occupied tent swaps the two families)
   - centre: the ground, always fitted to the screen; tents are drawn as tents and coloured by package; every tent and marker (gate, kitchen, toilet, water, mandir, office) is dragged freely – no fixed shapes
   - right: day details, occupancy, the selected tent's family, legend
   - select many with Ctrl/Shift, "Select many", or a box drawn on empty ground; arrow keys nudge, Delete removes, Esc clears
   - rotate, add/remove tents, lock a day, copy a layout from another day, auto-give free tents
   - yatris see the same map read-only with **their tent highlighted**; on phones it zooms straight to their tent
3. **Meal QR** – each person gets their own QR (changes every day). Scanner (camera or typed code) checks the rules:
   - only during breakfast / lunch / dinner (each open 2.5 h, times in Settings)
   - once per meal
   - after a scan, next entry only after 2.5 h
   - max 3 per day
   A "test time" box on the scanner lets you try the rules at any time of day. Meal Report shows who ate what.
4. **Bhet** – anyone (admin at the counter or the yatri from their phone) records a donation with purpose and gets a receipt PDF. An optional PAN adds the 80G line to the receipt.

## UI

Neutral stone palette with one maroon accent, Inter + Noto Sans Gujarati, Lucide icons (no emojis), shadcn-admin style cards, tables and side sheets. All styles are in `src/styles.css`; shared pieces (Dialog, Sheet, Field, Card, LangSwitch) are in `src/components/ui.jsx`.

## Folder map

```
src/
  i18n/            translations.js (all English + Gujarati text), LangContext
  store/           StoreContext (data + actions), seed.js (demo data, ground size)
  utils/           format (₹, dates, amount in words), meal (QR code + rules), pdf
  components/      Layout, GroundMap (drag-drop ground), InvoiceDoc, DocModal, Modal
  pages/admin/     Dashboard, NewBooking, Bookings, Placement, MealScanner, MealReport, Settings
  pages/member/    MemberHome, MyTent, MealPass
  pages/Bhet.jsx   shared by admin and yatris
```

## Before going live (needs the backend)

- QR signing happens in the browser now (demo only); real signing must be on the server.
- Passwords / PINs are stored as plain text in localStorage; move them to the server with hashing.
- Camera scanning needs HTTPS (or localhost) on phones.
