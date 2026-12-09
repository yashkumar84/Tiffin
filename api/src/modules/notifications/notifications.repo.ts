import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "../../db";
import {
  customers,
  feedback,
  notifications,
  orders,
  users,
} from "../../db/schema";
import type {
  NotificationItem,
  SubmitFeedbackInput,
} from "./notifications.types";

export const notificationsRepo = {
  listByUser(tenantId: string, userId: string): Promise<NotificationItem[]> {
    return db
      .select({
        id: notifications.id,
        title: notifications.title,
        message: notifications.message,
        isRead: notifications.isRead,
        createdAt: notifications.createdAt,
      })
      .from(notifications)
      .where(
        and(
          eq(notifications.tenantId, tenantId),
          eq(notifications.userId, userId),
        ),
      )
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  },

  deleteOne(tenantId: string, userId: string, id: string) {
    return db
      .delete(notifications)
      .where(
        and(
          eq(notifications.tenantId, tenantId),
          eq(notifications.userId, userId),
          eq(notifications.id, id),
        ),
      )
      .returning({ id: notifications.id });
  },

  clearAll(tenantId: string, userId: string) {
    return db
      .delete(notifications)
      .where(
        and(
          eq(notifications.tenantId, tenantId),
          eq(notifications.userId, userId),
        ),
      );
  },

  async findUserIdsByRole(
    tenantId: string,
    role: "PROVIDER" | "CUSTOMER",
  ): Promise<string[]> {
    const rows = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.tenantId, tenantId), eq(users.role, role)));
    return rows.map((r) => r.id);
  },

  async createForUsers(
    tenantId: string,
    userIds: string[],
    title: string,
    message: string,
  ) {
    if (userIds.length === 0) return;
    await db.insert(notifications).values(
      userIds.map((userId) => ({
        tenantId,
        userId,
        title,
        message,
      })),
    );
  },

  async findCustomerIdByUserId(
    tenantId: string,
    userId: string,
  ): Promise<string | null> {
    const [row] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(
        and(eq(customers.tenantId, tenantId), eq(customers.userId, userId)),
      )
      .limit(1);
    return row?.id ?? null;
  },

  async findUserIdsByCustomerIds(
    tenantId: string,
    customerIds: string[],
  ): Promise<string[]> {
    if (customerIds.length === 0) return [];
    const rows = await db
      .select({ userId: customers.userId })
      .from(customers)
      .where(
        and(
          eq(customers.tenantId, tenantId),
          inArray(customers.id, customerIds),
        ),
      );
    return [...new Set(rows.map((r) => r.userId))];
  },

  async findCustomerIdsByOrderIds(
    tenantId: string,
    orderIds: string[],
  ): Promise<string[]> {
    if (orderIds.length === 0) return [];
    const rows = await db
      .select({ customerId: orders.customerId })
      .from(orders)
      .where(and(eq(orders.tenantId, tenantId), inArray(orders.id, orderIds)));
    return [...new Set(rows.map((r) => r.customerId))];
  },

  async hasFeedback(tenantId: string, customerId: string): Promise<boolean> {
    const [row] = await db
      .select({ id: feedback.id })
      .from(feedback)
      .where(
        and(
          eq(feedback.tenantId, tenantId),
          eq(feedback.customerId, customerId),
        ),
      )
      .limit(1);
    return Boolean(row);
  },

  async submitFeedback(
    tenantId: string,
    customerId: string,
    input: SubmitFeedbackInput,
  ) {
    const [created] = await db
      .insert(feedback)
      .values({
        tenantId,
        customerId,
        rating: input.rating,
        customMessages: input.customMessages,
        suggestion: input.suggestion ?? null,
      })
      .returning();
    return created;
  },
};
