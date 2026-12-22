import { next } from '@vercel/functions';
import { denyUnlessAuthorized, PRIVATE_HEADERS } from './lib/checkin-auth.js';

// Server-side password check for the private check-in page and its log.
// If CHECKIN_PASSWORD is not set in Vercel, both stay locked.
export const config = {
  matcher: ['/checkin', '/checkin.html', '/checkin/:path*', '/api/checkin-log'],
};

export default async function middleware(request) {
  const denied = await denyUnlessAuthorized(request);
  return denied || next({ headers: PRIVATE_HEADERS });
}
