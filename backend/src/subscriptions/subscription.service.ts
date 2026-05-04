import { SubscriptionStatus } from "@prisma/client";
import { subscriptionRepository } from "./subscription.repository";
import {
  CreateSubscriptionDto,
  UpdateSubscriptionDto,
  SubscriptionFilterDto,
} from "./subscription.dto";
import { AppError } from "../middlewares/errorHandler";

// Valid status transitions — enforces business rules
const STATUS_TRANSITIONS: Record<SubscriptionStatus, SubscriptionStatus[]> = {
  TRIAL: ["ACTIVE", "EXPIRED", "CANCELLED"],
  ACTIVE: ["PAUSED", "EXPIRED", "CANCELLED"],
  PAUSED: ["ACTIVE", "EXPIRED", "CANCELLED"],
  EXPIRED: [],
  CANCELLED: [],
};

export const subscriptionService = {
  async create(dto: CreateSubscriptionDto) {
    const duplicate = await subscriptionRepository.existsByUniqueKey(
      dto.name,
      dto.vendorName,
      dto.userId,
    );
    if (duplicate) {
      throw new AppError(
        `A subscription named "${dto.name}" from vendor "${dto.vendorName}" already exists for this user.`,
        409,
      );
    }

    return subscriptionRepository.create(dto);
  },

  async getAll(filter: SubscriptionFilterDto) {
    const page = Math.max(1, filter.page ?? 1);
    const limit = Math.min(100, Math.max(1, filter.limit ?? 10));

    const { data, total } = await subscriptionRepository.findAll({
      ...filter,
      page,
      limit,
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getById(id: string) {
    const subscription = await subscriptionRepository.findById(id);
    if (!subscription) {
      throw new AppError(`Subscription with id "${id}" not found.`, 404);
    }
    return subscription;
  },

  async update(id: string, dto: UpdateSubscriptionDto) {
    const existing = await subscriptionRepository.findById(id);
    if (!existing) {
      throw new AppError(`Subscription with id "${id}" not found.`, 404);
    }

    const newName = dto.name ?? existing.name;
    const newVendor = dto.vendorName ?? existing.vendorName;

    if (dto.name !== undefined || dto.vendorName !== undefined) {
      const duplicate = await subscriptionRepository.existsByUniqueKey(
        newName,
        newVendor,
        existing.userId,
        id,
      );
      if (duplicate) {
        throw new AppError(
          `A subscription named "${newName}" from vendor "${newVendor}" already exists for this user.`,
          409,
        );
      }
    }

    return subscriptionRepository.update(id, dto);
  },

  async delete(id: string) {
    const existing = await subscriptionRepository.findById(id);
    if (!existing) {
      throw new AppError(`Subscription with id "${id}" not found.`, 404);
    }
    await subscriptionRepository.delete(id);
  },

  async updateStatus(id: string, newStatus: SubscriptionStatus) {
    const existing = await subscriptionRepository.findById(id);
    if (!existing) {
      throw new AppError(`Subscription with id "${id}" not found.`, 404);
    }

    const allowed = STATUS_TRANSITIONS[existing.status];
    if (!allowed.includes(newStatus)) {
      throw new AppError(
        `Cannot transition from ${existing.status} to ${newStatus}. Allowed: ${allowed.length ? allowed.join(", ") : "none"}.`,
        422,
      );
    }

    return subscriptionRepository.updateStatusById(id, newStatus);
  },

  async getExpiring(days: number) {
    const daysAhead = Math.min(365, Math.max(1, days));
    return subscriptionRepository.findExpiring(daysAhead);
  },

  async expireOverdue() {
    const overdue = await subscriptionRepository.findOverdue();
    if (overdue.length === 0) return { expired: 0 };
    const ids = overdue.map((s) => s.id);
    await subscriptionRepository.bulkUpdateStatus(
      ids,
      SubscriptionStatus.EXPIRED,
    );
    return { expired: ids.length };
  },
};
