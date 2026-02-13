import type { Request, Response, NextFunction } from 'express';
import { VetService } from './vets.service.js';
import { BadRequestError, NotFoundError } from '../../lib/errors.js';
import {
  CreateVetProfileDtoSchema,
  UpdateVetProfileDtoSchema,
} from '@shared/dtos/vet.dto.js';

const vetService = new VetService();

export class VetController {
  async createVet(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = CreateVetProfileDtoSchema.parse(req.body);
      const userId = req.user!.userId;
      const vet = await vetService.createVet({ ...validatedData, userId });
      res.status(201).json(vet);
    } catch (error) {
      next(error);
    }
  }

  async getVets(req: Request, res: Response, next: NextFunction) {
    try {
      const vets = await vetService.getVets();
      res.status(200).json(vets);
    } catch (error) {
      next(error);
    }
  }

  async getVet(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!id) throw new BadRequestError('Vet ID is required');
      const vet = await vetService.getVetByUserId(id);
      if (!vet) throw new NotFoundError('Vet not found');
      res.status(200).json(vet);
    } catch (error) {
      next(error);
    }
  }

  async updateVet(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if (!id) throw new BadRequestError('Vet ID is required');
      const validatedData = UpdateVetProfileDtoSchema.parse(req.body);
      const vet = await vetService.updateVet(id, validatedData);
      if (!vet) throw new NotFoundError('Vet not found');
      res.status(200).json(vet);
    } catch (error) {
      next(error);
    }
  }
}
