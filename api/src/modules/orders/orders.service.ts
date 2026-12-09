import { db } from "../../db";
import { getTodayInTimezone } from "../../lib/date";
import { AppError } from "../../lib/errors";
import { resolveEffectiveMealPrice } from "../../lib/pricing";
import type { MealType } from "../menus/menus.types";
import { notificationsService } from "../notifications/notifications.service";
import { ordersRepo } from "./orders.repo";
import type { PlaceOrderInput, UpdateOrderInput } from "./orders.types";

export const ordersService = {
  async placeOrder(tenantId: string, userId: string, input: PlaceOrderInput) {
    const [cust] = await ordersRepo.findCustomerWithPlan(tenantId, userId);
    if (!cust) {
      throw new AppError(404, "Customer profile not found");
    }

    const tz = await ordersRepo.findTenantTimezone(tenantId);
    const today = getTodayInTimezone(tz);
    const price = await resolveEffectiveMealPrice(
      db,
      tenantId,
      input.type,
      cust,
    );

    const created = await ordersRepo.create(
      tenantId,
      cust.customerId,
      today,
      price.toFixed(2),
      input,
    );
    const modeLabel =
      input.fulfillmentType === "DINE_IN" ? "Dine-In" : "Delivery";
    await notificationsService.notifyProviders(
      tenantId,
      `New ${input.type} Order (${modeLabel})`,
      `Items: ${input.items.join(", ")}`,
    );
    return created;
  },

  async getMyOrders(
    tenantId: string,
    userId: string,
    month: number,
    year: number,
  ) {
    const [cust] = await ordersRepo.findCustomerWithPlan(tenantId, userId);
    if (!cust) {
      throw new AppError(404, "Customer profile not found");
    }
    const mm = String(month).padStart(2, "0");
    const lastDay = new Date(year, month, 0).getDate();
    return ordersRepo.findMyByDateRange(
      tenantId,
      cust.customerId,
      `${year}-${mm}-01`,
      `${year}-${mm}-${String(lastDay).padStart(2, "0")}`,
    );
  },

  async getLatestOrder(tenantId: string, userId: string) {
    const [cust] = await ordersRepo.findCustomerWithPlan(tenantId, userId);
    if (!cust) {
      throw new AppError(404, "Customer profile not found");
    }
    const [latest] = await ordersRepo.findLatestByCustomer(
      tenantId,
      cust.customerId,
    );
    return latest ?? null;
  },

  async updateOrder(
    tenantId: string,
    userId: string,
    orderId: string,
    input: UpdateOrderInput,
  ) {
    const [cust] = await ordersRepo.findCustomerWithPlan(tenantId, userId);
    if (!cust) throw new AppError(404, "Customer profile not found");

    const [existing] = await ordersRepo.findByIdForCustomer(
      tenantId,
      cust.customerId,
      orderId,
    );
    if (!existing) throw new AppError(404, "Order not found");

    const tz = await ordersRepo.findTenantTimezone(tenantId);
    const today = getTodayInTimezone(tz);
    if (existing.status !== "PLACED" || existing.date < today) {
      throw new AppError(
        400,
        "Only today or future PLACED orders can be edited",
      );
    }

    return ordersRepo.updateByCustomer(
      tenantId,
      cust.customerId,
      orderId,
      input,
    );
  },

  async cancelOrder(tenantId: string, userId: string, orderId: string) {
    const [cust] = await ordersRepo.findCustomerWithPlan(tenantId, userId);
    if (!cust) throw new AppError(404, "Customer profile not found");

    const [existing] = await ordersRepo.findByIdForCustomer(
      tenantId,
      cust.customerId,
      orderId,
    );
    if (!existing) throw new AppError(404, "Order not found");

    const tz = await ordersRepo.findTenantTimezone(tenantId);
    const today = getTodayInTimezone(tz);
    if (existing.status !== "PLACED" || existing.date < today) {
      throw new AppError(
        400,
        "Only today or future PLACED orders can be cancelled",
      );
    }

    return ordersRepo.cancelByCustomer(tenantId, cust.customerId, orderId);
  },

  async getProviderOrdersByDate(tenantId: string, date?: string) {
    const tz = await ordersRepo.findTenantTimezone(tenantId);
    const targetDate = date ?? getTodayInTimezone(tz);
    return ordersRepo.findByDateForProvider(tenantId, targetDate);
  },

  markSeen(tenantId: string, orderIds: string[]) {
    return ordersRepo.bulkUpdateStatus(tenantId, orderIds, "SEEN");
  },

  async markDelivered(
    tenantId: string,
    actorUserId: string,
    orderIds: string[],
  ) {
    const result = await ordersRepo.bulkDeliverWithWalletDebit(
      tenantId,
      actorUserId,
      orderIds,
    );
    if (result.orderIds.length > 0) {
      await notificationsService.notifyCustomersByOrderIds(
        tenantId,
        result.orderIds,
        "Order Delivered",
        "Your meal order has been marked as delivered.",
      );
    }
    return result;
  },

  async cancelByProvider(tenantId: string, orderIds: string[]) {
    const updated = await ordersRepo.bulkUpdateStatus(
      tenantId,
      orderIds,
      "CANCELLED",
    );
    if (updated.length > 0) {
      await notificationsService.notifyCustomersByOrderIds(
        tenantId,
        updated.map((o) => o.id),
        "Order Cancelled",
        "Your meal order was cancelled by the kitchen.",
      );
    }
    return updated;
  },

  async getDailyAttendance(tenantId: string, date?: string) {
    const tz = await ordersRepo.findTenantTimezone(tenantId);
    const targetDate = date ?? getTodayInTimezone(tz);
    return ordersRepo.getDailyAttendanceSheet(tenantId, targetDate);
  },

  async markAttendance(
    tenantId: string,
    actorUserId: string,
    input: { customerId: string; date: string; type: MealType },
  ) {
    const order = await ordersRepo.markAttendanceAtomic(
      tenantId,
      actorUserId,
      input,
    );
    if (!order) {
      throw new AppError(404, "Customer not found");
    }
    return order;
  },
};
