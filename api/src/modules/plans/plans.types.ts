export interface PlanItem {
  id: string;
  tenantId: string;
  name: string;
  monthlyPrice: string;
  breakfastPrice: string;
  lunchPrice: string;
  dinnerPrice: string;
  isDefault: boolean;
  createdAt: Date;
}

export interface CreatePlanInput {
  name: string;
  monthlyPrice: number;
  breakfastPrice: number;
  lunchPrice: number;
  dinnerPrice: number;
  isDefault: boolean;
}

export interface UpdatePlanInput {
  name?: string;
  monthlyPrice?: number;
  breakfastPrice?: number;
  lunchPrice?: number;
  dinnerPrice?: number;
  isDefault?: boolean;
}
