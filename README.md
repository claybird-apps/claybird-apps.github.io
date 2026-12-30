<p align="center">
  <img src="brand/claybird-mark-full-192.png" alt="Claybird" width="96" height="96">
</p>

<h1 align="center">Claybird</h1>

<p align="center">
  An independent app studio in Hyderabad, making calm, offline-first apps.<br>
  <a href="https://claybird-apps.github.io/">Website</a> ·
  <a href="https://claybird-apps.github.io/sms-space/privacy.html">SMS Space Privacy Policy</a> ·
  <a href="mailto:claybird.apps@gmail.com">claybird.apps@gmail.com</a>
</p>

---

## SMS Space

<img src="assets/sms-space-icon.png" alt="SMS Space app icon" width="64" height="64" align="right">

**A calm, 100% offline SMS organizer and on-device expense tracker for Android, made for India.**

- **Zero internet permission.** The app cannot go online, so your messages never leave your phone unless you send, share or export them yourself.
- **No servers, ads, analytics or trackers.** Claybird never collects, sees or sells your data.
- **Built for India's DPDP Act, 2023 and DPDP Rules, 2025.** Clear consent, easy withdrawal and one-tap erase.

| | |
| :--- | :--- |
| **Smart Inbox and OTPs** | Sorts SMS into Personal, OTP, Finance, Offers and Services (Bills, Subscriptions, Travel, Bookings, Orders, Govt and Account). OTPs copy in one tap and are marked sensitive, so keyboards and clipboard previews hide them. |
| **Offline finance** | Bank SMS become a monthly ledger with categories, a budget and Auto-Pays. Export a PDF report, a 3-sheet Excel workbook or CSV. |
| **TRAI DLT decoder and Scam Guard** | Reads sender headers and warns about look-alike links, `.apk` downloads and private numbers that write like a bank. |
| **A full SMS app** | Picture and group messages (through Android's own MMS service), scheduled sending, reminders and search. |
| **Hidden Vault and App Lock** | Private threads behind your fingerprint or screen lock. |
| **Encrypted backups** | `.smsbak` files encrypted with AES-256-GCM and your own passphrase, made by hand or automatically. |

| Where | Status |
| :--- | :--- |
| **Google Play** | Coming soon |
| **GitHub Releases** | Signed APKs will be published on the [Releases page](https://github.com/claybird-apps/claybird-apps.github.io/releases) |

Only install SMS Space from Google Play or from this repository's Releases page.

## This repository

This repository holds only the Claybird website, legal pages and release downloads. It contains no app source code.

| Path | What it is |
| :--- | :--- |
| `src/` | The studio site (Vite, React, TypeScript, Tailwind CSS, Motion). App names, links and statuses live in `src/data/studio.ts`. |
| `sms-space/privacy.html` | The SMS Space Privacy Policy. Plain static HTML, readable without JavaScript. |
| `sms-space/feedback.html` | The feedback form. It sends to our own Google Apps Script, with up to three screenshots redrawn in the browser, and has an email way out if that fails. |
| `feedback-script/` | That script, and how to set it up. Not part of the published site. |
| `brand/` | Official Claybird logo files and self-hosted fonts (SIL Open Font License). |
| `404.html` | Branded not-found page. |

```bash
npm ci
npm run dev     # local preview at http://localhost:5173/
npm run build   # production build in dist/
```

Every push to `main` builds the site and publishes it with GitHub Pages (`.github/workflows/deploy-pages.yml`). The site has no cookies, analytics or ad scripts, and loads nothing from other servers. The feedback form sends what you write to Google Apps Script when you press Send.

## Contact

Questions, feedback, privacy requests or grievances: **[claybird.apps@gmail.com](mailto:claybird.apps@gmail.com)**

<sub>© 2026 Claybird. All rights reserved.</sub>
