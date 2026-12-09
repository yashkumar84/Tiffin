import { createHash } from "node:crypto";
import { Hono } from "hono";
import { env } from "../../config/env";
import { AppError } from "../../lib/errors";
import {
  type AuthVariables,
  requireAuth,
  requirePermission,
} from "../../middleware/auth";
import { PERMISSIONS } from "../iam/iam.permissions";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_BYTES = 5 * 1024 * 1024;

export const uploadsRoutes = new Hono<{ Variables: AuthVariables }>();

uploadsRoutes.post(
  "/image",
  requireAuth,
  requirePermission(PERMISSIONS.MENU_WRITE),
  async (c) => {
    if (
      !env.CLOUDINARY_CLOUD_NAME ||
      !env.CLOUDINARY_API_KEY ||
      !env.CLOUDINARY_API_SECRET
    ) {
      throw new AppError(
        503,
        "Image uploads require CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in environment variables.",
      );
    }

    const body = await c.req.parseBody();
    const file = body.file;
    if (!(file instanceof File)) {
      throw new AppError(400, "Image file is required");
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      throw new AppError(400, "Only JPG, PNG, WebP, or GIF images are allowed");
    }
    if (file.size > MAX_BYTES) {
      throw new AppError(400, "Image must be 5 MB or smaller");
    }

    const folderKind = body.folder === "logos" ? "logos" : "menus";
    const { tenantId } = c.get("user");
    const folder = `ambranelabs/${tenantId}/${folderKind}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const sigPayload = `folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
    const signature = createHash("sha1").update(sigPayload).digest("hex");

    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    form.append("timestamp", String(timestamp));
    form.append("api_key", env.CLOUDINARY_API_KEY);
    form.append("signature", signature);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body: form },
    );

    if (!res.ok) {
      const text = await res.text();
      throw new AppError(502, `Cloudinary upload failed: ${text}`);
    }

    const data = (await res.json()) as {
      secure_url: string;
      public_id: string;
    };
    return c.json(
      {
        success: true,
        data: { url: data.secure_url, publicId: data.public_id },
      },
      201,
    );
  },
);

