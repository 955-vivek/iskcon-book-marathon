// @ts-nocheck
// Supabase Edge Function (Deno runtime). @ts-nocheck silences local Node/VS Code
// TypeScript warnings for `Deno` globals and `npm:` specifiers.
import { createClient } from 'npm:@supabase/supabase-js@2';
import nodemailer from 'npm:nodemailer@6.9.16';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function detectEdition(booksQuantity, contributionAmount) {
  const qty = Number(booksQuantity);
  const amt = Number(contributionAmount);
  if (qty > 0 && amt > 0) {
    const perBook = amt / qty;
    if (Math.abs(perBook - 200) < 0.01) return 'Hindi Edition';
    if (Math.abs(perBook - 250) < 0.01) return 'English Edition';
  }
  return 'Bhagavad Gita';
}

function buildConfirmationHtml({
  fullName,
  booksQuantity,
  edition,
  contributionAmount,
}) {
  const safeName = escapeHtml(fullName);
  const safeEdition = escapeHtml(edition);
  const qty = Number(booksQuantity);
  const bookLabel = qty === 1 ? 'Bhagavad Gita' : 'Bhagavad Gitas';
  const formattedAmount = `\u20B9${Number(contributionAmount).toLocaleString('en-IN')}`;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Bhagavad Gita Sponsorship Confirmation</title>
  </head>
  <body style="margin:0;padding:24px 12px;background-color:#FFF4E2;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#3D2A22;">
    <div style="max-width:560px;margin:0 auto;background-color:#FFFDF8;border:1.5px solid #C9A66B;border-radius:14px;overflow:hidden;">
      <div style="background-color:#6D2F24;padding:22px 24px;text-align:center;">
        <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:#F4D99B;">
          ISKCON Book Distribution Marathon
        </p>
        <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.25;color:#FFFDF8;">
          Sponsorship Confirmation
        </h1>
      </div>

      <div style="padding:24px;">
        <p style="margin:0 0 14px;font-size:15px;line-height:1.6;">
          Hare Krishna <strong>${safeName}</strong>,
        </p>
        <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:#59483D;">
          Thank you for your generous offering. Your sponsorship for the
          ISKCON Book Distribution Marathon has been verified by our team.
        </p>

        <div style="background-color:#FFF4E2;border:1px solid #C9A66B;border-radius:10px;padding:16px 18px;margin-bottom:20px;">
          <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#B86B1D;">
            Sponsorship Summary
          </p>
          <p style="margin:4px 0;font-size:14px;color:#3D2A22;">
            <strong>Edition:</strong> <span style="color:#6D2F24;">${safeEdition}</span>
          </p>
          <p style="margin:4px 0;font-size:14px;color:#3D2A22;">
            <strong>Quantity:</strong> <span style="color:#6D2A22;">${qty} ${bookLabel}</span>
          </p>
          <p style="margin:4px 0 0;font-size:14px;color:#3D2A22;">
            <strong>Contribution:</strong> <strong style="color:#B86B1D;">${formattedAmount}</strong>
          </p>
        </div>

        <p style="margin:0 0 18px;font-size:14px;line-height:1.65;color:#59483D;">
          Your support helps share the timeless wisdom of the Bhagavad Gita with more people.
        </p>

        <p style="margin:0;font-size:15px;line-height:1.6;color:#6D2F24;">
          With gratitude,<br />
          <strong>Hare Krishna</strong><br />
          <span style="font-size:13px;color:#59483D;">ISKCON Book Distribution Marathon Team</span>
        </p>
      </div>
    </div>
  </body>
</html>`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const brevoHost = String(Deno.env.get('BREVO_SMTP_HOST') || '').trim();
  const brevoPortRaw = String(Deno.env.get('BREVO_SMTP_PORT') || '').trim();
  const brevoPort = Number(brevoPortRaw);
  const brevoLogin = String(Deno.env.get('BREVO_SMTP_LOGIN') || '').trim();
  const brevoKey = String(Deno.env.get('BREVO_SMTP_KEY') || '').trim();
  const brevoFromEmail = String(Deno.env.get('BREVO_FROM_EMAIL') || '').trim();
  const gmailUser = String(Deno.env.get('GMAIL_USER') || '').trim();

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse({ error: 'Server Supabase configuration missing.' }, 500);
  }

  const authHeader = req.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return jsonResponse({ error: 'Authentication required.' }, 401);
  }

  // 1. Verify caller is an authenticated admin
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData?.user) {
    return jsonResponse({ error: 'Invalid or expired session.' }, 401);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data: adminRow, error: adminError } = await adminClient
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userData.user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    return jsonResponse({ error: 'Admin access required.' }, 403);
  }

  // 2. Parse sponsorshipId
  let sponsorshipId = '';
  try {
    const payload = await req.json();
    sponsorshipId = String(payload?.sponsorshipId || '').trim();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400);
  }

  if (!sponsorshipId) {
    return jsonResponse({ error: 'sponsorshipId is required.' }, 400);
  }

  // 3. Load sponsorship record
  const { data: record, error: fetchError } = await adminClient
    .from('sponsorships')
    .select(
      'id, full_name, email, books_quantity, contribution_amount, status, email_status, email_sent_at'
    )
    .eq('id', sponsorshipId)
    .maybeSingle();

  if (fetchError || !record) {
    return jsonResponse({ error: 'Sponsorship record not found.' }, 404);
  }

  // Never send confirmation emails for pending or rejected sponsorships
  if (record.status !== 'verified') {
    return jsonResponse(
      { error: 'Confirmation email can only be sent for verified sponsorships.' },
      400
    );
  }

  // Idempotent guard: never send duplicate emails if already sent
  if (record.email_status === 'sent') {
    return jsonResponse({
      ok: true,
      alreadySent: true,
      email_status: 'sent',
      email_sent_at: record.email_sent_at,
      email_error: null,
    });
  }

  if (!EMAIL_PATTERN.test(String(record.email || '').trim())) {
    const invalidMsg = 'Invalid recipient email address.';
    const { error: invalidUpdateError } = await adminClient
      .from('sponsorships')
      .update({ email_status: 'failed', email_error: invalidMsg })
      .eq('id', record.id);

    if (invalidUpdateError) {
      console.error('Failed to persist invalid email status:', {
        sponsorshipId: record.id,
        code: invalidUpdateError.code || null,
        message: invalidUpdateError.message || 'Unknown database error',
      });

      return jsonResponse(
        {
          ok: false,
          email_status: record.email_status,
          email_sent_at: null,
          email_error: `${invalidMsg} Additionally, failed to save email status to the database.`,
        },
        500
      );
    }

    return jsonResponse({
      ok: false,
      email_status: 'failed',
      email_sent_at: null,
      email_error: invalidMsg,
    });
  }

  if (
    !brevoHost ||
    !Number.isInteger(brevoPort) ||
    brevoPort <= 0 ||
    !brevoLogin ||
    !brevoKey ||
    !EMAIL_PATTERN.test(brevoFromEmail)
  ) {
    const configMsg =
      'Brevo SMTP secrets (BREVO_SMTP_HOST, BREVO_SMTP_PORT, BREVO_SMTP_LOGIN, BREVO_SMTP_KEY, BREVO_FROM_EMAIL) are not properly configured in Supabase.';
    const { error: configUpdateError } = await adminClient
      .from('sponsorships')
      .update({ email_status: 'failed', email_error: configMsg })
      .eq('id', record.id);

    if (configUpdateError) {
      console.error('Failed to persist SMTP config error status:', {
        sponsorshipId: record.id,
        code: configUpdateError.code || null,
        message: configUpdateError.message || 'Unknown database error',
      });

      return jsonResponse(
        {
          ok: false,
          email_status: record.email_status,
          email_sent_at: null,
          email_error: `${configMsg} Additionally, failed to save email status to the database.`,
        },
        500
      );
    }

    return jsonResponse({
      ok: false,
      email_status: 'failed',
      email_sent_at: null,
      email_error: configMsg,
    });
  }

  // 4. Send email via Nodemailer + Brevo SMTP
  const edition = detectEdition(
    record.books_quantity,
    record.contribution_amount
  );

  try {
    const transporter = nodemailer.createTransport({
      host: brevoHost,
      port: brevoPort,
      secure: brevoPort === 465,
      requireTLS: true,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: brevoLogin,
        pass: brevoKey,
      },
    });

    await transporter.sendMail({
      from: `"ISKCON Book Distribution Marathon" <${brevoFromEmail}>`,
      ...(gmailUser ? { replyTo: gmailUser } : {}),
      to: record.email.trim(),
      subject: 'Bhagavad Gita Sponsorship Confirmation - ISKCON Book Distribution Marathon',
      text: `Hare Krishna ${record.full_name},\n\nThank you for your generous offering. Your sponsorship of ${record.books_quantity} ${edition} Bhagavad Gita(s) (Contribution: Rs. ${record.contribution_amount}) has been verified.\n\nWith gratitude,\nHare Krishna\nISKCON Book Distribution Marathon Team`,
      html: buildConfirmationHtml({
        fullName: record.full_name,
        booksQuantity: record.books_quantity,
        edition,
        contributionAmount: record.contribution_amount,
      }),
    });
  } catch (err) {
    const rawMsg = String(err?.message || 'Failed to send email via Brevo SMTP.');
    const errCode = String(err?.code || '');
    const isAmbiguousDelivery =
      ['ETIMEDOUT', 'ESOCKET', 'ECONNRESET', 'EPIPE'].includes(errCode) ||
      /timeout|timed out|socket|connection closed/i.test(rawMsg);

    const errMsg = (
      isAmbiguousDelivery
        ? `Brevo SMTP timed out or closed ambiguously; delivery is uncertain (${rawMsg}). Check Brevo logs before resending.`
        : rawMsg
    ).slice(0, 500);

    const { error: failedUpdateError } = await adminClient
      .from('sponsorships')
      .update({
        email_status: 'failed',
        email_error: errMsg,
      })
      .eq('id', record.id);

    if (failedUpdateError) {
      console.error('Failed to persist SMTP failure status:', {
        sponsorshipId: record.id,
        code: failedUpdateError.code || null,
        message: failedUpdateError.message || 'Unknown database error',
      });

      return jsonResponse(
        {
          ok: false,
          email_status: record.email_status,
          email_sent_at: null,
          email_error: `${errMsg} Additionally, failed to save email status to the database.`,
          delivery_uncertain: isAmbiguousDelivery,
        },
        500
      );
    }

    return jsonResponse({
      ok: false,
      email_status: 'failed',
      email_sent_at: null,
      email_error: errMsg,
      delivery_uncertain: isAmbiguousDelivery,
    });
  }

  const sentAt = new Date().toISOString();
  const { error: updateError } = await adminClient
    .from('sponsorships')
    .update({
      email_status: 'sent',
      email_sent_at: sentAt,
      email_error: null,
    })
    .eq('id', record.id);

  if (updateError) {
    console.error('Failed to persist sent email status:', {
      sponsorshipId: record.id,
      code: updateError.code || null,
      message: updateError.message || 'Unknown database error',
    });

    return jsonResponse(
      {
        ok: false,
        alreadySent: false,
        emailSent: true,
        email_status: record.email_status,
        email_sent_at: sentAt,
        email_error:
          'Confirmation email was sent, but its status could not be saved to the database.',
      },
      500
    );
  }

  return jsonResponse({
    ok: true,
    alreadySent: false,
    email_status: 'sent',
    email_sent_at: sentAt,
    email_error: null,
  });
});