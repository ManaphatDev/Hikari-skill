# Locale pack: Thai (th-TH)

Load when the product's audience reads Thai. Other markets get their own `locale-<code>.md` with the same headings.

## Typography [practice]
- Body line-height 1.5–1.7; headings ≥ 1.3. Thai stacks vowels and tone marks above and below the baseline; tight leading clips them, especially inside buttons, chips and inputs with fixed heights.
- No letter-spacing on Thai text.
- Thai has no spaces between words: never `word-break: break-all`; let the platform's line breaker work; allow two-line labels.
- Thai strings usually run longer than English: size buttons, tabs and table columns for the Thai string.
- Font choice:
  - Loopless (Noto Sans Thai, IBM Plex Sans Thai, Anuphan, LINE Seed Sans TH): modern; UI and headings.
  - Looped (Sarabun, Noto Sans Thai Looped, IBM Plex Sans Thai Looped): better in long text, small sizes, older users, formal documents. Sarabun descends from the government's National Fonts set.
  - Pick one family deliberately; pair with a Latin face only if the Thai family's Latin glyphs are weak.
- Web: subset Thai fonts with `unicode-range`; full families are large. Example stack: `"IBM Plex Sans Thai", system-ui, sans-serif`.

## Formats
- Dates: offer Buddhist Era (พ.ศ. = ค.ศ. + 543) where users expect it (government, documents, many consumer apps); keep one era per screen. Use `Intl.DateTimeFormat('th-TH', …)` / platform formatters, never string math.
- Digits: Arabic digits in apps; Thai digits only where a form or document requires them.
- Currency: "฿1,290" or "1,290 บาท"; pick one style per product; 0 or 2 decimals consistently.
- Phone: mobile numbers have 10 digits starting with 0 (display e.g. 081-234-5678); accept input with or without dashes.
- Address: province → district → sub-district with postal-code autofill; free-text line for house number, village, soi, road.
- Names: title (นาย/นาง/นางสาว or none) + first + last; don't force a title field unless legally required.

## Payments and integrations
- Expected methods: PromptPay QR (show amount, countdown, auto-detect payment), mobile-banking deep links, cards, e-wallets.
- LINE is a common sign-in, notification and support channel; consider LINE Login and LINE OA for messages.

## Privacy and consent
- Thailand's PDPA: explain purpose and get consent for personal data such as precise location, photos of people, and IDs; make consent revocable; show a visible indicator while location tracking is on.

## Copy
- Polite, plain Thai; avoid literal translations of English idioms.
- Buttons as verbs ("บันทึก", "ส่งคำขอ", "ชำระ ฿1,290"), not "ตกลง" for everything.
- Error messages say what to do ("กรอกเบอร์มือถือ 10 หลัก").
