/**
 * Shared JWT utility — used ONLY for non-Passport contexts (e.g. testing).
 * Production auth flows should use NestJS JwtService via auth.module.ts.
 * 
 * ⚠️ Security: JWT_SECRET MUST be set in environment variables.
 * Application will throw at startup if missing (Fail-Safe Default).
 */

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '1d';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

function getSecret(): string {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required. Do not use fallback secrets.');
  }
  return JWT_SECRET;
}

export const generateToken = (payload: TokenPayload): string => {
  // Dynamic import to avoid bundling issues
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const jwt = require('jsonwebtoken');
  return jwt.sign(payload, getSecret(), { expiresIn: JWT_EXPIRES_IN });
};

export const verifyToken = (token: string): TokenPayload | null => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const jwt = require('jsonwebtoken');
  try {
    return jwt.verify(token, getSecret()) as TokenPayload;
  } catch {
    return null;
  }
};
