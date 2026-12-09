"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ProviderAnalytics } from "../schemas";

interface AnalyticsChartsProps {
  analytics: ProviderAnalytics;
}

export function AnalyticsCharts({ analytics }: AnalyticsChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-lg border border-[#E7E5E4] bg-white p-5">
        <h2 className="text-sm font-semibold text-[#1C1917] mb-4">Orders (Last 7 Days)</h2>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.ordersLast7Days}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F4" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#78716C" }} axisLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#78716C" }} axisLine={false} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="orders"
                stroke="#EA580C"
                fill="#FFEDD5"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-lg border border-[#E7E5E4] bg-white p-5">
        <h2 className="text-sm font-semibold text-[#1C1917] mb-4">Monthly Delivered Sales (₹)</h2>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.monthlySales}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F4" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#78716C" }} axisLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#78716C" }} axisLine={false} />
              <Tooltip />
              <Bar dataKey="sales" fill="#EA580C" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

