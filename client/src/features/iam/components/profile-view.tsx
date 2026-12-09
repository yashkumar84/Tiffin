"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { InputField } from "@/components/ui/input";
import { useChangePassword, useMe, useUpdateProfile, useUpdateTenant } from "../hooks/use-iam";
import {
  type ChangePasswordValues,
  type UpdateProfileValues,
  type UpdateTenantValues,
  changePasswordSchema,
  updateProfileSchema,
  updateTenantSchema,
} from "../schemas";

export function ProfileView() {
  const { data, isLoading } = useMe(true);
  const updateProfile = useUpdateProfile();
  const updateTenant = useUpdateTenant();
  const changePassword = useChangePassword();

  const tenantForm = useForm<UpdateTenantValues>({
    resolver: zodResolver(updateTenantSchema),
    values: { name: data?.tenant.name ?? "", logoUrl: data?.tenant.logoUrl ?? null },
  });
  const logoUrl = tenantForm.watch("logoUrl");

  const profileForm = useForm<UpdateProfileValues>({
    resolver: zodResolver(updateProfileSchema),
    values: {
      name: data?.user.name ?? "",
      phoneNo: data?.user.customer?.phoneNo ?? "",
      address: data?.user.customer?.address ?? "",
    },
  });

  const passwordForm = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { oldPassword: "", newPassword: "", confirmPassword: "" },
  });

  if (isLoading) {
    return <p className="text-sm text-[#78716C]">Loading profile...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Profile Settings</h1>
          <p className="text-sm text-[#57534E]">Manage your account details and password.</p>
        </div>
        {data?.user.role && <Badge tone="accent">{data.user.role}</Badge>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {data?.user.role === "PROVIDER" && (
          <form
            onSubmit={tenantForm.handleSubmit((v) => updateTenant.mutate(v))}
            className="rounded-lg border border-[#E7E5E4] bg-white p-6 space-y-4"
            noValidate
          >
            <h2 className="font-semibold text-base">Kitchen Branding</h2>
            <p className="text-xs text-[#78716C]">
              Shown in the portal header and outgoing email sender name.
            </p>
            <InputField
              id="tenantName"
              label="Kitchen Name"
              placeholder="e.g. Minipahadganj"
              error={tenantForm.formState.errors.name?.message}
              {...tenantForm.register("name")}
            />
            <ImageUploadField
              label="Kitchen Logo (Optional)"
              folder="logos"
              value={logoUrl}
              onChange={(url) => tenantForm.setValue("logoUrl", url)}
            />
            <Button type="submit" disabled={updateTenant.isPending}>
              {updateTenant.isPending ? "Saving..." : "Save Kitchen Name"}
            </Button>
          </form>
        )}

        {data?.user.role === "CUSTOMER" && (
          <form
            onSubmit={profileForm.handleSubmit((v) => updateProfile.mutate(v))}
            className="rounded-lg border border-[#E7E5E4] bg-white p-6 space-y-4"
            noValidate
          >
            <h2 className="font-semibold text-base">Contact &amp; Delivery Info</h2>
            <InputField
              id="name"
              label="Full Name"
              error={profileForm.formState.errors.name?.message}
              {...profileForm.register("name")}
            />
            <InputField
              id="phoneNo"
              label="Phone Number"
              error={profileForm.formState.errors.phoneNo?.message}
              {...profileForm.register("phoneNo")}
            />
            <InputField
              id="address"
              label="Delivery Address"
              error={profileForm.formState.errors.address?.message}
              {...profileForm.register("address")}
            />
            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? "Saving..." : "Save Info"}
            </Button>
          </form>
        )}

        <form
          onSubmit={passwordForm.handleSubmit((v) =>
            changePassword.mutate(v, { onSuccess: () => passwordForm.reset() }),
          )}
          className="rounded-lg border border-[#E7E5E4] bg-white p-6 space-y-4"
          noValidate
        >
          <h2 className="font-semibold text-base">Change Password</h2>
          <InputField
            id="oldPassword"
            type="password"
            label="Current Password"
            error={passwordForm.formState.errors.oldPassword?.message}
            {...passwordForm.register("oldPassword")}
          />
          <InputField
            id="newPassword"
            type="password"
            label="New Password"
            error={passwordForm.formState.errors.newPassword?.message}
            {...passwordForm.register("newPassword")}
          />
          <InputField
            id="confirmPassword"
            type="password"
            label="Confirm New Password"
            error={passwordForm.formState.errors.confirmPassword?.message}
            {...passwordForm.register("confirmPassword")}
          />
          <Button type="submit" disabled={changePassword.isPending}>
            {changePassword.isPending ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </div>
    </div>
  );
}

