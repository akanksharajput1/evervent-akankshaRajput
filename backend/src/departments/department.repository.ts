import { prisma } from "../config/database";
import { AppError } from "../middlewares/errorHandler";

export const departmentRepository = {
  async findAll() {
    return prisma.department.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: { select: { subscriptionDepartments: true } },
      },
    });
  },

  async findById(id: string) {
    return prisma.department.findUnique({
      where: { id },
      include: { _count: { select: { subscriptionDepartments: true } } },
    });
  },

  async create(name: string) {
    return prisma.department.create({
      data: { name },
      include: { _count: { select: { subscriptionDepartments: true } } },
    });
  },

  async update(id: string, name: string) {
    return prisma.department.update({
      where: { id },
      data: { name },
      include: { _count: { select: { subscriptionDepartments: true } } },
    });
  },

  async delete(id: string) {
    const count = await prisma.subscriptionDepartment.count({
      where: { departmentId: id },
    });
    if (count > 0) {
      throw new AppError(
        `Cannot delete department — it is linked to ${count} subscription(s).`,
        409,
      );
    }
    return prisma.department.delete({ where: { id } });
  },

  async existsByName(name: string, excludeId?: string) {
    const record = await prisma.department.findFirst({
      where: { name, ...(excludeId && { id: { not: excludeId } }) },
      select: { id: true },
    });
    return record !== null;
  },
};
