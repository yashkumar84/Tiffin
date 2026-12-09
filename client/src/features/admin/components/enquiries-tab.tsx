"use client";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  type AdminEnquiryItem,
  type EnquiryStatus,
  useUpdateEnquiryStatus,
} from "../hooks/use-admin-enquiries";

interface EnquiriesTabProps {
  enquiries: AdminEnquiryItem[];
  isLoading: boolean;
}

export function EnquiriesTab({ enquiries, isLoading }: EnquiriesTabProps) {
  const updateStatus = useUpdateEnquiryStatus();

  if (isLoading) {
    return <p className="text-sm text-[#78716C]">Loading enquiries...</p>;
  }

  if (enquiries.length === 0) {
    return (
      <EmptyState
        title="No demo enquiries yet"
        description="Enquiries submitted from the AmbraneLabs home page will appear here."
      />
    );
  }

  return (
    <div className="rounded-lg border border-[#E7E5E4] bg-white overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead className="bg-[#FAF7F2] border-b border-[#E7E5E4]">
          <tr>
            <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Contact</th>
            <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Kitchen</th>
            <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Volume / City</th>
            <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Notes</th>
            <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Update</th>
          </tr>
        </thead>
        <tbody>
          {enquiries.map((e) => (
            <tr key={e.id} className="border-b border-[#E7E5E4] last:border-0 align-top">
              <td className="px-4 py-3">
                <p className="font-medium text-[#1C1917]">{e.name}</p>
                <p className="text-xs text-[#57534E]">{e.email}</p>
                <p className="text-xs text-[#78716C]">{e.phone}</p>
              </td>
              <td className="px-4 py-3 font-medium">{e.kitchenName}</td>
              <td className="px-4 py-3 text-xs text-[#57534E]">
                <p>{e.dailyMealsEstimate ?? "—"}</p>
                <p className="text-[#78716C]">{e.city ?? "—"}</p>
              </td>
              <td className="px-4 py-3 text-xs text-[#57534E] max-w-xs">
                {e.message || "—"}
              </td>
              <td className="px-4 py-3">
                <Badge
                  tone={
                    e.status === "CONVERTED"
                      ? "success"
                      : e.status === "CONTACTED"
                        ? "accent"
                        : "neutral"
                  }
                >
                  {e.status}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <select
                  value={e.status}
                  disabled={updateStatus.isPending}
                  onChange={(ev) =>
                    updateStatus.mutate({
                      id: e.id,
                      status: ev.target.value as EnquiryStatus,
                    })
                  }
                  className="h-8 rounded-md border border-[#E7E5E4] bg-white px-2 text-xs"
                >
                  <option value="NEW">NEW</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="CONVERTED">CONVERTED</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

