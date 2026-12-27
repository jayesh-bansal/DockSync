import jwt, { SignOptions } from 'jsonwebtoken';
import { JwtPayload } from '../types/auth';
import { unauthorized } from './errors';

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length === 0) {
    return 'docksync-dev-secret-change-in-production';
  }
  return secret;
}

export function signJwt(payload: JwtPayload): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'];
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

export function verifyJwt(token: string): JwtPayload {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as JwtPayload;
    if (!decoded || !decoded.userId || !decoded.role) {
      throw unauthorized('Invalid token payload');
    }
    return decoded;
  } catch {
    throw unauthorized('Invalid or expired authentication token');
  }
}
