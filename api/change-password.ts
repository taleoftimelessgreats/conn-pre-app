import { changePassword } from '../server/auth';

/** Vercel function: POST /api/change-password (logic in server/auth.ts). */
export const POST = (request: Request) => changePassword(request);
