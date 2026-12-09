import { getTodayInTimezone } from "../../lib/date";
import { buildWalletCreditedEmail } from "../../lib/email-templates";
import { AppError } from "../../lib/errors";
import { sendEmail } from "../../lib/mailer";
import { notificationsService } from "../notifications/notifications.service";
import { billingRepo } from "./billing.repo";

export const billingService = {
  async addAmount(
    tenantId: string,
    actorUserId: string,
    customerId: string,
    amount: number,
    note?: string,
  ) {
    const res = await billingRepo.addWalletAmountAtomic(
      tenantId,
      actorUserId,
      customerId,
      amount,
      note,
    );
    if (!res) {
      throw new AppError(404, "Customer not found");
    }
    await notificationsService.notifyCustomers(
      tenantId,
      [customerId],
      "Wallet Credited",
      `₹${amount.toFixed(2)} has been added to your meal wallet.${note ? ` (${note})` : ""}`,
    );

    const info = await billingRepo.findCustomerEmailInfo(tenantId, customerId);
    if (info) {
      const mail = buildWalletCreditedEmail({
        kitchenName: info.kitchenName,
        tenantSlug: info.tenantSlug,
        customerName: info.customerName,
        amount: amount.toFixed(2),
        newBalance: res.wallet,
        note,
      });
      await sendEmail({
        to: info.email,
        fromName: info.kitchenName,
        subject: mail.subject,
        html: mail.html,
      }).catch((err) => {
        console.error("Wallet credit email failed:", err);
      });
    }

    return res;
  },

  async getMyHistory(tenantId: string, userId: string) {
    const customerId = await billingRepo.findCustomerIdByUserId(
      tenantId,
      userId,
    );
    if (!customerId) {
      throw new AppError(404, "Customer profile not found");
    }
    return billingRepo.listWalletHistory(tenantId, customerId);
  },

  getCustomerHistory(tenantId: string, customerId: string) {
    return billingRepo.listWalletHistory(tenantId, customerId);
  },

  getCustomerOrdersByMonth(
    tenantId: string,
    customerId: string,
    month: number,
    year: number,
  ) {
    const mm = String(month).padStart(2, "0");
    const lastDay = new Date(year, month, 0).getDate();
    return billingRepo.listOrdersByCustomerDateRange(
      tenantId,
      customerId,
      `${year}-${mm}-01`,
      `${year}-${mm}-${String(lastDay).padStart(2, "0")}`,
    );
  },

  async getAnalytics(tenantId: string) {
    const tz = await billingRepo.findTenantTimezone(tenantId);
    const today = getTodayInTimezone(tz);
    return billingRepo.getAnalytics(tenantId, today);
  },

  async getRegister(
    tenantId: string,
    period: "weekly" | "monthly",
    date?: string,
  ) {
    const tz = await billingRepo.findTenantTimezone(tenantId);
    const anchor = date ?? getTodayInTimezone(tz);
    const d = new Date(`${anchor}T00:00:00Z`);

    let startDate: string;
    let endDate: string;
    if (period === "weekly") {
      const weekday = (d.getUTCDay() + 6) % 7; // Mon=0..Sun=6
      const mon = new Date(d);
      mon.setUTCDate(d.getUTCDate() - weekday);
      const sun = new Date(mon);
      sun.setUTCDate(mon.getUTCDate() + 6);
      startDate = mon.toISOString().slice(0, 10);
      endDate = sun.toISOString().slice(0, 10);
    } else {
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth() + 1;
      const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
      const mm = String(m).padStart(2, "0");
      startDate = `${y}-${mm}-01`;
      endDate = `${y}-${mm}-${String(lastDay).padStart(2, "0")}`;
    }

    const rows = await billingRepo.getAttendanceWalletRegister(
      tenantId,
      startDate,
      endDate,
    );
    return { period, startDate, endDate, rows };
  },
};
