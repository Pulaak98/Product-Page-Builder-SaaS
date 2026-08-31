import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'super-secret-nextauth-key-change-in-production';
export const SESSION_COOKIE_NAME = 'auth_session';

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  workspaceId: string;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createSessionToken(payload: SessionPayload): string {
  const data = JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  const hmac = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('hex');
  return Buffer.from(data).toString('base64url') + '.' + hmac;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [encodedData, hmac] = token.split('.');
    if (!encodedData || !hmac) return null;

    const data = Buffer.from(encodedData, 'base64url').toString('utf8');
    const expectedHmac = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('hex');

    if (crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(expectedHmac))) {
      const parsed = JSON.parse(data);
      if (parsed.exp && parsed.exp < Date.now()) return null; // Expired
      return {
        userId: parsed.userId,
        email: parsed.email,
        name: parsed.name,
        workspaceId: parsed.workspaceId,
      };
    }
    return null;
  } catch (error) {
    return null;
  }
}
