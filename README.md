# Immi True Advisor Immigration

React + Vite marketing site, deployed on Vercel.

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
```

## Contact form / email enquiries

Submissions from the **Contact page form** and the **footer newsletter signup** are
POSTed to `/api/contact` (`api/contact.js`), a Vercel serverless function that relays
them by SMTP to **info@immitrueadvisorimmigration.com**.

The message is sent *from* the company mailbox (so SPF/DKIM pass) with the visitor's
address in `Reply-To` — hitting Reply in the inbox replies straight to the enquirer.

### Required environment variables

Copy `.env.example` to `.env.local` for local dev, and add the same keys under
**Vercel → Project → Settings → Environment Variables** for Preview and Production.

| Variable | Required | Value |
| --- | --- | --- |
| `SMTP_HOST` | yes | `smtp.zoho.com` — see data centre note below |
| `SMTP_PORT` | no | `465` (implicit SSL) or `587` (STARTTLS). Defaults to `587` |
| `SMTP_SECURE` | no | Auto-detects: `true` for port 465, `false` otherwise |
| `SMTP_USER` | yes | `info@immitrueadvisorimmigration.com` (full address, not a username) |
| `SMTP_PASS` | yes | Zoho **application-specific password** — see below |
| `CONTACT_TO` | no | Where enquiries land. Defaults to `info@immitrueadvisorimmigration.com` |
| `CONTACT_FROM` | no | Envelope sender. Defaults to `SMTP_USER` |

### Zoho Mail specifics

The mailbox is hosted on Zoho Mail. Three things commonly go wrong:

1. **Match the data centre.** Zoho runs regional data centres and each has its own SMTP
   host. Check which one you sign in at and use the matching host — the wrong one
   rejects perfectly valid credentials:

   | Region | Sign-in | SMTP host |
   | --- | --- | --- |
   | US | mail.zoho.com | `smtp.zoho.com` |
   | Canada | mail.zoho.ca | `smtp.zoho.ca` |
   | Europe | mail.zoho.eu | `smtp.zoho.eu` |
   | India | mail.zoho.in | `smtp.zoho.in` |
   | Australia | mail.zoho.com.au | `smtp.zoho.com.au` |

2. **Use an app password, not the account password.** With two-factor auth on, Zoho
   rejects the normal password over SMTP. Generate one under
   *Zoho Mail → My Account → Security → App Passwords* and use it as `SMTP_PASS`.

3. **SMTP access needs a paid plan.** Zoho's free plan restricts external
   IMAP/POP/SMTP access, so authentication fails regardless of credentials. Confirm
   the account is on a paid plan (Mail Lite or higher) and that IMAP/SMTP access is
   enabled in the mail settings.

Never commit real credentials: `.env` and `.env.*` are gitignored (except `.env.example`).

### Verifying it works

`npm run dev` serves `/api/contact` too (via a dev-only Vite plugin in
`vite.config.js`), so the form can be tested locally exactly as it behaves in
production. With `.env.local` filled in:

```bash
curl -X POST http://localhost:5173/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"type":"contact","firstName":"Test","email":"you@example.com","message":"Hello"}'
# -> {"ok":true}
```

### Notes

- `vercel.json` excludes `/api/*` from the SPA catch-all rewrite, otherwise the
  function would be swallowed by `index.html`.
- The form includes a hidden `company` honeypot field; submissions that fill it in are
  accepted with a 200 and silently discarded.
- Input is length-capped, HTML-escaped in the email body, and stripped of CRLF in
  header fields to prevent SMTP header injection.
