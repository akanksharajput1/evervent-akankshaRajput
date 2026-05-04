import { prisma } from "../config/database";
import { SubscriptionStatus } from "@prisma/client";

export const dashboardService = {
  async getStats() {
    const now = new Date();
    const thirtyDaysOut = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    // Run independent queries in parallel
    const [
      total,
      statusGroups,
      expiringSoon,
      totalUsers,
      totalDepartments,
      recentSubscriptions,
      departmentUsage,
      costAgg,
    ] = await Promise.all([
      prisma.subscription.count(),
      prisma.subscription.groupBy({ by: ["status"], _count: { id: true } }),
      prisma.subscription.count({
        where: {
          expiryDate: { not: null, gte: now, lte: thirtyDaysOut },
          status: { not: SubscriptionStatus.EXPIRED },
        },
      }),
      prisma.user.count(),
      prisma.department.count(),
      prisma.subscription.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, email: true } },
          subscriptionDepartments: {
            include: { department: { select: { name: true } } },
          },
        },
      }),
      prisma.department.findMany({
        include: { _count: { select: { subscriptionDepartments: true } } },
        orderBy: { name: "asc" },
      }),
      prisma.subscription.aggregate({
        _sum: { cost: true },
        where: { status: SubscriptionStatus.ACTIVE },
      }),
    ]);

    // Monthly registrations — last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRaw = await prisma.$queryRaw<
      Array<{ month: Date; count: bigint }>
    >`
      SELECT DATE_TRUNC('month', "createdAt") AS month, COUNT(*)::bigint AS count
      FROM subscriptions
      WHERE "createdAt" >= ${sixMonthsAgo}
      GROUP BY month
      ORDER BY month ASC
    `;

    const monthlyTrend = monthlyRaw.map((r) => ({
      month: r.month.toISOString().slice(0, 7),
      count: Number(r.count),
    }));

    // Expiring soon list (next 30 days)
    const expiringSoonList = await prisma.subscription.findMany({
      where: {
        expiryDate: { not: null, gte: now, lte: thirtyDaysOut },
        status: { not: SubscriptionStatus.EXPIRED },
      },
      orderBy: { expiryDate: "asc" },
      take: 10,
      include: { user: { select: { name: true } } },
    });

    const byStatus = Object.fromEntries(
      statusGroups.map((s) => [s.status, s._count.id]),
    ) as Record<SubscriptionStatus, number>;

    return {
      overview: {
        total,
        active: byStatus.ACTIVE ?? 0,
        trial: byStatus.TRIAL ?? 0,
        paused: byStatus.PAUSED ?? 0,
        cancelled: byStatus.CANCELLED ?? 0,
        expired: byStatus.EXPIRED ?? 0,
        expiringSoon,
        totalUsers,
        totalDepartments,
      },
      byStatus: statusGroups.map((s) => ({
        status: s.status,
        count: s._count.id,
      })),
      totalActiveCost: Number(costAgg._sum.cost ?? 0),
      monthlyTrend,
      recentSubscriptions,
      expiringSoonList,
      departmentUsage: departmentUsage.map((d) => ({
        name: d.name,
        count: d._count.subscriptionDepartments,
      })),
    };
  },
};
