import { AppError } from "../../lib/errors";
import { notificationsRepo } from "./notifications.repo";
import type { SubmitFeedbackInput } from "./notifications.types";

export const notificationsService = {
  list(tenantId: string, userId: string) {
    return notificationsRepo.listByUser(tenantId, userId);
  },

  async deleteOne(tenantId: string, userId: string, id: string) {
    const [deleted] = await notificationsRepo.deleteOne(tenantId, userId, id);
    if (!deleted) throw new AppError(404, "Notification not found");
    return deleted;
  },

  async clearAll(tenantId: string, userId: string) {
    await notificationsRepo.clearAll(tenantId, userId);
    return { cleared: true };
  },

  async notifyProviders(tenantId: string, title: string, message: string) {
    try {
      const providerIds = await notificationsRepo.findUserIdsByRole(
        tenantId,
        "PROVIDER",
      );
      await notificationsRepo.createForUsers(
        tenantId,
        providerIds,
        title,
        message,
      );
    } catch (err) {
      console.error("Failed to notify providers:", err);
    }
  },

  async notifyCustomersByOrderIds(
    tenantId: string,
    orderIds: string[],
    title: string,
    message: string,
  ) {
    try {
      const customerIds = await notificationsRepo.findCustomerIdsByOrderIds(
        tenantId,
        orderIds,
      );
      await this.notifyCustomers(tenantId, customerIds, title, message);
    } catch (err) {
      console.error("Failed to notify customers by order:", err);
    }
  },

  async notifyCustomers(
    tenantId: string,
    customerIds: string[],
    title: string,
    message: string,
  ) {
    try {
      const userIds = await notificationsRepo.findUserIdsByCustomerIds(
        tenantId,
        customerIds,
      );
      await notificationsRepo.createForUsers(tenantId, userIds, title, message);
    } catch (err) {
      console.error("Failed to notify customers:", err);
    }
  },

  async sendMealSkip(tenantId: string, customerEmail: string, message: string) {
    const providerIds = await notificationsRepo.findUserIdsByRole(
      tenantId,
      "PROVIDER",
    );
    await notificationsRepo.createForUsers(
      tenantId,
      providerIds,
      `Meal Skip · ${customerEmail}`,
      message,
    );
    return { notifiedProviders: providerIds.length };
  },

  async sendAnnouncement(tenantId: string, message: string) {
    const customerIds = await notificationsRepo.findUserIdsByRole(
      tenantId,
      "CUSTOMER",
    );
    await notificationsRepo.createForUsers(
      tenantId,
      customerIds,
      "Kitchen Announcement",
      message,
    );
    return { notifiedCustomers: customerIds.length };
  },

  async getFeedbackStatus(tenantId: string, userId: string) {
    const customerId = await notificationsRepo.findCustomerIdByUserId(
      tenantId,
      userId,
    );
    if (!customerId) return { hasProvidedFeedback: false };
    const hasProvidedFeedback = await notificationsRepo.hasFeedback(
      tenantId,
      customerId,
    );
    return { hasProvidedFeedback };
  },

  async submitFeedback(
    tenantId: string,
    userId: string,
    input: SubmitFeedbackInput,
  ) {
    const customerId = await notificationsRepo.findCustomerIdByUserId(
      tenantId,
      userId,
    );
    if (!customerId) throw new AppError(404, "Customer profile not found");
    return notificationsRepo.submitFeedback(tenantId, customerId, input);
  },
};
