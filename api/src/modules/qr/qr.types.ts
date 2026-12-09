export interface QrTokenResult {
  token: string;
  menuId: string;
  mealType: "BREAKFAST" | "LUNCH" | "DINNER";
  expiresAt: Date;
}

export interface ScanQrInput {
  qrToken: string;
}
