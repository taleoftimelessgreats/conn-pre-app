import { next } from '@vercel/functions';
import { hasValidSession } from './server/session.js';

/**
 * Vercel routing middleware: the presentation itself (the single-file index.html)
 * is only served to signed-in presenters. Everyone else is sent to the sign-in page.
 * The browser keeps the #/scene/beat fragment across the redirect, and the sign-in
 * page sends the presenter back to it.
 */
export const config = {
  matcher: ['/((?!api/|login\\.html|favicon\\.ico).*)'],
};

export default async function middleware(request: Request) {
  if (await hasValidSession(request)) return next();
  return Response.redirect(new URL('/login.html', request.url), 302);
}
