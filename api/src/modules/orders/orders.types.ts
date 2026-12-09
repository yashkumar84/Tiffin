import type { MealType } from "../menus/menus.types";

export type OrderStatus =
  | "PLACED"
  | "SEEN"
  | "APPROVED"
  | "DELIVERED"
  | "CANCELLED";

export type FulfillmentType = "DELIVERY" | "DINE_IN";

export interface OrderItem {
  id: string;
  tenantId: string;
  customerId: string;
  menuId: string | null;
  date: string;
  type: MealType;
  items: string[];
  isAddOn: boolean;
  orderedFor: string | null;
  message: string | null;
  status: OrderStatus;
  fulfillmentType: FulfillmentType;
  totalAmt: string;
  paid: boolean;
  createdAt: Date;
}

export interface ProviderOrderRow extends OrderItem {
  customerName: string;
  customerEmail: string;
}

export interface PlaceOrderInput {
  type: MealType;
  items: string[];
  isAddOn: boolean;
  orderedFor: string | null;
  message: string | null;
  fulfillmentType: FulfillmentType;
}

export interface UpdateOrderInput {
  items: string[];
  orderedFor: string | null;
  message: string | null;
}
