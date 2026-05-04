import bcrypt from "bcryptjs";
import { prisma } from "../config/database";
import { AppError } from "../middlewares/errorHandler";

export const userRepository = {
  async findAll() {
    return prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        _count: { select: { subscriptions: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        _count: { select: { subscriptions: true } },
      },
    });
  },

  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  async create(dto: {
    email: string;
    name: string;
    password: string;
    role?: "ADMIN" | "USER";
  }) {
    const hashed = await bcrypt.hash(dto.password, 10);
    return prisma.user.create({
      data: { ...dto, password: hashed },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });
  },

  async update(
    id: string,
    dto: { name?: string; email?: string; role?: "ADMIN" | "USER" },
  ) {
    return prisma.user.update({
      where: { id },
      data: dto,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });
  },

  async delete(id: string) {
    const count = await prisma.subscription.count({ where: { userId: id } });
    if (count > 0) {
      throw new AppError(
        `Cannot delete user — they own ${count} subscription(s).`,
        409,
      );
    }
    return prisma.user.delete({ where: { id } });
  },
};
