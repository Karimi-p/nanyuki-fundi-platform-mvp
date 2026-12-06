# Nanyuki Fundi Platform (Phase 1 MVP)

A mobile-first website where people in Nanyuki can request a verified fundi for TV mounting, plumbing, electrical work, and internet or TV setup (Wi-Fi, DStv/GOtv, Starlink). Requests open a ready-to-send WhatsApp message to the business and are logged in a Google Sheet. Jobs are assigned by hand from a small passphrase-protected ops page.

Why it is built this way: see [docs/why.md](docs/why.md).

## What is in it

| Path | What it does |
| --- | --- |
| `/en`, `/sw` | Home page in English or Kiswahili: services, price guide, how booking works, what "verified" means, areas, FAQ. `/` redirects by browser language. |
| `/[lang]/services/[slug]` | One page per service with what is included, what to have ready, and the price guide. |
| `/[lang]/book` | Booking request form. Saves the job to the sheet and opens WhatsApp with the request filled in. |
| `/[lang]/join` | "Become a fundi" application form. Saves to a separate sheet tab. |
| `/ops` | Jobs list for manual assignment: update status, assigned fundi, price, paid; send the job to the fundi on WhatsApp. |
| `apps-script/Code.gs` | The Google Apps Script that turns a Google Sheet into the backend. |
| `src/config/site.ts` | **The one file to edit**: WhatsApp number, prices, areas, reply hours. |

## Before going live: fill in `src/config/site.ts`

1. `whatsappNumber`: the business WhatsApp number, digits only, e.g. `"254712345678"`. While it is empty, WhatsApp buttons are hidden and bookings only go to the sheet.
2. `prices`: replace each `fromKes: null` with an amount, e.g. `fromKes: 1500` shows "from KES 1,500". `null` shows "Price on request". All prices are labelled as estimates on the site.
3. `areas`: add, remove or reorder areas. The booking form and the areas list both use it.
4. `hours`: when you answer WhatsApp, in English and Kiswahili.

Also read through the copy in `src/lib/i18n/en.ts` and `sw.ts`. In particular, confirm you are happy to commit to the verification policy (ID check, reference check, trial job), the EPRA licence rule for electrical wiring, and the FAQ answers about visit fees and follow-ups. Have a native speaker check the Kiswahili.

## Run it locally

Needs Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # fill in what you have; everything is optional for a first look
npm run dev                  # http://localhost:3000
```

## Connect the Google Sheet

The sheet is the database. The website talks to it through an Apps Script web app, using a shared secret so nobody else can write to it or read it.

1. **Create the sheet.** In Google Drive, create a new Google Sheet, e.g. "Nanyuki Fundi jobs". Use the Google account that should own the data.
2. **Add the script.** In the sheet: Extensions > Apps Script. Delete the sample code, paste in all of `apps-script/Code.gs`, and save.
3. **Create the tabs.** In the Apps Script editor, choose the `setup` function in the toolbar and click Run. Approve the permissions (it needs Sheets, and Drive for job photos). This creates the **Jobs** and **Fundi applications** tabs, headers, and status dropdowns.
4. **Set the secret.** Generate a long random string (`openssl rand -base64 32`, or a password manager; at least 24 characters). In Apps Script: Project Settings (gear icon) > Script properties > Add property: `SHARED_SECRET` = that string.
5. **(Optional) Photo folder.** Job photos go to a private Drive folder called "Nanyuki Fundi job photos", created on first upload. To use your own folder, add a `PHOTO_FOLDER_ID` script property with the folder ID from its URL.
6. **Deploy.** Deploy > New deployment > type **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   Click Deploy and copy the **Web app URL** (ends in `/exec`).
   "Anyone" is needed so the website can reach it without a Google login; every request without the right secret is refused, and GET requests return no data.
7. **Configure the website.** Set these environment variables (in `.env.local` locally, and in your host's settings in production):
   - `SHEET_ENDPOINT_URL` = the Web app URL
   - `SHEET_SHARED_SECRET` = the same secret as step 4
8. **Check it.** Submit a test booking. A row appears at the top of the Jobs tab. Open `/ops` and you should see it.

When you change `Code.gs` later, use Deploy > Manage deployments > Edit > Version: New version, so the URL stays the same.

### Sheet columns

**Jobs**: Job ID, Timestamp, Customer, Phone, Service, Area, When, Description, Status, Assigned fundi, Price (KES), Paid, Photo, Language.
Status is one of New, Confirmed, Assigned, Done, Cancelled. Paid is Yes or No. New jobs are inserted at the top.

**Fundi applications**: Application ID, Timestamp, Name, Phone, Trades, Area, Experience (years), Has national ID, Reference, Notes, Status.

You can edit any cell directly in the sheet; the ops page reads whatever is there.

### If the sheet is not connected

The site keeps working. A booking still opens WhatsApp with the full request and a job reference, so nothing is lost. A fundi application shows a "send on WhatsApp" button instead. If neither the sheet nor the WhatsApp number is set, the form shows an error instead of pretending it worked.

## The ops page

Set `OPS_PASSPHRASE` (at least 12 characters) and open `/ops`. After logging in you get a 12-hour session cookie. Changing the passphrase logs everyone out.

For each job you can set the status, assigned fundi, price and paid. Type the fundi as name plus phone, e.g. `Otieno 0712 345 678`; the **Send to fundi on WhatsApp** button then opens a chat with that fundi containing the job details (in Kiswahili and English) and the customer's phone number.

## Deploy

Any Node.js host that runs Next.js works. On Vercel: import the repository, add the environment variables from `.env.example`, and deploy. No database or other services are needed.

## Tests

```bash
npm test            # unit tests: validation, phone numbers, WhatsApp message builders, rate limit, ops sessions
npx playwright install chromium   # once
npm run test:e2e    # builds, starts the app and runs browser smoke tests
```

The browser tests check the booking flow end to end (the WhatsApp page is stubbed), the fundi application, the ops login, the language switch, 404s, CSP errors in the console, and that no page overflows horizontally at 320, 360, 390, 768 and 1280 px wide. Set `SCREENSHOTS=some/folder` to save full-page screenshots of each.
To use an already installed Chrome instead of downloading one, set `PW_CHROME_PATH=/path/to/chrome`.

## Security notes

- The sheet URL and secret live only on the server. The browser talks to Next.js server actions, never to Google directly.
- Every form is validated on the server with zod. Text going into the sheet is length-capped and protected against formula injection (`=`, `+`, `-`, `@` at the start).
- Forms have a hidden honeypot field and a per-IP rate limit (bookings 5 per 10 minutes, applications 3 per hour, ops logins 5 per 15 minutes). The limit is kept in memory per server instance: fine for this stage, and easy to move to a shared store later.
- Photos are shrunk in the browser, checked by their actual file bytes on the server (JPEG, PNG or WebP, max 1.5 MB), and stored in a private Drive folder.
- Strict security headers on every response: a nonce-based Content-Security-Policy, HSTS, `X-Frame-Options: DENY`, `nosniff`, a strict referrer policy and a locked-down Permissions-Policy.
- The ops passphrase is compared in constant time; the session cookie is HMAC-signed, `HttpOnly`, `SameSite=Strict` and scoped to `/ops`.

## Fonts

Headings use Archivo (SIL Open Font License, see `src/fonts/OFL.txt`), self-hosted. Body text uses the phone's system font, so nothing extra downloads for it.
