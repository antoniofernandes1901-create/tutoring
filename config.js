/*
 * ─────────────────────────────────────────────────────────────
 *  SITE SETTINGS: everything you are likely to change is here.
 * ─────────────────────────────────────────────────────────────
 */
window.SITE_CONFIG = {
  tutorName: "Antonio",
  email: "antoniofernandes1901@gmail.com",
  phone: "+44 7305 182752",

  /* Cal.com: replace with your username once you have signed up
     (your booking link will be https://cal.com/<username>).
     While this still says YOUR-CAL-USERNAME, the page shows an
     "email to book" fallback instead of the calendar. */
  calUsername: "antonio-o9pwzi",
  calEvents: {
    intro:  "intro-call",      // free 15-minute intro call
    lesson: "lesson",          // 60-minute lesson (GCSE or A level)
  },
  brandColor: "#1b3358",

  /* Prices are charged in GBP. */
  prices: {
    gcse:   30,
    alevel: 45,
  },
  blocks: [
    { lessons: 5,  discount: 0.05 },
    { lessons: 10, discount: 0.10 },
  ],

  courses: [
    { id: "gcse-maths",     level: "gcse",   name: "GCSE Maths",            board: "Pearson Edexcel 1MA1", detail: "Foundation & Higher · 574 slides · 185 worked examples · 122 practice sets" },
    { id: "gcse-chem",      level: "gcse",   name: "GCSE Chemistry",        board: "AQA 8462",             detail: "Foundation & Higher · 630 slides · 198 worked examples · 8 required practicals" },
    { id: "alevel-maths",   level: "alevel", name: "A level Maths",         board: "Pearson Edexcel 9MA0", detail: "Pure, Statistics & Mechanics · 490 slides · 174 worked examples" },
    { id: "alevel-further", level: "alevel", name: "A level Further Maths", board: "Pearson Edexcel 9FM0", detail: "Core Pure & all 8 options · 881 slides · 341 worked examples" },
    { id: "alevel-chem",    level: "alevel", name: "A level Chemistry",     board: "AQA 7405",             detail: "Physical, Inorganic & Organic · 743 slides · 205 worked examples · 12 required practicals" },
  ],

  /* Teaching hours in UK time (Europe/London). Shown converted into
     the visitor's time zone. Actual bookable slots come from Cal.com. */
  availability: {
    timeZone: "Europe/London",
    weekdays: { from: "16:00", to: "21:00" },   // Mon–Fri
    weekends: { from: "09:00", to: "18:00" },   // Sat–Sun
  },

  platforms: ["Zoom", "ClassIn"],

  /* Country landing links: yoursite/?c=ae opens with Dubai time + AED.
     Used for the per-country video QR codes. */
  countries: {
    gb: { name: "the UK",         tz: "Europe/London",    currency: "GBP" },
    ie: { name: "Ireland",        tz: "Europe/Dublin",    currency: "EUR" },
    pt: { name: "Portugal",       tz: "Europe/Lisbon",    currency: "EUR" },
    es: { name: "Spain",          tz: "Europe/Madrid",    currency: "EUR" },
    fr: { name: "France",         tz: "Europe/Paris",     currency: "EUR" },
    nl: { name: "the Netherlands",tz: "Europe/Amsterdam", currency: "EUR" },
    be: { name: "Belgium",        tz: "Europe/Brussels",  currency: "EUR" },
    de: { name: "Germany",        tz: "Europe/Berlin",    currency: "EUR" },
    ch: { name: "Switzerland",    tz: "Europe/Zurich",    currency: "CHF" },
    it: { name: "Italy",          tz: "Europe/Rome",      currency: "EUR" },
    pl: { name: "Poland",         tz: "Europe/Warsaw",    currency: "PLN" },
    gr: { name: "Greece",         tz: "Europe/Athens",    currency: "EUR" },
    cy: { name: "Cyprus",         tz: "Asia/Nicosia",     currency: "EUR" },
    tr: { name: "Türkiye",        tz: "Europe/Istanbul",  currency: "TRY" },
    ae: { name: "the UAE",        tz: "Asia/Dubai",       currency: "AED" },
    qa: { name: "Qatar",          tz: "Asia/Qatar",       currency: "QAR" },
    sa: { name: "Saudi Arabia",   tz: "Asia/Riyadh",      currency: "SAR" },
    kw: { name: "Kuwait",         tz: "Asia/Kuwait",      currency: "KWD" },
    bh: { name: "Bahrain",        tz: "Asia/Bahrain",     currency: "BHD" },
    om: { name: "Oman",           tz: "Asia/Muscat",      currency: "OMR" },
    jo: { name: "Jordan",         tz: "Asia/Amman",       currency: "JOD" },
    eg: { name: "Egypt",          tz: "Africa/Cairo",     currency: "EGP" },
    pk: { name: "Pakistan",       tz: "Asia/Karachi",     currency: "PKR" },
    in: { name: "India",          tz: "Asia/Kolkata",     currency: "INR" },
    bd: { name: "Bangladesh",     tz: "Asia/Dhaka",       currency: "BDT" },
    lk: { name: "Sri Lanka",      tz: "Asia/Colombo",     currency: "LKR" },
    th: { name: "Thailand",       tz: "Asia/Bangkok",     currency: "THB" },
    vn: { name: "Vietnam",        tz: "Asia/Ho_Chi_Minh", currency: "VND" },
    my: { name: "Malaysia",       tz: "Asia/Kuala_Lumpur",currency: "MYR" },
    sg: { name: "Singapore",      tz: "Asia/Singapore",   currency: "SGD" },
    id: { name: "Indonesia",      tz: "Asia/Jakarta",     currency: "IDR" },
    ph: { name: "the Philippines",tz: "Asia/Manila",      currency: "PHP" },
    hk: { name: "Hong Kong",      tz: "Asia/Hong_Kong",   currency: "HKD" },
    cn: { name: "China",          tz: "Asia/Shanghai",    currency: "CNY" },
    tw: { name: "Taiwan",         tz: "Asia/Taipei",      currency: "TWD" },
    kr: { name: "South Korea",    tz: "Asia/Seoul",       currency: "KRW" },
    jp: { name: "Japan",          tz: "Asia/Tokyo",       currency: "JPY" },
  },

  /* Time-zone picker, grouped by region. Any other IANA zone can be
     chosen from "All time zones". */
  timeZoneGroups: [
    { region: "Europe", zones: [
      ["Europe/London", "London"], ["Europe/Dublin", "Dublin"], ["Europe/Lisbon", "Lisbon"],
      ["Europe/Madrid", "Madrid"], ["Europe/Paris", "Paris"], ["Europe/Amsterdam", "Amsterdam"],
      ["Europe/Brussels", "Brussels"], ["Europe/Berlin", "Berlin"], ["Europe/Zurich", "Zurich"],
      ["Europe/Rome", "Rome"], ["Europe/Warsaw", "Warsaw"], ["Europe/Athens", "Athens"],
      ["Asia/Nicosia", "Nicosia"], ["Europe/Istanbul", "Istanbul"],
    ]},
    { region: "Middle East", zones: [
      ["Asia/Dubai", "Dubai / Abu Dhabi"], ["Asia/Qatar", "Doha"], ["Asia/Riyadh", "Riyadh / Jeddah"],
      ["Asia/Kuwait", "Kuwait City"], ["Asia/Bahrain", "Manama"], ["Asia/Muscat", "Muscat"],
      ["Asia/Amman", "Amman"], ["Africa/Cairo", "Cairo"],
    ]},
    { region: "Asia", zones: [
      ["Asia/Karachi", "Karachi / Lahore"], ["Asia/Kolkata", "Mumbai / Delhi"], ["Asia/Colombo", "Colombo"],
      ["Asia/Dhaka", "Dhaka"], ["Asia/Bangkok", "Bangkok"], ["Asia/Ho_Chi_Minh", "Ho Chi Minh City"],
      ["Asia/Jakarta", "Jakarta"], ["Asia/Kuala_Lumpur", "Kuala Lumpur"], ["Asia/Singapore", "Singapore"],
      ["Asia/Manila", "Manila"], ["Asia/Hong_Kong", "Hong Kong"], ["Asia/Shanghai", "Beijing / Shanghai"],
      ["Asia/Taipei", "Taipei"], ["Asia/Seoul", "Seoul"], ["Asia/Tokyo", "Tokyo"],
    ]},
  ],

  /* Currency estimates. Live rates are fetched when the page loads;
     these approximate fallback rates (1 GBP = x) are used if that fails. */
  fallbackRates: {
    GBP: 1, EUR: 1.16, CHF: 1.07, PLN: 4.9, TRY: 56, USD: 1.34,
    AED: 4.9, QAR: 4.9, SAR: 5.0, KWD: 0.41, BHD: 0.5, OMR: 0.51, JOD: 0.95, EGP: 64,
    PKR: 377, INR: 118, BDT: 163, LKR: 403, THB: 43, VND: 35000, MYR: 5.6, SGD: 1.73,
    IDR: 22000, PHP: 78, HKD: 10.4, CNY: 9.5, TWD: 42, KRW: 1950, JPY: 205,
  },
};
