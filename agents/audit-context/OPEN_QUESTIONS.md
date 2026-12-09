# Open Business-Rule Questions for Owner Confirmation

Because backend source code is not available, the following rules cannot be verified from `app.js` alone and should be confirmed by the website owner before finalizing the new backend:

1. **Meal Pricing & Wallet Deduction Rules**:
   - When a customer has a monthly plan (`monthlyPrice`), are daily meals deducted from `wallet`, or only when they exceed/differ from the plan, or is `wallet` purely a prepaid pay-per-meal balance (`breakfastPrice`, `lunchPrice`, `dinnerPrice`)?
   - Is an Add-On / Extra order always ₹60 per plate (as shown in the frontend confirmation modal), or does it vary by plan/menu?
   - When `order.paid` flips from `false` (`PENDING`) to `true` (`PAID`), what triggers it? (e.g., immediately when `wallet >= 0` at delivery, or only when `addAmount` settles negative dues?)
2. **Meal Wastage Charge (`mealWastageCharge`)**:
   - What exact amount is charged when a customer misses an expected meal? (e.g., full meal price for that slot, fixed penalty, or percentage?)
   - Which customers are included in `Missing Orders` (`getUsersWithoutOrders`)? (All customers with an active plan, or only non-skipped customers?)
3. **Order Cutoff & Editing Windows**:
   - Are there specific daily cutoff times for placing, editing, or cancelling `BREAKFAST`, `LUNCH`, and `DINNER` orders (beyond the frontend's `status === "PLACED"` and `date >= today` check)?
   - Note: `app.js` uses UTC `toISOString().split("T")[0]` for "today"; should the new backend use `Asia/Kolkata` (IST) dates?
4. **QR Code Delivery (`generateQRToken` / `scanAndDelivered`)**:
   - How long should a generated QR token remain valid?
   - When a customer scans the QR code, which items are auto-selected from the current menu?
5. **Public Signup (`auth/register`)**:
   - Should customers be allowed to self-register on `/login`, or should registration remain provider-only (`/a/users` -> `registerUser`)?
6. **Analytics & Pending Payments**:
   - How should `Payments Pending` on `/a` be defined? (e.g., sum of `abs(wallet)` for all customers with `wallet < 0`, or sum of unpaid `orders.totalAmt`?)
   - Should `Monthly Sales` count delivered order totals or actual wallet top-up payments received?

