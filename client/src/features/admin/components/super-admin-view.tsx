"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Plus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { InputField } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/ui/stat-card";
import { type RegisterKitchenValues, registerKitchenSchema } from "@/features/iam/schemas";
import {
  useAdminReports,
  useCreateAdminTenant,
  useSendTenantCredentials,
  useToggleTenantStatus,
} from "../hooks/use-admin-tenants";
import { useAdminEnquiries } from "../hooks/use-admin-enquiries";
import { exportTenantsCsv } from "../utils/export-csv";
import { EnquiriesTab } from "./enquiries-tab";

export function SuperAdminView() {
  const { data: report, isLoading } = useAdminReports();
  const { data: enquiries = [], isLoading: enquiriesLoading } = useAdminEnquiries();
  const createTenant = useCreateAdminTenant();
  const toggleStatus = useToggleTenantStatus();
  const sendCredentials = useSendTenantCredentials();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"kitchens" | "enquiries">("kitchens");

  const newEnquiriesCount = enquiries.filter((e) => e.status === "NEW").length;

  const tenants = report?.tenants ?? [];
  const summary = report?.summary;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterKitchenValues>({
    resolver: zodResolver(registerKitchenSchema),
    defaultValues: { tenantName: "", tenantSlug: "", ownerName: "", email: "", password: "" },
  });

  const onSubmit = (values: RegisterKitchenValues) => {
    createTenant.mutate(values, {
      onSuccess: () => {
        reset();
        setModalOpen(false);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Platform Tenants &amp; Reports</h1>
          <p className="text-sm text-[#57534E]">
            Onboard kitchens, monitor monthly volume, and manage subdomain access.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" disabled={tenants.length === 0} onClick={() => exportTenantsCsv(tenants)}>
            <Download className="h-4 w-4" />
            Export Report
          </Button>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Tenant
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Kitchens" value={summary?.totalTenants ?? 0} />
        <StatCard label="Active Kitchens" value={summary?.activeTenants ?? 0} tone="success" />
        <StatCard label="Total Customers" value={summary?.totalCustomers ?? 0} />
        <StatCard
          label="Platform Sales (Month)"
          value={`₹${summary?.totalSalesThisMonth ?? "0.00"}`}
          tone="success"
        />
      </div>

      <div className="flex gap-2 border-b border-[#E7E5E4]">
        <button
          type="button"
          onClick={() => setActiveTab("kitchens")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === "kitchens"
              ? "border-[#EA580C] text-[#EA580C]"
              : "border-transparent text-[#57534E] hover:text-[#1C1917]"
          }`}
        >
          Kitchens &amp; Reports ({tenants.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("enquiries")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === "enquiries"
              ? "border-[#EA580C] text-[#EA580C]"
              : "border-transparent text-[#57534E] hover:text-[#1C1917]"
          }`}
        >
          Demo Enquiries
          {newEnquiriesCount > 0 && (
            <span className="rounded-full bg-[#EA580C] px-2 py-0.5 text-[11px] font-bold text-white">
              {newEnquiriesCount}
            </span>
          )}
        </button>
      </div>

      {activeTab === "enquiries" ? (
        <EnquiriesTab enquiries={enquiries} isLoading={enquiriesLoading} />
      ) : isLoading ? (
        <p className="text-sm text-[#78716C]">Loading platform report...</p>
      ) : tenants.length === 0 ? (
        <EmptyState title="No tenants yet" description="Add your first kitchen tenant to begin." />
      ) : (
        <div className="rounded-lg border border-[#E7E5E4] bg-white overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#FAF7F2] border-b border-[#E7E5E4]">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Kitchen</th>
                <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Subdomain</th>
                <th className="px-4 py-3 text-right font-semibold text-[#57534E]">Customers</th>
                <th className="px-4 py-3 text-right font-semibold text-[#57534E]">Month Orders</th>
                <th className="px-4 py-3 text-right font-semibold text-[#57534E]">Month Sales</th>
                <th className="px-4 py-3 text-right font-semibold text-[#57534E]">Pending Dues</th>
                <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Action</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((t) => (
                <tr key={t.id} className="border-b border-[#E7E5E4] last:border-0">
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#57534E]">{t.slug}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{t.customerCount}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{t.ordersThisMonth}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#15803D]">₹{t.salesThisMonth}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#B91C1C]">₹{t.pendingDues}</td>
                  <td className="px-4 py-3">
                    <Badge tone={t.isActive ? "success" : "danger"}>
                      {t.isActive ? "ACTIVE" : "SUSPENDED"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={toggleStatus.isPending}
                      onClick={() => toggleStatus.mutate({ id: t.id, isActive: !t.isActive })}
                    >
                      {t.isActive ? "Suspend" : "Activate"}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={sendCredentials.isPending}
                      onClick={() => sendCredentials.mutate(t.id)}
                    >
                      Send Credentials
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onOpenChange={setModalOpen} title="Add Kitchen Tenant">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <InputField id="sa-tname" label="Kitchen Name" error={errors.tenantName?.message} {...register("tenantName")} />
          <InputField id="sa-tslug" label="Subdomain Slug" error={errors.tenantSlug?.message} {...register("tenantSlug")} />
          <InputField id="sa-oname" label="Owner Name" error={errors.ownerName?.message} {...register("ownerName")} />
          <InputField id="sa-email" type="email" label="Owner Email" error={errors.email?.message} {...register("email")} />
          <InputField id="sa-pass" type="password" label="Owner Password" error={errors.password?.message} {...register("password")} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createTenant.isPending}>
              {createTenant.isPending ? "Creating..." : "Create Tenant"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
