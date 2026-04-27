const PAYPAL_API_BASE = process.env.PAYPAL_ENV === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

export function isPaypalConfigured() {
  return Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
}

async function getAccessToken(): Promise<string> {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    throw new Error('PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET must be set');
  }
  const credentials = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64');
  const response = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials',
    cache: 'no-store'
  });
  if (!response.ok) {
    throw new Error(`PayPal token request failed: ${response.status}`);
  }
  const data = (await response.json()) as {access_token: string};
  return data.access_token;
}

export type PaypalCreateOrderInput = {
  amountCents: number;
  currency: string;
  bookingCode: string;
  returnUrl: string;
  cancelUrl: string;
};

export type PaypalCreateOrderResult = {
  orderId: string;
  approveUrl: string;
};

export async function createPaypalOrder(input: PaypalCreateOrderInput): Promise<PaypalCreateOrderResult> {
  const accessToken = await getAccessToken();
  const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'PayPal-Request-Id': input.bookingCode
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: input.bookingCode,
          amount: {
            currency_code: input.currency.toUpperCase(),
            value: (input.amountCents / 100).toFixed(2)
          }
        }
      ],
      application_context: {
        brand_name: 'BayVoyage',
        user_action: 'PAY_NOW',
        return_url: input.returnUrl,
        cancel_url: input.cancelUrl
      }
    }),
    cache: 'no-store'
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`PayPal create order failed: ${response.status} ${text}`);
  }
  const data = (await response.json()) as {id: string; links: Array<{rel: string; href: string}>};
  const approveLink = data.links.find((link) => link.rel === 'approve');
  if (!approveLink) {
    throw new Error('PayPal create order: missing approve link');
  }
  return {orderId: data.id, approveUrl: approveLink.href};
}

export type PaypalCaptureResult = {
  orderId: string;
  status: string;
  payerEmail?: string;
};

export async function capturePaypalOrder(orderId: string): Promise<PaypalCaptureResult> {
  const accessToken = await getAccessToken();
  const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${orderId}/capture`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    cache: 'no-store'
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`PayPal capture failed: ${response.status} ${text}`);
  }
  const data = (await response.json()) as {
    id: string;
    status: string;
    payer?: {email_address?: string};
  };
  return {orderId: data.id, status: data.status, payerEmail: data.payer?.email_address};
}
