import { buildCustomerWelcomeEmail } from "../../lib/email-templates";
import { AppError } from "../../lib/errors";
import { sendEmail } from "../../lib/mailer";
import { iamRepo } from "../iam/iam.repo";
import { plansRepo } from "../plans/plans.repo";
import { customersRepo } from "./customers.repo";
import type {
  ListCustomersQuery,
  RegisterCustomerByProviderInput,
} from "./customers.types";

export const customersService = {
  list(tenantId: string, query: ListCustomersQuery) {
    return customersRepo.listByTenant(tenantId, query);
  },

  async registerByProvider(
    tenantId: string,
    input: RegisterCustomerByProviderInput,
  ) {
    const normalizedEmail = input.email.toLowerCase();
    const existing = await iamRepo.findUserByEmail(tenantId, normalizedEmail);
    if (existing.length > 0) {
      throw new AppError(
        409,
        "A user with this email already exists in this kitchen",
      );
    }

    if (input.planId) {
      const [plan] = await plansRepo.findById(tenantId, input.planId);
      if (!plan) {
        throw new AppError(404, "Selected plan not found in this kitchen");
      }
    }

    const passwordHash = await Bun.password.hash(input.password);
    const created = await iamRepo.createUser({
      tenantId,
      name: input.name,
      email: normalizedEmail,
      passwordHash,
      role: "CUSTOMER",
      planId: input.planId,
      phoneNo: input.phoneNo,
      address: input.address,
    });

    const [tenant] = await iamRepo.findTenantById(tenantId);
    const kitchenName = tenant?.name ?? "Your Kitchen";
    const tenantSlug = tenant?.slug ?? "app";
    const welcome = buildCustomerWelcomeEmail({
      kitchenName,
      tenantSlug,
      customerName: input.name,
      customerEmail: normalizedEmail,
      tempPassword: input.password,
    });

    await sendEmail({
      to: normalizedEmail,
      fromName: kitchenName,
      subject: welcome.subject,
      html: welcome.html,
    }).catch((err) => {
      console.error("Welcome email failed:", err);
    });

    return created;
  },

  async assignPlan(tenantId: string, customerId: string, planId: string) {
    const [plan] = await plansRepo.findById(tenantId, planId);
    if (!plan) {
      throw new AppError(404, "Plan not found in this kitchen");
    }

    const [updated] = await customersRepo.assignPlan(
      tenantId,
      customerId,
      planId,
    );
    if (!updated) {
      throw new AppError(404, "Customer not found");
    }
    return updated;
  },
};
