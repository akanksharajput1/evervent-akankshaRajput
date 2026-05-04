import { BillingCycle, SubscriptionStatus } from "@prisma/client";

export interface CreateSubscriptionDto {
  name: string;
  vendorName: string;
  description?: string;
  cost: number;
  billingCycle: BillingCycle;
  status?: SubscriptionStatus;
  startDate: string;
  renewalDate?: string;
  expiryDate?: string;
  seatCount?: number;
  userId: string;
  departmentIds?: string[];
}

export interface UpdateSubscriptionDto {
  name?: string;
  vendorName?: string;
  description?: string;
  cost?: number;
  billingCycle?: BillingCycle;
  startDate?: string;
  renewalDate?: string;
  expiryDate?: string;
  seatCount?: number;
  departmentIds?: string[];
}

export interface SubscriptionFilterDto {
  status?: SubscriptionStatus;
  billingCycle?: BillingCycle;
  userId?: string;
  expiresWithin?: number; // days from now
  page?: number;
  limit?: number;
}
