import type { Request, Response, NextFunction } from 'express'
import { verifyToken, getBearerToken } from '../lib/jwt.js'
import { UnauthorizedError } from '../lib/errors.js'

export interface AuthPayload {
  userId: string
  email: string
  role: string
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const token = getBearerToken(req.headers.authorization)
    
    if (!token) {
      throw new UnauthorizedError('No token provided')
    }

    const payload = verifyToken<AuthPayload>(token)
    req.user = payload
    
    next()
  } catch (error) {
    next(new UnauthorizedError('Invalid or expired token'))
  }
}

export function requireVet(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== 'VET') {
    return next(new UnauthorizedError('Vet role required'))
  }
  next()
}
