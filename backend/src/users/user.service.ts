import { userRepository } from "./user.repository";
import { AppError } from "../middlewares/errorHandler";

export const userService = {
  async getAll() {
    return userRepository.findAll();
  },

  async getById(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError(`User "${id}" not found.`, 404);
    return user;
  },

  async create(dto: {
    email: string;
    name: string;
    password: string;
    role?: "ADMIN" | "USER";
  }) {
    const existing = await userRepository.findByEmail(dto.email);
    if (existing)
      throw new AppError(`Email "${dto.email}" is already in use.`, 409);
    return userRepository.create(dto);
  },

  async update(
    id: string,
    dto: { name?: string; email?: string; role?: "ADMIN" | "USER" },
  ) {
    await userService.getById(id);
    if (dto.email) {
      const existing = await userRepository.findByEmail(dto.email);
      if (existing && existing.id !== id)
        throw new AppError(`Email "${dto.email}" is already in use.`, 409);
    }
    return userRepository.update(id, dto);
  },

  async delete(id: string) {
    await userRepository.delete(id);
  },
};
