import { next } from '@vercel/functions';

// Server-side password check for the private check-in page.
// The password lives in the CHECKIN_PASSWORD environment variable in Vercel,
// never in this repository. If the variable is not set, the page stays locked.
export const config = {
  matcher: ['/checkin', '/checkin.html', '/checkin/:path*'],
};

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
}

// Compares digests so the check takes the same time whatever was typed.
async function sameSecret(a, b) {
  const [da, db] = await Promise.all([sha256(a), sha256(b)]);
  let diff = 0;
  for (let i = 0; i < da.length; i++) diff |= da[i] ^ db[i];
  return diff === 0;
}

function suppliedPassword(request) {
  const header = request.headers.get('authorization') || '';
  if (!header.toLowerCase().startsWith('basic ')) return null;
  try {
    const raw = atob(header.slice(6).trim());
    const decoded = new TextDecoder().decode(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
    const colon = decoded.indexOf(':');
    return colon === -1 ? null : decoded.slice(colon + 1);
  } catch {
    return null;
  }
}

export default async function middleware(request) {
  const expected = process.env.CHECKIN_PASSWORD;

  if (!expected) {
    return new Response('This page is locked: no password has been configured.', {
      status: 503,
      headers: PRIVATE_HEADERS,
    });
  }

  const supplied = suppliedPassword(request);
  if (supplied !== null && (await sameSecret(supplied.trim(), expected.trim()))) {
    return next({ headers: PRIVATE_HEADERS });
  }

  return new Response('Password required.', {
    status: 401,
    headers: {
      ...PRIVATE_HEADERS,
      'WWW-Authenticate': 'Basic realm="Check-In", charset="UTF-8"',
    },
  });
}
