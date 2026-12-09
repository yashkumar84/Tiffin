import { z } from "zod";

export const registerUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  planId: z.string().uuid("Select a valid plan").optional().or(z.literal("")),
});

export const assignPlanSchema = z.object({
  planId: z.string().uuid("Select a valid plan"),
});

export type RegisterUserValues = z.infer<typeof registerUserSchema>;
export type AssignPlanValues = z.infer<typeof assignPlanSchema>;

export interface CustomerRow {
  userId: string;
  customerId: string;
  name: string;
  email: string;
  wallet: string;
  phoneNo: string | null;
  address: string | null;
  plan: { id: string; name: string; dinnerPrice: string } | null;
}

export interface CustomersListResponse {
  customers: CustomerRow[];
  total: number;
}

