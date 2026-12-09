import type { MealType } from "../menus/menus.types";

export interface MissingOrderRow {
  customerId: string;
  userId: string;
  name: string;
  email: string;
  planName: string;
  type: MealType;
  date: string;
}

export interface WastageEntryInput {
  customerId: string;
  type: MealType;
  date: string;
}

export interface AppliedWastageItem {
  customerId: string;
  totalAmt: string;
  balanceAfter: string;
}
