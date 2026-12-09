export const LANDING_FEATURES = [
  {
    tag: "MULTI-TENANCY",
    title: "Dedicated Kitchen Subdomains",
    desc: "Every tiffin kitchen runs on its own isolated subdomain (e.g. minipahadganj.ambranelabs.in) with custom logo, name, and strict data isolation.",
  },
  {
    tag: "FULFILLMENT",
    title: "Tiffin Delivery & Shop Dine-In",
    desc: "Customers choose doorstep tiffin delivery or dining at your shop counter. Providers filter and dispatch both queues effortlessly.",
  },
  {
    tag: "ATTENDANCE",
    title: "Breakfast, Lunch & Dinner Registers",
    desc: "Visual daily attendance sheets plus weekly and monthly registers so you never lose track of a single plate served.",
  },
  {
    tag: "BILLING",
    title: "Plan-Based Wallet Ledger",
    desc: "Automatic wallet debits using each customer's exact Breakfast, Lunch, or Dinner plan price — with instant email & in-app receipts.",
  },
  {
    tag: "COUNTER QR",
    title: "Instant QR Dine-In Check-In",
    desc: "Students scan your counter QR code to check in and auto-debit their meal in 2 seconds — zero register book handwriting.",
  },
  {
    tag: "BRANDING",
    title: "Food Photos & Custom Email Headers",
    desc: "Upload daily dish photos via Cloudinary and send welcome, OTP, and wallet alerts with your kitchen's own name in the email header.",
  },
];

export const ROLE_TABS = [
  {
    id: "owner",
    label: "Kitchen Owners",
    headline: "Control daily menus, dispatch, attendance, and dues from one screen.",
    bullets: [
      "Publish Breakfast, Lunch, and Dinner menus with dish photos in seconds",
      "Filter live orders by Delivery vs Dine-In and mark delivered in bulk",
      "Track weekly & monthly attendance registers and export CSV reports",
      "Add wallet funds, apply meal wastage charges, and broadcast announcements",
    ],
    metricLabel: "Avg. time saved daily",
    metricValue: "2.5 hrs",
  },
  {
    id: "customer",
    label: "Customers & Students",
    headline: "Order today's tiffin or check in at the shop counter in two taps.",
    bullets: [
      "Pick dishes from today's menu and choose Delivery or Eat at Shop (Dine-In)",
      "Check in instantly at the counter with the built-in QR scanner",
      "View transparent wallet balance, every meal debit, and top-up receipts",
      "Send meal-skip notices ahead of time and get live order status alerts",
    ],
    metricLabel: "Order placement time",
    metricValue: "< 15 sec",
  },
  {
    id: "admin",
    label: "Platform Super Admin",
    headline: "Onboard new kitchens, monitor platform revenue, and convert demo leads.",
    bullets: [
      "Provision new tenant subdomains and owner credentials in one click",
      "Monitor monthly orders, platform sales, and pending dues across all kitchens",
      "Review and update incoming Demo Enquiries directly from the admin tabs",
      "Suspend or activate kitchen portals anytime with instant subdomain enforcement",
    ],
    metricLabel: "New kitchen setup",
    metricValue: "60 sec",
  },
] as const;

export const PRICING_TIERS = [
  {
    name: "Starter Kitchen",
    price: "₹0",
    period: "/ month",
    desc: "Launch your digital tiffin portal with up to 30 active customers.",
    highlight: false,
    items: [
      "Dedicated kitchen subdomain",
      "Breakfast, Lunch & Dinner menus",
      "Delivery & Dine-In order tracking",
      "Automated wallet ledger",
    ],
  },
  {
    name: "Growth Kitchen",
    price: "₹999",
    period: "/ month",
    desc: "Built for busy tiffin centers & messes scaling daily operations.",
    highlight: true,
    items: [
      "Unlimited customers & meal plans",
      "Weekly & monthly attendance registers",
      "QR counter check-in & food photos",
      "Branded email & in-app notifications",
    ],
  },
  {
    name: "Multi-Branch Pro",
    price: "Custom",
    period: "",
    desc: "For multi-city kitchen chains and custom domain deployments.",
    highlight: false,
    items: [
      "Multiple kitchen subdomains",
      "Dedicated onboarding & data migration",
      "Custom domain & Resend email setup",
      "Priority WhatsApp & tech support",
    ],
  },
];

export const LANDING_FAQS = [
  {
    q: "How do dine-in students and delivery customers work together?",
    a: "When placing an order, customers select either Tiffin Delivery or Eat at Shop (Dine-In). Providers can filter by mode, or scan a QR code at the counter to record dine-in attendance and debit the wallet automatically.",
  },
  {
    q: "How are meal prices deducted from customer wallets?",
    a: "Each customer is assigned a plan with separate Breakfast, Lunch, and Dinner rates. When an order is marked delivered (or checked in via QR/attendance), the exact plan price is debited atomically with a full ledger entry.",
  },
  {
    q: "Do customers get notified when I add money to their wallet?",
    a: "Yes. Every wallet credit triggers both a live in-app notification badge and a branded email showing the credited amount and updated balance.",
  },
  {
    q: "Can each kitchen have its own name, logo, and subdomain?",
    a: "Yes. Every kitchen gets its own subdomain (e.g. minipahadganj.ambranelabs.in) and can upload its logo and kitchen name under Profile Settings.",
  },
];
