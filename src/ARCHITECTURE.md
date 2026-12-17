# LOCAL WIRING - FOUNDATION COMMAND (Next.js)

**GLOBAL LAWS:**
All development in this repository strictly adheres to the Alternative Solutions Master Protocol. 
➔ [Refer to MASTER_ARCHITECTURE.md in the root directory]

**LOCAL PROJECT RULES (Exceptions & Specifics):**
1. **Framework:** This specific project utilizes Next.js App Router (`src/app/`).
2. **Routing:** All Stripe Webhooks must be routed through `src/app/api/webhooks/stripe/route.ts`.
3. **Database:** Supabase is utilized via `@supabase/ssr` for server-side component fetching.
4. **Route Registry Pattern (No Hardcoded URLs):** 
  - **The Rule:** Never use hardcoded URL strings (e.g., `href="/dashboard/settings"`) inside components, buttons, or server actions. 
  - **The Execution:** All internal navigation MUST utilize the `ROUTES` object imported from the central registry (`src/utils/glossary.ts`).
  - **The Why:** Decoupling the URL path from the UI component ensures the platform's routing structure can be refactored or rebranded from a single configuration file without causing broken links across the ecosystem.
  - **Example:** Always use `<Link href={ROUTES.DASHBOARD.SETTINGS}>` instead of `<Link href="/dashboard/settings">`.
5. **Dashboard UI Design System (Single Source of Truth):**
  - **The Rule:** Never hardcode repetitive card shells, hairline dividers, typography sizes, or button/input classes across `/dashboard/*` pages.
  - **The Execution:** All Admin Dashboard layout surfaces, hairline grids/lists, typography scales, and form controls MUST import `DASHBOARD_UI` from `@/components/dashboard/core/ui`.
  - **3-Layer Separation:**
    - *Data Layer:* Supabase queries & server actions (`src/app/actions/`).
    - *Copy / CMS Layer:* Static text & labels live strictly in `src/config/dashboard/` (zero Tailwind classes).
    - *UI Token Layer:* Shared Admin Dashboard look-and-feel lives strictly in `src/components/dashboard/core/ui.ts`.
  - **Layout Standard:** Use `DASHBOARD_UI.PANEL` + `DASHBOARD_UI.LIST` (`divide-y`) or `DASHBOARD_UI.HAIRLINE_GRID` (`gap-px`) instead of nesting bordered boxes inside boxes. Global sizing or contrast tweaks happen once in `ui.ts`.
6. **Security Architecture Law (Non-Negotiable):**
  - **Every `'use server'` Export Is a Public Endpoint:** Every exported Server Action MUST enforce server-side auth (`isAdminEmail()` or verified storefront ownership) on line 1 unless explicitly designed as a public intake form. Internal server helpers (e.g., `pulse.ts`) must NOT use `'use server'`.
  - **Never Trust Browser Input for Identity or Routing:** Never trust client-supplied `contactEmail`, `slug`, `stripe_customer_id`, `subscriptionId`, `role`, or `Origin` headers. Always fetch authoritative records from Supabase on the server, verify ALL passed IDs belong to the same tenant, and validate redirect/origin URLs against an explicit allowlist.
  - **Service Role Key (`SUPABASE_SERVICE_ROLE_KEY`) Requires Proof First:** Only use the Service Role client inside Admin-verified handlers (`isAdminEmail()`) or cryptographically verified webhooks/tokens (Stripe signature, shared webhook secret header, or HMAC token with `crypto.timingSafeEqual`). Never import or expose it in `'use client'` files.
  - **Zero Tables Ship Without RLS:** Every new Supabase table MUST enable Row Level Security (`ENABLE ROW LEVEL SECURITY`) in the same migration that creates it. Never use `USING (true)` on `INSERT`, `UPDATE`, `DELETE`, or any table holding PII, leads, tickets, profiles, or internal financials. Never allow non-admins to modify `profiles.role` or `storefronts` billing, status, slug, or design columns directly.
  - **Storage Buckets Are Locked by Owner, Size & File Type:** Public buckets (`client-assets`, `workshop_media`, `audio-logs`) may ONLY grant public `SELECT` (read)—never public `INSERT`, `UPDATE`, or `DELETE`. All uploads must enforce max file sizes and strict MIME/extension allowlists (block `.svg` and `.html` in public buckets).
  - **Safe Email Rendering & Privacy:** Render dynamic user input through React Email components or explicit HTML escaping, sanitize email subjects against header injection, and use `bcc` (never `to`) for multi-recipient broadcasts.
  - **Pre-Ship Security Gate:** Before marking any feature complete, verify: (1) Can an anonymous visitor invoke this route/action? (2) Can Client A access or mutate Client B's data by swapping an ID, slug, or Stripe customer ID? (3) Do all new tables and storage paths have tested RLS policies?