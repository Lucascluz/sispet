import { prisma } from '../../lib/prisma.js';
import { NotFoundError } from '../../lib/errors.js';
import { vetWithUser } from '../../lib/prisma-includes';

export class VetService {
  async createVet(data: { userId: string; firstName: string; lastName: string; phone: string; address: string }) {
    return prisma.vetProfile.create({
      data,
    });
  }

  async getVets() {
    return prisma.vetProfile.findMany({
      ...vetWithUser,
    });
  }

  async getVetById(id: string) {
    return prisma.vetProfile.findUnique({
      where: { id },
      ...vetWithUser,
    });
  }

  async getVetByUserId(userId: string) {
    return prisma.vetProfile.findUnique({
      where: { userId },
      ...vetWithUser,
    });
  }

  async updateVet(id: string, data: { firstName?: string; lastName?: string; phone?: string; address?: string; profilePictureUrl?: string | null }) {
    const vet = await prisma.vetProfile.update({
      where: { id },
      data,
      ...vetWithUser,
    });
    return vet;
  }
}
