import { session } from '../server/auth';

/** Vercel function: GET /api/session (logic in server/auth.ts). */
export const GET = (request: Request) => session(request);
