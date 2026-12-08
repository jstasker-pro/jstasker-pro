# JS TASKER PRO

Task marketplace: buyers create tasks, workers submit screenshot proof, buyers approve or reject.
Free stack: Firebase Auth + Firestore, hosted on GitHub Pages. No server code.

## Files
- `index.html` - the public app
- `admin.html` - private admin panel (RENAME it to a secret name only you know, e.g. `panel-7x92k.html`)
- `reset.html` - the "set a new password" page (use its link as the Action URL in Firebase > Authentication > Templates)
- `firebase-config.js` - your Firebase web config
- `firestore.rules` - copy into Firebase > Firestore > Rules (the admin email is inside the file)
- `style.css`, `core.js`, `user.js`, `admin.js`, `backend-firebase.js` - app code
- `sw.js`, `manifest.json`, icons - makes the site installable (the service worker never caches)
- `bot/bot.js` and `.github/workflows/*.yml` - free Telegram alerts and a daily backup (GitHub Actions)

## How accounts work
- Users sign up with their own **Gmail** and must open the verification link before they can use the app.
- The profile, JS ID and device counter are created only after the Gmail is verified (also enforced by the rules).
- Forgot password: the login page sends a reset link to the Gmail.
- The public name is "User" + part of the JS ID. It can be changed in Profile and Security. The Gmail is never shown to other users.

## Setup (once)
1. Firebase console: create a project, add a Web app, copy the config into `firebase-config.js`.
2. Authentication > Sign-in method: enable **Email/Password**. Add your admin (real email + password) in Authentication > Users.
3. Authentication > Settings > Authorized domains: make sure `your-name.github.io` is listed.
4. Firestore Database: create (production mode).
5. Firestore > Rules: paste `firestore.rules`, check the admin email, Publish.
6. Upload every file to a public GitHub repo and enable Pages. Rename `admin.html` to your secret name.
7. Open the secret admin page and sign in. Settings are created automatically. Open **Setup Guide** and press **Start numbering** to choose the first JS ID.
8. In **Settings > Methods** replace the placeholder wallet numbers with your real ones.
9. In **Settings > Landing** add your Telegram, Facebook, X and YouTube links (buttons show only when a link is set).

## Telegram alerts and daily backup (optional, free)
Follow **Admin > Setup Guide > Telegram alerts + daily backup**. You need 5 GitHub secrets:
`FB_API_KEY`, `BOT_EMAIL`, `BOT_PASSWORD`, `TG_TOKEN`, `TG_CHAT`.
GitHub pauses scheduled workflows after 60 days with no repo changes. Open Actions and press Enable if that happens.

## Default rules (all editable in Admin > Settings)
Deposit fee 1% - Task creation fee 5% - Worker commission 2% - Withdraw fee 10% - Referral 10% lifetime
Minimum price per worker: 1 screenshot $0.01 - 2 screenshots $0.02 - 3 screenshots $0.03

## Before launch checklist
- Delete test accounts and test data (Firestore users and related documents, and the users in Firebase Authentication).
- In the Firestore Rules change `function legacyOk() { return true; }` to `return false;` (blocks old username-only test accounts).
- Keep the referral commission lower than the task fee + worker commission + withdraw fee, so users cannot profit from referring themselves.
- Turn on admin Google sign-in with 2-Step Verification, test it, then remove the `password` line inside `ADMIN()` in the rules and Publish.
- Add your real social links and wallet numbers.
- Read the Terms, Privacy, FAQ and Refund pages (Admin > Settings > Pages) and make them match your real policy and local law.
- Make a test deposit, task, proof, approval and withdraw with small amounts.

## Notes
- Money is protected by Firestore Security Rules (no server). Rules block balance tampering, but for large volume move credits behind a server.
- Auto-pay, auto-refund and Settle run when someone's app is open (the admin opens the panel daily).
- Proof screenshots are stored inside Firestore documents (small, compressed). Approved proofs are cleared when the worker is paid.
- Slow or no internet: the app shows a "No internet connection" bar, a "Slow connection" message after 12 seconds and a Reload button instead of loading forever.
