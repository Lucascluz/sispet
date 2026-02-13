import type { Request, Response, NextFunction } from 'express'
import { AuthService } from './auth.service'
import { BadRequestError } from '../../lib/errors'
import { prisma } from '../../lib/prisma'
import { RegisterDtoSchema, LoginDtoSchema, RefreshTokenDtoSchema } from '@shared'

const authService = new AuthService()

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = RegisterDtoSchema.parse(req.body)

      const result = await authService.register(validatedData)

      res.status(201).json({
        status: 'success',
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = LoginDtoSchema.parse(req.body)

      const result = await authService.login(validatedData.email, validatedData.password)

      res.status(200).json({
        status: 'success',
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = RefreshTokenDtoSchema.parse(req.body)

      const result = await authService.refreshAccessToken(validatedData.refreshToken)

      res.status(200).json({
        status: 'success',
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = RefreshTokenDtoSchema.parse(req.body)

      const result = await authService.logout(validatedData.refreshToken)

      res.status(200).json({
        status: 'success',
        data: result,
      })
    } catch (error) {
      next(error)
    }
  }
}
