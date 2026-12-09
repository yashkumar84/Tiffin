# Free Production Deployment Guide — AmbraneLabs (`ambranelabs.in`)

This setup runs **100% on free tiers**:
- **Database**: Neon PostgreSQL (Free)
- **Backend API**: Render Web Service (Free, Docker)
- **Frontend**: Vercel (Free, supports wildcard `*.ambranelabs.in`)
- **Email**: Resend (Free tier: 3,000 emails/month)

---

## 1. PostgreSQL on Neon (Free)
1. Sign up at [neon.tech](https://neon.tech) and create a project (`ambranelabs-prod`).
2. Copy the **Connection String** (`postgres://user:pass@ep-xxx.aws.neon.tech/neondb?sslmode=require`).

---

## 2. Backend API on Render (Free)
1. Push your repo to GitHub.
2. In [render.com](https://render.com) → **New Web Service** → connect your repo:
   - **Root Directory**: `api`
   - **Runtime**: `Docker` (uses `api/Dockerfile`)
   - **Instance Type**: `Free`
3. Add these **Environment Variables** in Render:

```env
NODE_ENV=production
PORT=4000
DATABASE_URL=<YOUR_NEON_CONNECTION_STRING>
JWT_ACCESS_SECRET=<GENERATE_64_CHAR_HEX>
JWT_REFRESH_SECRET=<GENERATE_64_CHAR_HEX>
ROOT_DOMAIN=ambranelabs.in
APP_URL=https://ambranelabs.in
CORS_ORIGIN=https://ambranelabs.in
RESEND_API_KEY=<YOUR_RESEND_API_KEY>
EMAIL_FROM=AmbraneLabs <noreply@ambranelabs.in>
SUPER_ADMIN_EMAIL=yashtyagi395@gmail.com
SUPER_ADMIN_PASSWORD=<YOUR_STRONG_ADMIN_PASSWORD>
SEED_DEMO=false
CLOUDINARY_CLOUD_NAME=<YOUR_CLOUDINARY_CLOUD_NAME>
CLOUDINARY_API_KEY=<YOUR_CLOUDINARY_API_KEY>
CLOUDINARY_API_SECRET=<YOUR_CLOUDINARY_API_SECRET>
```

4. In Render **Custom Domains**, add `api.ambranelabs.in` and follow Render's DNS `CNAME` instruction.
5. `api/Dockerfile` automatically runs `bun run start:prod` (`db:deploy` + `src/index.ts`) on startup, so your Neon migrations and `SUPER_ADMIN` account (`yashtyagi395@gmail.com`) will be initialized automatically when Render boots.

---

## 3. Frontend on Vercel (Free)
1. In [vercel.com](https://vercel.com) → **Add New Project** → import your GitHub repo:
   - **Root Directory**: `client`
   - **Framework Preset**: `Next.js`
2. Add Environment Variable:
   ```env
   NEXT_PUBLIC_API_URL=https://api.ambranelabs.in
   ```
3. In Vercel **Settings → Domains**, add:
   - `ambranelabs.in`
   - `*.ambranelabs.in`

---

## 4. Domain DNS (`ambranelabs.in`)
In your domain registrar (GoDaddy / Namecheap / Cloudflare):
- `@` (`ambranelabs.in`) → Vercel `A` record (`76.76.21.21`)
- `*` (`*.ambranelabs.in`) → Vercel `CNAME` (`cname.vercel-dns.com`)
- `api` (`api.ambranelabs.in`) → Render `CNAME` (`<your-service>.onrender.com`)

---

## 5. Resend Domain Verification (`ambranelabs.in`)
1. Go to [resend.com/domains](https://resend.com/domains) → **Add Domain** → `ambranelabs.in`.
2. Add the SPF/DKIM TXT/MX records shown by Resend to your DNS.
3. Once verified, emails sent from `AmbraneLabs <noreply@ambranelabs.in>` will deliver to any customer or kitchen owner email.

---

## 6. Super Admin Login
- **URL**: `https://ambranelabs.in/admin/login`
- **Email**: `yashtyagi395@gmail.com`
- **Password**: *(set via `SUPER_ADMIN_PASSWORD`)*

---

## Option B: Single VPS with Docker + Caddy (`docker-compose.prod.yml`)
If you deploy on a VPS (Hetzner / DigitalOcean / Hostinger / Oracle):
1. Point `ambranelabs.in` DNS to **Cloudflare**, add `A` records (`@`, `*`, `api` → your VPS IP), and create a Cloudflare API Token (`Zone:DNS:Edit`).
2. Create a root `.env` on the VPS with `DATABASE_URL` (Neon), `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `RESEND_API_KEY`, `SUPER_ADMIN_PASSWORD`, and `CLOUDFLARE_API_TOKEN`.
3. Run:
   ```bash
   docker compose -f docker-compose.prod.yml up -d --build
   ```
   Caddy automatically provisions wildcard HTTPS for `ambranelabs.in`, `api.ambranelabs.in`, and `*.ambranelabs.in`.

