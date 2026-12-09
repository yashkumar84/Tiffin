import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { WalletTxItem } from "../schemas";

interface WalletLedgerTableProps {
  transactions: WalletTxItem[];
}

export function WalletLedgerTable({ transactions }: WalletLedgerTableProps) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        title="No wallet transactions yet"
        description="Wallet top-ups, meal debits, and wastage charges will appear here."
      />
    );
  }

  return (
    <div className="rounded-lg border border-[#E7E5E4] bg-white overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead className="bg-[#FAF7F2] border-b border-[#E7E5E4]">
          <tr>
            <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Date</th>
            <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Type</th>
            <th className="px-4 py-3 text-left font-semibold text-[#57534E]">Note</th>
            <th className="px-4 py-3 text-right font-semibold text-[#57534E]">Amount</th>
            <th className="px-4 py-3 text-right font-semibold text-[#57534E]">Balance</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const amt = Number(tx.amount);
            return (
              <tr key={tx.id} className="border-b border-[#E7E5E4] last:border-0">
                <td className="px-4 py-3 tabular-nums text-[#57534E]">
                  {new Date(tx.createdAt).toLocaleDateString("en-GB")}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={amt >= 0 ? "success" : "neutral"}>{tx.kind}</Badge>
                </td>
                <td className="px-4 py-3 text-[#57534E]">{tx.note ?? "—"}</td>
                <td
                  className={`px-4 py-3 text-right font-semibold tabular-nums ${
                    amt >= 0 ? "text-[#15803D]" : "text-[#B91C1C]"
                  }`}
                >
                  {amt >= 0 ? `+₹${amt.toFixed(2)}` : `-₹${Math.abs(amt).toFixed(2)}`}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">₹{tx.balanceAfter}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

