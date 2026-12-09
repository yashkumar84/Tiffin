import { and, eq } from "drizzle-orm";
import { getTodayInTimezone } from "../lib/date";
import { db } from "./index";
import { customers, menus, plans, tenants, users } from "./schema";

export async function runSeed() {
  const superAdminEmail = (
    process.env.SUPER_ADMIN_EMAIL ?? "yashtyagi395@gmail.com"
  ).toLowerCase();
  const superAdminPassword =
    process.env.SUPER_ADMIN_PASSWORD ?? "YashAdmin#2026!";
  const defaultSlug = process.env.DEFAULT_TENANT_SLUG ?? "annapurna-kitchen";
  const defaultName =
    process.env.DEFAULT_TENANT_NAME ?? "Annapurna Home Kitchen";

  let [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.slug, defaultSlug))
    .limit(1);

  if (!tenant) {
    [tenant] = await db
      .insert(tenants)
      .values({
        name: defaultName,
        slug: defaultSlug,
        timezone: "Asia/Kolkata",
      })
      .returning();
    console.info(`Created default tenant "${defaultSlug}".`);
  }

  const [existingSuperAdmin] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.tenantId, tenant.id), eq(users.email, superAdminEmail)))
    .limit(1);

  const superAdminHash = await Bun.password.hash(superAdminPassword);
  if (!existingSuperAdmin) {
    await db.insert(users).values({
      tenantId: tenant.id,
      name: "Yash Tyagi (Super Admin)",
      email: superAdminEmail,
      passwordHash: superAdminHash,
      role: "SUPER_ADMIN",
    });
    console.info(`Seeded SUPER_ADMIN account: ${superAdminEmail}`);
  } else {
    await db
      .update(users)
      .set({ passwordHash: superAdminHash, role: "SUPER_ADMIN" })
      .where(eq(users.id, existingSuperAdmin.id));
    console.info(`Updated SUPER_ADMIN credentials for "${superAdminEmail}".`);
  }

  if (process.env.SEED_DEMO !== "false") {
    let [defaultPlan] = await db
      .select()
      .from(plans)
      .where(and(eq(plans.tenantId, tenant.id), eq(plans.isDefault, true)))
      .limit(1);

    if (!defaultPlan) {
      [defaultPlan] = await db
        .insert(plans)
        .values({
          tenantId: tenant.id,
          name: "Standard Monthly",
          monthlyPrice: "3000.00",
          breakfastPrice: "40.00",
          lunchPrice: "60.00",
          dinnerPrice: "60.00",
          isDefault: true,
        })
        .returning();
    }

    const [existingProvider] = await db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          eq(users.tenantId, tenant.id),
          eq(users.email, "owner@annapurna.local"),
        ),
      )
      .limit(1);

    if (!existingProvider) {
      await db.insert(users).values({
        tenantId: tenant.id,
        name: "Meera Sharma",
        email: "owner@annapurna.local",
        passwordHash: await Bun.password.hash("provider123"),
        role: "PROVIDER",
      });
    }

    const [existingCustomer] = await db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          eq(users.tenantId, tenant.id),
          eq(users.email, "aarav@annapurna.local"),
        ),
      )
      .limit(1);

    if (!existingCustomer) {
      const [custUser] = await db
        .insert(users)
        .values({
          tenantId: tenant.id,
          name: "Aarav Verma",
          email: "aarav@annapurna.local",
          passwordHash: await Bun.password.hash("customer123"),
          role: "CUSTOMER",
        })
        .returning();

      await db.insert(customers).values({
        tenantId: tenant.id,
        userId: custUser.id,
        planId: defaultPlan.id,
        wallet: "500.00",
        phoneNo: "9876543210",
        address: "Sector 14, Gurgaon",
      });
    }

    const today = getTodayInTimezone("Asia/Kolkata");
    const existingMenus = await db
      .select({ id: menus.id })
      .from(menus)
      .where(and(eq(menus.tenantId, tenant.id), eq(menus.date, today)))
      .limit(1);

    if (existingMenus.length === 0) {
      await db.insert(menus).values([
        {
          tenantId: tenant.id,
          date: today,
          type: "BREAKFAST",
          options: ["Poha", "Aloo Paratha", "Masala Chai"],
          special: false,
        },
        {
          tenantId: tenant.id,
          date: today,
          type: "LUNCH",
          options: ["Dal Tadka", "Paneer Butter Masala", "Jeera Aloo"],
          special: false,
        },
        {
          tenantId: tenant.id,
          date: today,
          type: "DINNER",
          options: ["Rajma Masala", "Mix Veg", "Boondi Raita"],
          special: false,
        },
      ]);
      console.info(`Seeded sample menus for ${today}.`);
    }
  }
}

if (import.meta.main) {
  runSeed()
    .then(() => {
      console.info("Seed completed successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
