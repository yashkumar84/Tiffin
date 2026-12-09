import type { AdminTenantReportRow } from "../hooks/use-admin-tenants";

export function exportTenantsCsv(tenants: AdminTenantReportRow[]) {
  if (tenants.length === 0) return;
  const header = ["Kitchen", "Slug", "Status", "Customers", "MonthOrders", "MonthSales", "PendingDues"];
  const lines = tenants.map((t) =>
    [
      `"${t.name.replaceAll('"', '""')}"`,
      t.slug,
      t.isActive ? "ACTIVE" : "SUSPENDED",
      t.customerCount,
      t.ordersThisMonth,
      t.salesThisMonth,
      t.pendingDues,
    ].join(","),
  );
  const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "platform-tenants-report.csv";
  a.click();
  URL.revokeObjectURL(url);
}
