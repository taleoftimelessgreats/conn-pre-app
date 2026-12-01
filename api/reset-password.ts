import { resetPassword } from '../server/auth.js';

/** Vercel function: POST /api/reset-password (logic in server/auth.ts). */
export const POST = (request: Request) => resetPassword(request);
