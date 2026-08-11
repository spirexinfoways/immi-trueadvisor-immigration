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

| Variable | Required | Notes |
| --- | --- | --- |
| `SMTP_HOST` | yes | e.g. `smtp.gmail.com`, `smtp.zoho.com`, `mail.yourdomain.com` |
| `SMTP_PORT` | no | Defaults to `587` |
| `SMTP_SECURE` | no | Auto-detects: `true` for port 465, `false` otherwise |
| `SMTP_USER` | yes | Usually `info@immitrueadvisorimmigration.com` |
| `SMTP_PASS` | yes | Mailbox password, or an **App Password** for Google/Microsoft |
| `CONTACT_TO` | no | Where enquiries land. Defaults to `info@immitrueadvisorimmigration.com` |
| `CONTACT_FROM` | no | Envelope sender. Defaults to `SMTP_USER` |

> If your mailbox is on Google Workspace or Microsoft 365 with 2FA enabled, a normal
> password will be rejected — generate an **App Password** and use that as `SMTP_PASS`.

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
