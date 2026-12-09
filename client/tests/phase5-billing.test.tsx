import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AttendanceCalendar } from "@/features/billing/components/attendance-calendar";

describe("AttendanceCalendar", () => {
  it("computes unpaid amount and plate counts from DELIVERED orders", () => {
    render(
      <AttendanceCalendar
        title="Meal Attendance"
        month={12}
        year={2026}
        onShiftMonth={() => {}}
        orders={[
          {
            id: "1",
            date: "2026-12-09",
            type: "LUNCH",
            items: ["Paneer", "Roti only"],
            isAddOn: false,
            orderedFor: null,
            message: null,
            status: "DELIVERED",
            totalAmt: "60.00",
            paid: false,
          },
          {
            id: "2",
            date: "2026-12-09",
            type: "DINNER",
            items: ["Dal"],
            isAddOn: true,
            orderedFor: "Guest",
            message: null,
            status: "DELIVERED",
            totalAmt: "60.00",
            paid: true,
          },
        ]}
      />,
    );

    expect(screen.getByText("₹60.00")).toBeInTheDocument();
    expect(screen.getByText("Total Plates").nextElementSibling).toHaveTextContent("2");
  });
});
