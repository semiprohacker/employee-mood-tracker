import 'server-only';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const secretKey = process.env.JWT_SECRET;
if (!secretKey) {
  throw new Error('JWT_SECRET is not set in the environment variables. Please add it to your .env file.');
}
const key = new TextEncoder().encode(secretKey);

interface SessionPayload {
  userId: number;
  empId: string;
  email: string;
  designation: string;
}

export async function encrypt(payload: Omit<SessionPayload, 'iat' | 'exp'>): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(key);
}

export async function decrypt(token: string): Promise<(SessionPayload & { iat: number; exp: number }) | null> {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
    });
    // Type assertion is safe here because we control the payload structure
        return payload as unknown as (SessionPayload & { iat: number; exp: number });

  } catch (error) {
    console.error('Failed to verify session:', error);
    return null;
  }
}

export async function createSession(userId: number, empId: string, email: string, designation: string): Promise<void> {
  const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  const session = await encrypt({ userId, empId, email,designation });
  (await cookies()).set('session', session, { expires, httpOnly: true, path: '/' });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session')?.value;
  if (!sessionCookie) return null;
  return await decrypt(sessionCookie);
}

export async function deleteSession(): Promise<void> {
  (await cookies()).delete('session');
}
