# DEPLOYMENT GUIDE — APNALOOP

---

## 1. Production Architecture (Vercel + Supabase)

- **Frontend Application**: Deployed on **Vercel** with global Edge routing.
- **Database & Auth Engine**: Hosted on **Supabase** (PostgreSQL 15+).

---

## 2. Database Migration Deployment Steps

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Open the Supabase SQL Editor.
3. Run the migrations in chronological order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_rpc_functions.sql`
   - `supabase/migrations/004_seed_data.sql`

---

## 3. Vercel Deployment Configuration

1. Import the GitHub repository into your Vercel dashboard.
2. In Project Settings $\to$ Environment Variables, configure:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   NEXT_PUBLIC_APP_URL=https://apnaloop.vercel.app
   ```
3. Deploy!
