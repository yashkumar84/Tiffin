export type MealType = "BREAKFAST" | "LUNCH" | "DINNER";

export interface MenuItem {
  id: string;
  tenantId: string;
  date: string;
  type: MealType;
  options: string[];
  special: boolean;
  imageUrl: string | null;
  createdAt: Date;
}

export interface CreateMenuInput {
  type: MealType;
  options: string[];
  special: boolean;
  imageUrl?: string | null;
}

export interface UpdateMenuInput {
  type?: MealType;
  options?: string[];
  special?: boolean;
  imageUrl?: string | null;
}
