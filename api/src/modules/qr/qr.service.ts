import { randomBytes } from "node:crypto";
import { AppError } from "../../lib/errors";
import { menusService } from "../menus/menus.service";
import { qrRepo } from "./qr.repo";
import type { QrTokenResult } from "./qr.types";

export const qrService = {
  async generate(
    tenantId: string,
    actorUserId: string,
  ): Promise<QrTokenResult> {
    const todayMenu = await menusService.getToday(tenantId);
    if (!todayMenu) {
      throw new AppError(
        400,
        "Publish today's menu before generating a QR code",
      );
    }

    const token = randomBytes(24).toString("hex");
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await qrRepo.createToken({
      tenantId,
      token,
      menuId: todayMenu.id,
      expiresAt,
      createdBy: actorUserId,
    });

    return {
      token,
      menuId: todayMenu.id,
      mealType: todayMenu.type,
      expiresAt,
    };
  },

  async scanAndDeliver(tenantId: string, userId: string, qrToken: string) {
    const [valid] = await qrRepo.findValidToken(tenantId, qrToken);
    if (!valid) {
      throw new AppError(400, "QR code is invalid or expired");
    }

    const items = valid.menuOptions.slice(0, 2);
    const order = await qrRepo.scanAndDeliverAtomic({
      tenantId,
      userId,
      menuId: valid.menuId,
      date: valid.menuDate,
      type: valid.menuType,
      items: items.length > 0 ? items : ["Standard Plate"],
    });

    if (!order) {
      throw new AppError(404, "Customer profile not found");
    }

    return order;
  },
};
