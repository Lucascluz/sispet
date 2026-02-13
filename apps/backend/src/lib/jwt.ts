import jwt, { type JwtPayload } from 'jsonwebtoken'
import crypto from 'crypto'

const JWT_SECRET: string = process.env.JWT_SECRET ?? 'please-set-a-secret'
const ACCESS_EXPIRES: string = process.env.JWT_ACCESS_EXPIRES ?? '15m'
const REFRESH_EXPIRES: string = process.env.JWT_REFRESH_EXPIRES ?? '30d'

export type TokenPayload = JwtPayload | Record<string, unknown> | string

export function signAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_EXPIRES } as jwt.SignOptions)
}

export function signRefreshToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_EXPIRES } as jwt.SignOptions)
}

export function verifyToken<T = any>(token: string): T {
    return jwt.verify(token, JWT_SECRET) as T
}

export function getIdFromToken(token: string): string | null {
    try {
        const payload = verifyToken<JwtPayload>(token)
        return payload.userId as string || null
    } catch (error) {
        return null
    }
}

export function getBearerToken(header?: string | null): string | null {
    if (!header) return null
    const m = header.match(/Bearer\s+(.+)/i)
    return m?.[1] ?? null
}

export function hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex')
}

export default {
    signAccessToken,
    signRefreshToken,
    verifyToken,
    getBearerToken,
    hashToken,
}
