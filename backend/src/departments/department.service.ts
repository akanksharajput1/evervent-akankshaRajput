import { departmentRepository } from "./department.repository";
import { AppError } from "../middlewares/errorHandler";

export const departmentService = {
  async getAll() {
    return departmentRepository.findAll();
  },

  async getById(id: string) {
    const dept = await departmentRepository.findById(id);
    if (!dept) throw new AppError(`Department "${id}" not found.`, 404);
    return dept;
  },

  async create(name: string) {
    const exists = await departmentRepository.existsByName(name);
    if (exists) throw new AppError(`Department "${name}" already exists.`, 409);
    return departmentRepository.create(name);
  },

  async update(id: string, name: string) {
    await departmentService.getById(id);
    const exists = await departmentRepository.existsByName(name, id);
    if (exists) throw new AppError(`Department "${name}" already exists.`, 409);
    return departmentRepository.update(id, name);
  },

  async delete(id: string) {
    await departmentRepository.delete(id);
  },
};
