import {headers} from 'next/headers';
import {redirect} from 'next/navigation';

export function assertAdmin(locale: string) {
  const authorization = headers().get('authorization');
  const expectedEmail = process.env.ADMIN_EMAIL;
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedEmail || !expectedPassword) {
    redirect(`/${locale}`);
  }

  if (!authorization?.startsWith('Basic ')) {
    throw new Response('Authentication required', {
      status: 401,
      headers: {'WWW-Authenticate': 'Basic realm="Admin"'}
    });
  }

  const decoded = Buffer.from(authorization.slice(6), 'base64').toString('utf8');
  const [email, password] = decoded.split(':');

  if (email !== expectedEmail || password !== expectedPassword) {
    throw new Response('Unauthorized', {
      status: 401,
      headers: {'WWW-Authenticate': 'Basic realm="Admin"'}
    });
  }
}
