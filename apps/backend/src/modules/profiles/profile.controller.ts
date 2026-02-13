import type { Request, Response, NextFunction } from 'express';
import { ProfileService } from './profile.service.js';
import { BadRequestError, NotFoundError } from '../../lib/errors.js';
import {
  UpdateProfileDtoSchema,
} from '@shared';
import { get } from 'node:http';
import { getBearerToken, getIdFromToken } from 'src/lib/jwt.js';

const profileService = new ProfileService();

export class ProfileController {

  async getProfile(req: Request, res: Response, next: NextFunction) {
    const token = getBearerToken(req.headers.authorization);
    if (!token) {
      return next(new BadRequestError('Authorization token is required'));
    }

    const { id } = token ? { id: getIdFromToken(token) } : {};
    if (!id) {
      return next(new BadRequestError('Invalid token or missing user ID'));
    }

    try {
      const profile = await profileService.getProfileByUserId(id);
      if (!profile) {
        throw new NotFoundError('Profile not found');
      }

      res.status(200).json(profile);
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    const token = getBearerToken(req.headers.authorization);
    if (!token) {
      return next(new BadRequestError('Authorization token is required'));
    }

    const { id } = token ? { id: getIdFromToken(token) } : {};
    if (!id) {
      return next(new BadRequestError('Invalid token or missing user ID'));
    }

    const validatedData = UpdateProfileDtoSchema.parse(req.body);

    try {
      const updatedProfile = await profileService.updateProfile(validatedData, id);
      if (!updatedProfile) {
        throw new NotFoundError('Profile not found');
      }

      res.status(200).json(updatedProfile);
    } catch (error) {
      next(error);
    }
  }
}
