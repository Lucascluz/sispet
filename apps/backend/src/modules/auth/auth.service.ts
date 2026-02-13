import { prisma } from "../../lib/prisma";
import bcrypt from "bcrypt";
import {
  signAccessToken,
  signRefreshToken,
  hashToken,
  verifyToken,
} from "../../lib/jwt.js";
import {
  BadRequestError,
  UnauthorizedError,
  ConflictError,
} from "../../lib/errors.js";
import type { AuthPayload } from "../../middleware/auth.js";
import type { RegisterDto } from "@shared";
import { id } from "zod/locales";

const refreshExpires = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds

export class AuthService {
  async register(data: RegisterDto) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ConflictError("Email already registered");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10); // 10 salt rounds

    // Create user with profile
    const user = await prisma.user.create({
      data: {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        hashedPassword,
        profilePictureUrl: data.profilePictureUrl,

        role: data.role,
        ...(data.role === "VET" && {
          vetProfile: {
            create: {
              firstName: data.firstName,
              lastName: data.lastName,
              phone: data.phone,
              address: data.address,
            },
          },
        }),
        ...(data.role === "OWNER" && {
          owner: {
            create: {
              firstName: data.firstName,
              lastName: data.lastName,
              phone: data.phone,
              address: data.address,
            },
          },
        }),
      },
    });

    // Generate tokens
    const payload: AuthPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // Store refresh token
    const tokenHash = hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + refreshExpires); // 30 days

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      profile: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profilePictureUrl: user.profilePictureUrl,
        role: user.role,
      },
    };
  }

  async login(email: string, password: string) {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: email },
    });

    if (!user) {
      throw new UnauthorizedError("User not found");
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.hashedPassword);

    if (!isValidPassword) {
      throw new UnauthorizedError("Invalid credentials");
    }

    // Generate tokens
    const payload: AuthPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // Store refresh token
    const tokenHash = hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + refreshExpires); // 30 days

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      profile: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profilePictureUrl: user.profilePictureUrl,
        role: user.role,
      },
    };
  }

  async refreshAccessToken(refreshToken: string) {
    try {
      const payload = verifyToken<AuthPayload>(refreshToken);
      const tokenHash = hashToken(refreshToken);

      // Check if refresh token exists and is valid
      const storedToken = await prisma.refreshToken.findUnique({
        where: { tokenHash },
        include: { user: true },
      });

      if (!storedToken || storedToken.revoked) {
        throw new UnauthorizedError("Invalid refresh token");
      }

      if (storedToken.expiresAt < new Date()) {
        throw new UnauthorizedError("Refresh token expired");
      }

      // Generate new access token
      const newPayload: AuthPayload = {
        userId: storedToken.user.id,
        email: storedToken.user.email,
        role: storedToken.user.role,
      };

      const accessToken = signAccessToken(newPayload);

      return { accessToken };
    } catch (error) {
      throw new UnauthorizedError("Invalid refresh token");
    }
  }

  async logout(refreshToken: string) {
    const tokenHash = hashToken(refreshToken);

    await prisma.refreshToken.updateMany({
      where: { tokenHash },
      data: { revoked: true },
    });

    return { message: "Logged out successfully" };
  }
}
