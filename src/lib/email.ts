import {Resend} from 'resend';
import {formatMoney} from '@/lib/money';
import {REFUND_TIERS} from '@/lib/refund-policy';

export type BookingEmailItem = {
  title: string;
  travelDate: Date;
  guests: number;
  totalCents: number;
};

export type BookingEmailInput = {
  to: string;
  bookingCode: string;
  customerName: string;
  totalCents: number;
  currency: string;
  locale?: string;
  items: BookingEmailItem[];
  manageUrl?: string;
};

function getResend() {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

function renderItemsRows(items: BookingEmailItem[], currency: string, locale: string) {
  const formatter = new Intl.DateTimeFormat(locale, {dateStyle: 'long'});
  return items
    .map(
      (item) => `<tr>
  <td style="padding:8px 0;border-bottom:1px solid #e2e8f0">
    <strong style="color:#0f172a">${escape(item.title)}</strong><br>
    <span style="color:#475569;font-size:13px">${escape(formatter.format(item.travelDate))} · ${item.guests} guests</span>
  </td>
  <td style="padding:8px 0;border-bottom:1px solid #e2e8f0;text-align:right;color:#0f172a;font-weight:700">${escape(formatMoney(item.totalCents, currency, locale))}</td>
</tr>`
    )
    .join('');
}

function renderRefundPolicy() {
  return REFUND_TIERS
    .map((tier) =>
      tier.refundPercent === 0
        ? `<li>Less than ${tier.minDaysToDeparture + 3} days before departure: no refund</li>`
        : `<li>${tier.minDaysToDeparture}+ days before departure: ${tier.refundPercent}% refund</li>`
    )
    .join('');
}

function escape(value: string) {
  return value.replace(/[&<>"']/g, (ch) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch] ?? ch));
}

function customerHtml(input: BookingEmailInput) {
  const locale = input.locale ?? 'en';
  return `<!doctype html><html><body style="margin:0;background:#f8fafc;font-family:'Segoe UI',system-ui,sans-serif">
  <main style="max-width:600px;margin:0 auto;padding:32px 16px">
    <h1 style="color:#0e7490;margin:0 0 8px">Your BayVoyage booking is confirmed</h1>
    <p style="color:#475569;margin:0 0 24px">Hi ${escape(input.customerName)}, thanks for booking with BayVoyage. Your booking code is below.</p>
    <div style="background:#ecfeff;border-radius:16px;padding:20px;text-align:center">
      <div style="color:#0e7490;font-weight:700;font-size:13px;letter-spacing:.1em;text-transform:uppercase">Booking code</div>
      <div style="color:#0f172a;font-weight:900;font-size:28px;letter-spacing:.05em">${escape(input.bookingCode)}</div>
    </div>
    <table style="width:100%;border-collapse:collapse;margin-top:24px">
      <thead><tr><th style="text-align:left;color:#475569;font-size:12px;text-transform:uppercase;letter-spacing:.08em">Item</th><th style="text-align:right;color:#475569;font-size:12px;text-transform:uppercase;letter-spacing:.08em">Subtotal</th></tr></thead>
      <tbody>${renderItemsRows(input.items, input.currency, locale)}</tbody>
      <tfoot><tr><td style="padding-top:16px;color:#0f172a;font-weight:900">Total paid</td><td style="padding-top:16px;text-align:right;color:#0f172a;font-weight:900;font-size:18px">${escape(formatMoney(input.totalCents, input.currency, locale))}</td></tr></tfoot>
    </table>
    <h2 style="color:#0f172a;margin-top:32px;font-size:18px">Cancellation policy</h2>
    <ul style="color:#475569;line-height:1.6;font-size:14px">${renderRefundPolicy()}</ul>
    ${input.manageUrl ? `<p style="margin-top:24px"><a href="${input.manageUrl}" style="display:inline-block;background:#0e7490;color:#fff;padding:12px 20px;border-radius:9999px;font-weight:700;text-decoration:none">Manage booking</a></p>` : ''}
    <p style="color:#94a3b8;font-size:12px;margin-top:32px">This is an original confirmation from BayVoyage — your travel partner for the bay.</p>
  </main>
</body></html>`;
}

function adminHtml(input: BookingEmailInput) {
  const locale = input.locale ?? 'en';
  return `<!doctype html><html><body style="font-family:system-ui,sans-serif;padding:24px;color:#0f172a"><h2>New booking ${escape(input.bookingCode)}</h2><p>${escape(input.customerName)} &lt;${escape(input.to)}&gt;</p><table style="width:100%;border-collapse:collapse">${renderItemsRows(input.items, input.currency, locale)}</table><p><strong>Total: ${escape(formatMoney(input.totalCents, input.currency, locale))}</strong></p></body></html>`;
}

function cancellationHtml(input: BookingEmailInput & {refundCents: number}) {
  const locale = input.locale ?? 'en';
  return `<!doctype html><html><body style="font-family:system-ui,sans-serif;padding:24px"><h1 style="color:#b91c1c">Booking cancelled</h1><p>Booking <strong>${escape(input.bookingCode)}</strong> has been cancelled.</p><p>Refund amount per cancellation policy: <strong>${escape(formatMoney(input.refundCents, input.currency, locale))}</strong></p><p>If you paid by card, the refund will be processed by the same payment provider within 5–10 business days.</p></body></html>`;
}

export async function sendBookingConfirmation(input: BookingEmailInput) {
  const resend = getResend();
  if (!resend) return {skipped: true};
  return resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: input.to,
    subject: `BayVoyage booking confirmed · ${input.bookingCode}`,
    html: customerHtml(input)
  });
}

export async function sendAdminBookingNotification(input: BookingEmailInput) {
  const resend = getResend();
  if (!resend) return {skipped: true};
  const adminTo = process.env.ADMIN_EMAIL;
  if (!adminTo) return {skipped: true};
  return resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: adminTo,
    subject: `New BayVoyage booking · ${input.bookingCode}`,
    html: adminHtml(input)
  });
}

export async function sendBookingCancellation(input: BookingEmailInput & {refundCents: number}) {
  const resend = getResend();
  if (!resend) return {skipped: true};
  return resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: input.to,
    subject: `BayVoyage booking cancelled · ${input.bookingCode}`,
    html: cancellationHtml(input)
  });
}
