import type {NextRequest} from 'next/server';

export function requireAdminRequest(request: NextRequest) {
  const expectedEmail = process.env.ADMIN_EMAIL;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  const authorization = request.headers.get('authorization');

  if (!expectedEmail || !expectedPassword || !authorization?.startsWith('Basic ')) {
    return new Response('Authentication required', {
      status: 401,
      headers: {'WWW-Authenticate': 'Basic realm="Admin"'}
    });
  }

  const decoded = Buffer.from(authorization.slice(6), 'base64').toString('utf8');
  const [email, password] = decoded.split(':');

  if (email !== expectedEmail || password !== expectedPassword) {
    return new Response('Unauthorized', {
      status: 401,
      headers: {'WWW-Authenticate': 'Basic realm="Admin"'}
    });
  }

  return null;
}
