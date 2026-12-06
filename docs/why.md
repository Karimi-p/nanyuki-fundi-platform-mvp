# Why it is built this way

**The problem.** Finding a fundi in Nanyuki usually means asking around and hoping. The customer does not know if the person is skilled or honest, and the price is a surprise. A good fundi has no easy way to show they are trustworthy. Phase 1 tests one thing: will people book through a service that checks fundis for them?

**WhatsApp, not accounts.** People here already use WhatsApp for business. Asking a customer to create an account or install an app loses most of them. So the form does the typing for them and hands over to a WhatsApp chat, where a person confirms the booking. No logins for customers or fundis.

**Manual assignment on purpose.** Matching jobs to fundis by hand is slow, but at this stage it is how we learn: which jobs come in, which areas, what prices people accept, which fundis do good work. Automating before knowing that would lock in guesses.

**A Google Sheet as the database.** It costs nothing, anyone can read it, and it can be edited from a phone. The ops page is only a faster way to work with it. When job volume makes the sheet painful, that is the signal to move to a real database; the website only talks to it through one small module (`src/lib/sheet.ts`), so the switch stays contained.

**Trust is the product.** "Verified" only means something if it is specific, so the site states the policy: ID check, reference check, trial job. There are no ratings, testimonials, job counts or partner logos, because there is nothing real to show yet, and invented ones would undo the whole point. Prices are labelled as estimates, and the fundi agrees the final price before starting. Payment goes to the fundi by M-Pesa only after the work is done.

**Built for cheap phones and slow data.** Pages render on the server and ship very little JavaScript. Body text uses the phone's own font; only headings load one font file. Photos are shrunk on the phone before upload. Tap targets are large, inputs use 16px or bigger text so Android does not zoom, and the main button sits within thumb reach. Kiswahili and English are both first-class.

**What Phase 2 might add**, once Phase 1 shows demand: fundi profiles with real reviews from completed jobs, M-Pesa confirmation tracking, automatic WhatsApp notifications, and a proper database.
