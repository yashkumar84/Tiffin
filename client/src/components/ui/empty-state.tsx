import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-[#D6D3D1] bg-white p-8 text-center">
      <h3 className="text-sm font-semibold text-[#1C1917]">{title}</h3>
      <p className="mt-1 text-sm text-[#57534E]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

