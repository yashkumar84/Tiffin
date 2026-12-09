import { and, count, desc, eq, gte, ilike, lt, or, sql } from "drizzle-orm";
import { db } from "../../db";
import {
  customers,
  orders,
  passwordResetTokens,
  plans,
  tenants,
  users,
} from "../../db/schema";
import type { Role } from "./iam.permissions";
import type {
  ListUsersQuery,
  ListUsersResult,
  UpdateProfileInput,
} from "./iam.types";

export const iamRepo = {
  findTenantBySlug(slug: string) {
    return db
      .select()
      .from(tenants)
      .where(and(eq(tenants.slug, slug), eq(tenants.isActive, true)))
      .limit(1);
  },

  findTenantById(id: string) {
    return db
      .select({
        id: tenants.id,
        name: tenants.name,
        slug: tenants.slug,
        timezone: tenants.timezone,
        logoUrl: tenants.logoUrl,
      })
      .from(tenants)
      .where(eq(tenants.id, id))
      .limit(1);
  },

  updateTenantName(tenantId: string, name: string, logoUrl?: string | null) {
    return db
      .update(tenants)
      .set({
        name,
        ...(logoUrl !== undefined ? { logoUrl } : {}),
      })
      .where(eq(tenants.id, tenantId))
      .returning({
        id: tenants.id,
        name: tenants.name,
        slug: tenants.slug,
        timezone: tenants.timezone,
        logoUrl: tenants.logoUrl,
      });
  },

  findAnyTenantBySlug(slug: string) {
    return db
      .select({ id: tenants.id })
      .from(tenants)
      .where(eq(tenants.slug, slug))
      .limit(1);
  },

  createTenantWithOwner(input: {
    tenantName: string;
    tenantSlug: string;
    timezone: string;
    ownerName: string;
    email: string;
    passwordHash: string;
  }) {
    return db.transaction(async (tx) => {
      const [tenant] = await tx
        .insert(tenants)
        .values({
          name: input.tenantName,
          slug: input.tenantSlug,
          timezone: input.timezone,
        })
        .returning({
          id: tenants.id,
          name: tenants.name,
          slug: tenants.slug,
          timezone: tenants.timezone,
        });

      const [owner] = await tx
        .insert(users)
        .values({
          tenantId: tenant.id,
          name: input.ownerName,
          email: input.email,
          passwordHash: input.passwordHash,
          role: "PROVIDER",
        })
        .returning({
          id: users.id,
          tenantId: users.tenantId,
          name: users.name,
          email: users.email,
          role: users.role,
        });

      return { tenant, owner };
    });
  },

  findUserByEmail(tenantId: string, email: string) {
    return db
      .select()
      .from(users)
      .where(and(eq(users.tenantId, tenantId), eq(users.email, email)))
      .limit(1);
  },

  findSuperAdminByEmail(email: string) {
    return db
      .select({
        id: users.id,
        tenantId: users.tenantId,
        name: users.name,
        email: users.email,
        passwordHash: users.passwordHash,
        role: users.role,
        tenantName: tenants.name,
        tenantSlug: tenants.slug,
        tenantTimezone: tenants.timezone,
        tenantLogoUrl: tenants.logoUrl,
      })
      .from(users)
      .innerJoin(tenants, eq(users.tenantId, tenants.id))
      .where(and(eq(users.email, email), eq(users.role, "SUPER_ADMIN")))
      .limit(1);
  },

  findUserById(tenantId: string, userId: string) {
    return db
      .select()
      .from(users)
      .where(and(eq(users.tenantId, tenantId), eq(users.id, userId)))
      .limit(1);
  },

  findUserWithTenant(tenantId: string, userId: string) {
    return db
      .select({
        id: users.id,
        tenantId: users.tenantId,
        name: users.name,
        email: users.email,
        role: users.role,
        tenantName: tenants.name,
        tenantSlug: tenants.slug,
        tenantTimezone: tenants.timezone,
        tenantLogoUrl: tenants.logoUrl,
        phoneNo: customers.phoneNo,
        address: customers.address,
        wallet: customers.wallet,
        planName: plans.name,
      })
      .from(users)
      .innerJoin(tenants, eq(users.tenantId, tenants.id))
      .leftJoin(customers, eq(customers.userId, users.id))
      .leftJoin(plans, eq(customers.planId, plans.id))
      .where(and(eq(users.id, userId), eq(users.tenantId, tenantId)))
      .limit(1);
  },

  createUser(input: {
    tenantId: string;
    name: string;
    email: string;
    passwordHash: string;
    role: Role;
    planId?: string;
    phoneNo?: string;
    address?: string;
  }) {
    return db.transaction(async (tx) => {
      const [created] = await tx
        .insert(users)
        .values({
          tenantId: input.tenantId,
          name: input.name,
          email: input.email,
          passwordHash: input.passwordHash,
          role: input.role,
        })
        .returning({
          id: users.id,
          tenantId: users.tenantId,
          name: users.name,
          email: users.email,
          role: users.role,
        });

      if (input.role === "CUSTOMER") {
        await tx.insert(customers).values({
          tenantId: input.tenantId,
          userId: created.id,
          planId: input.planId ?? null,
          wallet: "0.00",
          phoneNo: input.phoneNo ?? null,
          address: input.address ?? null,
        });
      }

      return created;
    });
  },

  updatePassword(tenantId: string, userId: string, passwordHash: string) {
    return db
      .update(users)
      .set({ passwordHash })
      .where(and(eq(users.tenantId, tenantId), eq(users.id, userId)));
  },

  async updateProfile(
    tenantId: string,
    userId: string,
    input: UpdateProfileInput,
  ) {
    return db.transaction(async (tx) => {
      if (input.name) {
        await tx
          .update(users)
          .set({ name: input.name })
          .where(and(eq(users.tenantId, tenantId), eq(users.id, userId)));
      }
      if (input.phoneNo !== undefined || input.address !== undefined) {
        await tx
          .update(customers)
          .set({
            ...(input.phoneNo !== undefined ? { phoneNo: input.phoneNo } : {}),
            ...(input.address !== undefined ? { address: input.address } : {}),
          })
          .where(
            and(eq(customers.tenantId, tenantId), eq(customers.userId, userId)),
          );
      }
    });
  },

  createPasswordResetToken(input: {
    tenantId: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return db.insert(passwordResetTokens).values(input);
  },

  findPasswordResetToken(tokenHash: string) {
    return db
      .select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.tokenHash, tokenHash))
      .limit(1);
  },

  consumePasswordResetToken(
    tokenId: string,
    tenantId: string,
    userId: string,
    passwordHash: string,
  ) {
    return db.transaction(async (tx) => {
      await tx
        .update(passwordResetTokens)
        .set({ usedAt: new Date() })
        .where(eq(passwordResetTokens.id, tokenId));
      await tx
        .update(users)
        .set({ passwordHash })
        .where(and(eq(users.tenantId, tenantId), eq(users.id, userId)));
    });
  },

  async listUsers(
    tenantId: string,
    opts: ListUsersQuery,
  ): Promise<ListUsersResult> {
    const filters = [eq(users.tenantId, tenantId)];
    if (opts.role !== "ALL") {
      filters.push(eq(users.role, opts.role));
    }
    if (opts.search) {
      const pattern = `%${opts.search}%`;
      const searchCond = or(
        ilike(users.name, pattern),
        ilike(users.email, pattern),
      );
      if (searchCond) filters.push(searchCond);
    }

    const whereClause = and(...filters);
    const offset = (opts.page - 1) * opts.limit;

    const [rows, [{ total }]] = await Promise.all([
      db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
          createdAt: users.createdAt,
          customerId: customers.id,
          wallet: customers.wallet,
          planId: customers.planId,
          phoneNo: customers.phoneNo,
        })
        .from(users)
        .leftJoin(customers, eq(customers.userId, users.id))
        .where(whereClause)
        .orderBy(desc(users.createdAt))
        .limit(opts.limit)
        .offset(offset),
      db.select({ total: count() }).from(users).where(whereClause),
    ]);

    return { users: rows, total: Number(total) };
  },

  updateUserRole(
    tenantId: string,
    userId: string,
    role: "PROVIDER" | "CUSTOMER",
  ) {
    return db
      .update(users)
      .set({ role })
      .where(and(eq(users.tenantId, tenantId), eq(users.id, userId)))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      });
  },

  deleteUser(tenantId: string, userId: string) {
    return db
      .delete(users)
      .where(and(eq(users.tenantId, tenantId), eq(users.id, userId)))
      .returning({ id: users.id });
  },

  listAllTenants() {
    return db.select().from(tenants).orderBy(desc(tenants.createdAt));
  },

  updateTenantStatus(tenantId: string, isActive: boolean) {
    return db
      .update(tenants)
      .set({ isActive })
      .where(eq(tenants.id, tenantId))
      .returning();
  },

  findTenantOwner(tenantId: string) {
    return db
      .select({
        userId: users.id,
        ownerName: users.name,
        email: users.email,
        kitchenName: tenants.name,
        tenantSlug: tenants.slug,
      })
      .from(users)
      .innerJoin(tenants, eq(users.tenantId, tenants.id))
      .where(and(eq(users.tenantId, tenantId), eq(users.role, "PROVIDER")))
      .limit(1);
  },

  async getPlatformReports(monthStart: string) {
    const [allTenants, custCounts, orderStats, dueStats] = await Promise.all([
      db.select().from(tenants).orderBy(desc(tenants.createdAt)),
      db
        .select({ tenantId: customers.tenantId, total: count() })
        .from(customers)
        .groupBy(customers.tenantId),
      db
        .select({
          tenantId: orders.tenantId,
          ordersCount: count(),
          sales: sql<string>`COALESCE(SUM(${orders.totalAmt}), 0)`,
        })
        .from(orders)
        .where(
          and(eq(orders.status, "DELIVERED"), gte(orders.date, monthStart)),
        )
        .groupBy(orders.tenantId),
      db
        .select({
          tenantId: customers.tenantId,
          dues: sql<string>`COALESCE(SUM(ABS(${customers.wallet})), 0)`,
        })
        .from(customers)
        .where(lt(customers.wallet, "0.00"))
        .groupBy(customers.tenantId),
    ]);

    const custMap = new Map(
      custCounts.map((r) => [r.tenantId, Number(r.total)]),
    );
    const orderMap = new Map(
      orderStats.map((r) => [
        r.tenantId,
        { orders: Number(r.ordersCount), sales: Number(r.sales) },
      ]),
    );
    const dueMap = new Map(dueStats.map((r) => [r.tenantId, Number(r.dues)]));

    const tenantRows = allTenants.map((t) => {
      const ord = orderMap.get(t.id) ?? { orders: 0, sales: 0 };
      return {
        id: t.id,
        name: t.name,
        slug: t.slug,
        timezone: t.timezone,
        isActive: t.isActive,
        customerCount: custMap.get(t.id) ?? 0,
        ordersThisMonth: ord.orders,
        salesThisMonth: ord.sales.toFixed(2),
        pendingDues: (dueMap.get(t.id) ?? 0).toFixed(2),
      };
    });

    return {
      summary: {
        totalTenants: tenantRows.length,
        activeTenants: tenantRows.filter((t) => t.isActive).length,
        suspendedTenants: tenantRows.filter((t) => !t.isActive).length,
        totalCustomers: tenantRows.reduce((s, t) => s + t.customerCount, 0),
        totalOrdersThisMonth: tenantRows.reduce(
          (s, t) => s + t.ordersThisMonth,
          0,
        ),
        totalSalesThisMonth: tenantRows
          .reduce((s, t) => s + Number(t.salesThisMonth), 0)
          .toFixed(2),
      },
      tenants: tenantRows,
    };
  },
};
