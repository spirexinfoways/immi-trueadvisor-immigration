import nodemailer from 'nodemailer'

const {
  SMTP_HOST,
  SMTP_PORT = '587',
  SMTP_SECURE,
  SMTP_USER,
  SMTP_PASS,
  CONTACT_TO,
  CONTACT_FROM,
} = process.env

// The mailbox the site sends to, and the mailbox it authenticates as.
// FROM must stay on our own domain so SPF/DKIM pass; the visitor goes in Reply-To.
const toAddress = CONTACT_TO || 'info@immitrueadvisorimmigration.com'
const fromAddress = CONTACT_FROM || SMTP_USER

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

// Keeps header-injection out of the Subject / Reply-To lines.
const singleLine = (value, max = 200) =>
  String(value ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max)

const readBody = async (req) => {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body)
    } catch {
      return {}
    }
  }
  // Fallback for runtimes that do not pre-parse the body.
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  if (!chunks.length) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    return {}
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.error('Contact form: SMTP environment variables are not configured')
    return res.status(500).json({
      ok: false,
      error: 'Email is not configured on the server. Please email us directly.',
    })
  }

  const body = await readBody(req)

  // Hidden field real visitors never fill in — bots do. Accept and drop silently.
  if (singleLine(body.company)) return res.status(200).json({ ok: true })

  const type = body.type === 'newsletter' ? 'newsletter' : 'contact'
  const firstName = singleLine(body.firstName, 80)
  const lastName = singleLine(body.lastName, 80)
  const email = singleLine(body.email, 160).toLowerCase()
  const subject = singleLine(body.subject, 160)
  const message = String(body.message ?? '').trim().slice(0, 5000)

  const errors = {}
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.'

  if (type === 'contact') {
    if (!firstName) errors.firstName = 'First name is required.'
    if (!message) errors.message = 'Please tell us how we can help.'
  }

  if (Object.keys(errors).length) {
    return res.status(400).json({ ok: false, error: 'Please check the form.', errors })
  }

  const fullName = [firstName, lastName].filter(Boolean).join(' ')

  const mailSubject =
    type === 'newsletter'
      ? `Newsletter subscription — ${email}`
      : `Website enquiry${subject ? `: ${subject}` : ''} — ${fullName || email}`

  const rows =
    type === 'newsletter'
      ? [['Email', email], ['Source', 'Footer newsletter signup']]
      : [
          ['Name', fullName || '—'],
          ['Email', email],
          ['Subject', subject || '—'],
        ]

  const textBody = [
    ...rows.map(([label, value]) => `${label}: ${value}`),
    ...(message ? ['', 'Message:', message] : []),
  ].join('\n')

  const htmlBody = `
    <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1f2937;line-height:1.6">
      <h2 style="color:#0a1e5e;margin:0 0 16px">
        ${type === 'newsletter' ? 'New newsletter subscription' : 'New website enquiry'}
      </h2>
      <table cellpadding="6" cellspacing="0" style="border-collapse:collapse">
        ${rows
          .map(
            ([label, value]) =>
              `<tr><td style="font-weight:bold;color:#0a1e5e;vertical-align:top">${label}</td><td>${escapeHtml(value)}</td></tr>`,
          )
          .join('')}
      </table>
      ${
        message
          ? `<h3 style="color:#0a1e5e;margin:20px 0 8px">Message</h3>
             <p style="white-space:pre-wrap;margin:0">${escapeHtml(message)}</p>`
          : ''
      }
    </div>
  `

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      // Port 465 is implicit TLS; 587 upgrades via STARTTLS.
      secure: SMTP_SECURE ? SMTP_SECURE === 'true' : Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })

    await transporter.sendMail({
      from: `"Immi True Advisor Website" <${fromAddress}>`,
      to: toAddress,
      replyTo: fullName ? `"${fullName.replace(/"/g, '')}" <${email}>` : email,
      subject: mailSubject,
      text: textBody,
      html: htmlBody,
    })

    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error('Contact form: failed to send mail', err)
    return res.status(502).json({
      ok: false,
      error: 'We could not send your message right now. Please try again or email us directly.',
    })
  }
}
