import {
  PrismaClient,
  BillingCycle,
  SubscriptionStatus,
  UserRole,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱  Seeding database...");

  const adminPwd = await bcrypt.hash("Admin@123", 10);
  const userPwd = await bcrypt.hash("User@123", 10);

  // ── Users ─────────────────────────────────────────────────────────────
  const admin = await prisma.user.upsert({
    where: { email: "admin@nebulaworks.com" },
    update: {},
    create: {
      email: "admin@nebulaworks.com",
      name: "Admin User",
      password: adminPwd,
      role: UserRole.ADMIN,
    },
  });

  const alice = await prisma.user.upsert({
    where: { email: "alice@nebulaworks.com" },
    update: {},
    create: {
      email: "alice@nebulaworks.com",
      name: "Alice Johnson",
      password: userPwd,
      role: UserRole.USER,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@nebulaworks.com" },
    update: {},
    create: {
      email: "bob@nebulaworks.com",
      name: "Bob Smith",
      password: userPwd,
      role: UserRole.USER,
    },
  });

  console.log("✅  Users seeded:", admin.email, alice.email, bob.email);

  // ── Departments ───────────────────────────────────────────────────────
  const engineering = await prisma.department.upsert({
    where: { name: "Engineering" },
    update: {},
    create: { name: "Engineering" },
  });
  const marketing = await prisma.department.upsert({
    where: { name: "Marketing" },
    update: {},
    create: { name: "Marketing" },
  });
  const hr = await prisma.department.upsert({
    where: { name: "HR" },
    update: {},
    create: { name: "HR" },
  });
  const operations = await prisma.department.upsert({
    where: { name: "Operations" },
    update: {},
    create: { name: "Operations" },
  });
  const finance = await prisma.department.upsert({
    where: { name: "Finance" },
    update: {},
    create: { name: "Finance" },
  });

  console.log("✅  Departments seeded");

  // ── Subscriptions ─────────────────────────────────────────────────────
  const now = new Date();
  const months = (n: number) =>
    new Date(now.getFullYear(), now.getMonth() + n, now.getDate());

  const subs = [
    {
      name: "GitHub Enterprise",
      vendorName: "GitHub",
      description: "Source control, CI/CD and code review",
      cost: 2100.0,
      billingCycle: BillingCycle.YEARLY,
      status: SubscriptionStatus.ACTIVE,
      startDate: months(-6),
      renewalDate: months(6),
      seatCount: 50,
      userId: alice.id,
      depts: [engineering.id],
    },
    {
      name: "Slack Business+",
      vendorName: "Slack",
      description: "Team communication and collaboration",
      cost: 150.0,
      billingCycle: BillingCycle.MONTHLY,
      status: SubscriptionStatus.ACTIVE,
      startDate: months(-3),
      renewalDate: months(1),
      seatCount: 100,
      userId: alice.id,
      depts: [engineering.id, marketing.id, hr.id],
    },
    {
      name: "HubSpot Marketing Hub",
      vendorName: "HubSpot",
      description: "CRM and marketing automation",
      cost: 890.0,
      billingCycle: BillingCycle.MONTHLY,
      status: SubscriptionStatus.TRIAL,
      startDate: months(-1),
      expiryDate: months(1),
      seatCount: 10,
      userId: bob.id,
      depts: [marketing.id],
    },
    {
      name: "Jira Software",
      vendorName: "Atlassian",
      description: "Agile project management",
      cost: 1200.0,
      billingCycle: BillingCycle.YEARLY,
      status: SubscriptionStatus.ACTIVE,
      startDate: months(-12),
      renewalDate: months(0),
      expiryDate: months(0),
      seatCount: 30,
      userId: alice.id,
      depts: [engineering.id, operations.id],
    },
    {
      name: "Figma Professional",
      vendorName: "Figma",
      description: "Collaborative UI/UX design",
      cost: 45.0,
      billingCycle: BillingCycle.MONTHLY,
      status: SubscriptionStatus.ACTIVE,
      startDate: months(-5),
      renewalDate: months(1),
      seatCount: 8,
      userId: bob.id,
      depts: [engineering.id, marketing.id],
    },
    {
      name: "AWS Business Support",
      vendorName: "Amazon",
      description: "Cloud infrastructure support plan",
      cost: 4500.0,
      billingCycle: BillingCycle.YEARLY,
      status: SubscriptionStatus.ACTIVE,
      startDate: months(-8),
      renewalDate: months(4),
      seatCount: 1,
      userId: alice.id,
      depts: [engineering.id, operations.id],
    },
    {
      name: "QuickBooks Online",
      vendorName: "Intuit",
      description: "Accounting and finance management",
      cost: 80.0,
      billingCycle: BillingCycle.MONTHLY,
      status: SubscriptionStatus.PAUSED,
      startDate: months(-10),
      renewalDate: months(-1),
      seatCount: 5,
      userId: bob.id,
      depts: [finance.id],
    },
    {
      name: "Zoom Business",
      vendorName: "Zoom",
      description: "Video conferencing platform",
      cost: 200.0,
      billingCycle: BillingCycle.MONTHLY,
      status: SubscriptionStatus.EXPIRED,
      startDate: months(-14),
      renewalDate: months(-2),
      expiryDate: months(-2),
      seatCount: 50,
      userId: admin.id,
      depts: [hr.id, operations.id],
    },
  ];

  for (const s of subs) {
    const { depts, ...fields } = s;
    await prisma.subscription.upsert({
      where: {
        unique_subscription_per_user: {
          name: fields.name,
          vendorName: fields.vendorName,
          userId: fields.userId,
        },
      },
      update: {},
      create: {
        ...fields,
        subscriptionDepartments: {
          create: depts.map((id) => ({ departmentId: id })),
        },
      },
    });
  }

  console.log(`✅  ${subs.length} subscriptions seeded`);
  console.log("");
  console.log("🔑  Login credentials:");
  console.log("   Admin: admin@nebulaworks.com  /  Admin@123");
  console.log("   User:  alice@nebulaworks.com  /  User@123");
}

main()
  .catch((e) => {
    console.error("❌  Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
