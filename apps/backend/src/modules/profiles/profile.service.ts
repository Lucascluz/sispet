import { prisma } from '../../lib/prisma.js';
import type { UpdateProfileDto } from '@shared';

export class ProfileService {
  async createProfile(data: { userId: string; firstName: string; lastName: string; phone: string; address: string }) {
    return prisma.vetProfile.create({
      data,
    });
  }

  async getProfileByUserId(userId: string) {
    const profile = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
         profilePictureUrl: true,
        role: true,
      },
    });
    
    return profile;
  }

  async updateProfile(data: UpdateProfileDto, id: string) {
    const updateData = { ...data };
    if (updateData.profilePictureUrl === "") {
      updateData.profilePictureUrl = null;
    }
    const profile = await prisma.user.update({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        profilePictureUrl: true,
        role: true,
      },
      data: updateData,
    });
    return profile;
  }
}
