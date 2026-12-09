import { desc, eq } from "drizzle-orm";
import { db } from "../../db";
import { enquiries } from "../../db/schema";
import type { CreateEnquiryInput } from "./enquiries.schema";

export const enquiriesRepo = {
  async create(input: CreateEnquiryInput) {
    const [row] = await db
      .insert(enquiries)
      .values({
        name: input.name,
        kitchenName: input.kitchenName,
        email: input.email.toLowerCase(),
        phone: input.phone,
        city: input.city ?? null,
        dailyMealsEstimate: input.dailyMealsEstimate ?? null,
        message: input.message ?? null,
      })
      .returning();
    return row;
  },

  listAll() {
    return db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
  },

  updateStatus(id: string, status: "NEW" | "CONTACTED" | "CONVERTED") {
    return db
      .update(enquiries)
      .set({ status })
      .where(eq(enquiries.id, id))
      .returning();
  },
};
