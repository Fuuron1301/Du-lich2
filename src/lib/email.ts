import {Resend} from 'resend';

export async function sendBookingConfirmation(input: {to: string; bookingCode: string; total: string}) {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    return {skipped: true};
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  return resend.emails.send({
    from: process.env.EMAIL_FROM,
    to: input.to,
    subject: `Booking confirmation ${input.bookingCode}`,
    html: `<main><h1>Your booking is confirmed</h1><p>Booking code: <strong>${input.bookingCode}</strong></p><p>Total: ${input.total}</p></main>`
  });
}
