const nodemailer = require('nodemailer');
const env = require('../config/env');

// ---------------------------------------------------------------------------
// Transporter — lazily created so startup doesn't fail when SMTP is missing
// ---------------------------------------------------------------------------

let _transporter = null;

function getTransporter() {
  if (_transporter) return _transporter;
  _transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
  return _transporter;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Decide whether to actually send email or just log to console.
 * In dev with OTP_PROVIDER=console (the default) we never hit a real SMTP server.
 */
function isConsoleDev() {
  return env.otp.provider === 'console' || !env.smtp.user;
}

async function sendMail({ to, subject, html }) {
  if (isConsoleDev()) {
    // eslint-disable-next-line no-console
    console.log(
      '\n========== [DEV EMAIL] ==========\n' +
        `To: ${to}\n` +
        `Subject: ${subject}\n` +
        '--- Body (HTML stripped) ---\n' +
        html.replace(/<[^>]+>/g, '') +
        '\n================================='
    );
    return;
  }

  await getTransporter().sendMail({
    from: env.smtp.from,
    to,
    subject,
    html,
  });
}

// ---------------------------------------------------------------------------
// Purpose labels
// ---------------------------------------------------------------------------

const PURPOSE_LABEL = {
  registration: 'Email Verification',
  login: 'Login',
  reset_password: 'Password Reset',
  delivery_handover: 'Delivery Handover',
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Send an OTP email.
 *
 * @param {string} to       Recipient email address
 * @param {string} code     Raw OTP code
 * @param {string} purpose  One of OTP_PURPOSE values
 */
async function sendOtpEmail(to, code, purpose) {
  const label = PURPOSE_LABEL[purpose] ?? 'Verification';
  const expiryMinutes = env.otp.expiryMinutes;

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head><meta charset="UTF-8"><title>${label} OTP</title></head>
    <body style="font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;">
      <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
        <tr>
          <td align="center">
            <table width="500" cellpadding="0" cellspacing="0"
              style="background:#ffffff;border-radius:12px;padding:40px;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
              <tr>
                <td align="center" style="padding-bottom:24px;">
                  <h1 style="color:#e23744;margin:0;font-size:28px;">Zomato Clone</h1>
                </td>
              </tr>
              <tr>
                <td>
                  <h2 style="color:#333;font-size:20px;margin:0 0 16px;">Your ${label} OTP</h2>
                  <p style="color:#555;font-size:15px;margin:0 0 24px;">
                    Use the one-time code below to complete your ${label.toLowerCase()}. 
                    It expires in <strong>${expiryMinutes} minutes</strong>.
                  </p>
                  <div style="text-align:center;margin:24px 0;">
                    <span style="display:inline-block;background:#f8f8f8;border:2px dashed #e23744;
                      border-radius:8px;padding:16px 40px;font-size:36px;font-weight:bold;
                      letter-spacing:12px;color:#e23744;">${code}</span>
                  </div>
                  <p style="color:#888;font-size:13px;margin:24px 0 0;">
                    If you did not request this, please ignore this email. 
                    Do not share this code with anyone.
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding-top:32px;border-top:1px solid #eee;text-align:center;">
                  <p style="color:#aaa;font-size:12px;margin:0;">
                    &copy; ${new Date().getFullYear()} Zomato Clone. All rights reserved.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  await sendMail({ to, subject: `[Zomato Clone] Your ${label} OTP: ${code}`, html });
}

/**
 * Send a password-reset OTP email (alias with reset-specific copy).
 * The reset flow still uses OTP (not a magic link), consistent with the OTP model.
 *
 * @param {string} to    Recipient email address
 * @param {string} code  Raw OTP code
 */
async function sendPasswordResetEmail(to, code) {
  await sendOtpEmail(to, code, 'reset_password');
}

module.exports = { sendOtpEmail, sendPasswordResetEmail };
