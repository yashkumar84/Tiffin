"use client";

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Trash2, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePlans } from "@/features/plans/hooks/use-plans";
import { useCustomers, useDeleteCustomerUser } from "../hooks/use-users";
import type { CustomerRow } from "../schemas";
import { AssignPlanModal } from "./assign-plan-modal";
import { RegisterUserModal } from "./register-user-modal";

const col = createColumnHelper<CustomerRow>();

export function UsersView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [paidStatus, setPaidStatus] = useState<"all" | "paid" | "not-paid">("all");
  const [registerOpen, setRegisterOpen] = useState(false);
  const [assigning, setAssigning] = useState<CustomerRow | null>(null);

  const { data, isLoading } = useCustomers({ page, limit: 10, search, paidStatus });
  const { data: plans = [] } = usePlans();
  const deleteUser = useDeleteCustomerUser();

  const columns = useMemo(
    () => [
      col.accessor("name", { header: "Name" }),
      col.accessor("email", { header: "Email" }),
      col.display({
        id: "plan",
        header: "Plan",
        cell: (info) => {
          const p = info.row.original.plan;
          return <Badge tone={p ? "accent" : "neutral"}>{p?.name ?? "No Plan"}</Badge>;
        },
      }),
      col.accessor("wallet", {
        header: "Wallet",
        cell: (info) => {
          const num = Number(info.getValue());
          return (
            <span className={`font-semibold tabular-nums ${num < 0 ? "text-[#B91C1C]" : "text-[#15803D]"}`}>
              ₹{num.toFixed(2)}
            </span>
          );
        },
      }),
      col.display({
        id: "actions",
        header: "Actions",
        cell: (info) => {
          const row = info.row.original;
          return (
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => setAssigning(row)}>
                Assign Plan
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => deleteUser.mutate(row.userId)}
                className="text-[#B91C1C] hover:bg-[#FEE2E2]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          );
        },
      }),
    ],
    [deleteUser],
  );

  const table = useReactTable({
    data: data?.customers ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / 10));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
          <p className="text-sm text-[#57534E]">Manage kitchen members, plans, and balances.</p>
        </div>
        <Button onClick={() => setRegisterOpen(true)}>
          <UserPlus className="h-4 w-4" />
          Register Customer
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="flex-1 min-w-[220px] rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
        />
        <select
          value={paidStatus}
          onChange={(e) => {
            setPaidStatus(e.target.value as "all" | "paid" | "not-paid");
            setPage(1);
          }}
          className="rounded-md border border-[#D6D3D1] bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Status</option>
          <option value="paid">Paid (≥ ₹0)</option>
          <option value="not-paid">Dues (&lt; ₹0)</option>
        </select>
      </div>

      <div className="rounded-lg border border-[#E7E5E4] bg-white overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-[#FAF7F2] border-b border-[#E7E5E4]">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th key={h.id} className="text-left px-4 py-3 font-semibold text-[#57534E]">
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#78716C]">
                  Loading customers...
                </td>
              </tr>
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#78716C]">
                  No customers found.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="border-b border-[#E7E5E4] last:border-0">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-xs text-[#57534E]">
            Page {page} of {totalPages}
          </span>
          <Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}

      <RegisterUserModal open={registerOpen} onOpenChange={setRegisterOpen} plans={plans} />
      <AssignPlanModal customer={assigning} onClose={() => setAssigning(null)} plans={plans} />
    </div>
  );
}

