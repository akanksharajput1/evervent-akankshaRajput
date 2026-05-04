import { Prisma, SubscriptionStatus } from "@prisma/client";
import { prisma } from "../config/database";
import {
  CreateSubscriptionDto,
  UpdateSubscriptionDto,
  SubscriptionFilterDto,
} from "./subscription.dto";

const subscriptionWithDepartments = {
  include: {
    user: { select: { id: true, name: true, email: true } },
    subscriptionDepartments: {
      include: {
        department: { select: { id: true, name: true } },
      },
    },
  },
} as const;

export const subscriptionRepository = {
  async create(dto: CreateSubscriptionDto) {
    const { departmentIds = [], ...fields } = dto;

    return prisma.subscription.create({
      data: {
        ...fields,
        cost: fields.cost,
        startDate: new Date(fields.startDate),
        renewalDate: fields.renewalDate
          ? new Date(fields.renewalDate)
          : undefined,
        expiryDate: fields.expiryDate ? new Date(fields.expiryDate) : undefined,
        subscriptionDepartments: {
          create: departmentIds.map((departmentId) => ({ departmentId })),
        },
      },
      ...subscriptionWithDepartments,
    });
  },

  async findAll(filter: SubscriptionFilterDto) {
    const {
      page = 1,
      limit = 10,
      status,
      billingCycle,
      userId,
      expiresWithin,
    } = filter;
    const skip = (page - 1) * limit;

    const where: Prisma.SubscriptionWhereInput = {
      ...(status && { status }),
      ...(billingCycle && { billingCycle }),
      ...(userId && { userId }),
      ...(expiresWithin !== undefined && {
        expiryDate: {
          not: null,
          gte: new Date(),
          lte: new Date(Date.now() + expiresWithin * 24 * 60 * 60 * 1000),
        },
      }),
    };

    const [data, total] = await prisma.$transaction([
      prisma.subscription.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        ...subscriptionWithDepartments,
      }),
      prisma.subscription.count({ where }),
    ]);

    return { data, total };
  },

  async findById(id: string) {
    return prisma.subscription.findUnique({
      where: { id },
      ...subscriptionWithDepartments,
    });
  },

  async update(id: string, dto: UpdateSubscriptionDto) {
    const { departmentIds, ...fields } = dto;

    return prisma.subscription.update({
      where: { id },
      data: {
        ...fields,
        ...(fields.cost !== undefined && { cost: fields.cost }),
        ...(fields.startDate && { startDate: new Date(fields.startDate) }),
        ...(fields.renewalDate !== undefined && {
          renewalDate: fields.renewalDate ? new Date(fields.renewalDate) : null,
        }),
        ...(fields.expiryDate !== undefined && {
          expiryDate: fields.expiryDate ? new Date(fields.expiryDate) : null,
        }),
        ...(departmentIds !== undefined && {
          subscriptionDepartments: {
            deleteMany: {},
            create: departmentIds.map((departmentId) => ({ departmentId })),
          },
        }),
      },
      ...subscriptionWithDepartments,
    });
  },

  async delete(id: string) {
    return prisma.subscription.delete({ where: { id } });
  },

  async existsByUniqueKey(
    name: string,
    vendorName: string,
    userId: string,
    excludeId?: string,
  ) {
    const record = await prisma.subscription.findFirst({
      where: {
        name,
        vendorName,
        userId,
        ...(excludeId && { id: { not: excludeId } }),
      },
      select: { id: true },
    });
    return record !== null;
  },

  async findExpiring(daysAhead: number) {
    const cutoff = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
    return prisma.subscription.findMany({
      where: {
        expiryDate: { not: null, gte: new Date(), lte: cutoff },
        status: { not: SubscriptionStatus.EXPIRED },
      },
      orderBy: { expiryDate: "asc" },
      ...subscriptionWithDepartments,
    });
  },

  async findOverdue() {
    return prisma.subscription.findMany({
      where: {
        expiryDate: { not: null, lt: new Date() },
        status: { not: SubscriptionStatus.EXPIRED },
      },
      select: { id: true },
    });
  },

  async bulkUpdateStatus(ids: string[], status: SubscriptionStatus) {
    return prisma.subscription.updateMany({
      where: { id: { in: ids } },
      data: { status },
    });
  },

  async updateStatusById(id: string, status: SubscriptionStatus) {
    return prisma.subscription.update({
      where: { id },
      data: { status },
      ...subscriptionWithDepartments,
    });
  },
};
