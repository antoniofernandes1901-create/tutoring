# Antonio: booking page

A static booking page: courses, prices (GBP with local-currency estimates), teaching
times converted into the visitor's time zone, and a Cal.com booking calendar.

All settings are in **`config.js`**: prices, block discounts, availability, email,
phone, time zones, countries and your Cal.com username.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page content and layout |
| `styles.css` | Styling (colours match the videos) |
| `app.js` | Time zones, prices, booking steps, Cal.com embed |
| `config.js` | **Everything you edit** |
| `assets/` | Photo and icon |
| `tools/make_qr.py` | Makes the QR codes for the videos |

## 1. Set up Cal.com (about 15 minutes)

1. Sign up free at <https://cal.com> with your Gmail account. Choose a username (e.g. `antonio-tutor`).
2. **Settings → General:** time zone **Europe/London**.
3. **Availability:** edit the default schedule to match your teaching hours
   (weekdays 16:00–21:00, weekends 09:00–18:00). If you change these, update
   `availability` in `config.js` too, so the page's "Teaching times" grid matches.
4. **Apps:** install **Zoom** (sign in to link it), and connect **Google Calendar** so
   bookings can't clash with your own events.
5. **Event types:** create two, with these exact URL slugs:
   - **Intro call**: slug `intro-call`, 15 minutes.
   - **Lesson**: slug `lesson`, 60 minutes.
   For each one, under **Location**, add **Zoom Video** plus a second location for
   ClassIn: use whichever link/custom option Cal.com offers and label it
   "ClassIn (link sent by email)". With two locations added, students pick one when
   booking. Cal.com can't create ClassIn rooms, so send those links yourself.
   *Tip:* under **Limits**, set a minimum notice (e.g. 12 hours) and a 10-minute buffer.
6. In `config.js`, replace `YOUR-CAL-USERNAME` with your username.

Until step 6 is done, the page shows an **"Email to book"** button instead. It opens a
pre-filled email with the chosen lesson, course and the student's time zone.

## 2. Publish on GitHub Pages (about 10 minutes)

1. Sign up free at <https://github.com>.
2. Create a new **public** repository called `tutoring`.
3. Click **"uploading an existing file"** and drag in everything in this folder
   (`index.html`, `styles.css`, `app.js`, `config.js`, `assets/`, `tools/`, `README.md`).
   Commit.
4. Go to **Settings → Pages**: Source = *Deploy from a branch*, Branch = `main`, folder `/ (root)`. Save.
5. After a minute, the site is live at `https://<github-username>.github.io/tutoring/`.

To change something later, edit `config.js` on GitHub (pencil icon) and commit. The site updates within a minute.

## 3. Make the QR codes for the videos

```bash
pip install "qrcode[pil]"
python3 tools/make_qr.py https://<github-username>.github.io/tutoring/
```

This writes to `qr/`:
- `booking.png`: general link.
- `booking-ae.png`, `booking-sg.png`, … (one per country in `config.js`): these open the
  page with that country's time zone, currency and a "students in …" headline.

## Link options

| Link | Effect |
|---|---|
| `?c=ae` | Country preset: time zone, currency, headline |
| `?tz=Asia/Dubai` | Force a time zone |
| `?cur=EUR` | Force a currency |
| `?type=intro` / `single` / `block5` / `block10` | Preselect the booking type |
| `?course=alevel-chem` | Preselect a course (ids are in `config.js`) |

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000/?c=ae
```

## Notes

- Local-currency prices use live rates from open.er-api.com (free, no key), falling
  back to the approximate rates in `config.js`. Students are always invoiced in GBP.
- To add a country: add a line under `countries` (and its zone under `timeZoneGroups`
  if it's new), plus its currency under `fallbackRates`. Then re-run the QR script.
