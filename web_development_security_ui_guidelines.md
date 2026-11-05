# Comprehensive Web Development, Security, & UI Guidelines

---

## 1. Essential Security Documentation Before Vibe Coding
*(Source: Video 1)*

Before building or vibe coding any application, create these essential security Markdown files in your project directory to guide your AI agents:

1. **`AUTH.md` (Who gets in, and how):**
   * Documents sign-up procedures (email verification).
   * Defines login policies (locking accounts after failed attempts).
   * Specifies session handling (auto-expiration rules).
   * Details password resets (one-time links) and access permissions.
   * Reference standard: **OWASP ASVS**.

2. **`SECURITY.md` (Rules your agent can never break):**
   * Strict ban on secrets in code (all keys must reside in `.env` variables).
   * Mandatory validation for every input (type, length, format checks).
   * Rate limiting rules on all public routes (capping requests per IP).
   * Reference standard: **OWASP A03 Injection**.

3. **`RLS_POLICIES.md` (Users see only their rows):**
   * Defines Postgres Row-Level Security (RLS) policies.
   * Maps out which database rows users can see (`SELECT`) vs. touch (`INSERT`, `UPDATE`, `DELETE`) using `auth.uid() = user_id`.

4. **`ENV.md` (Every key, and where it lives):**
   * Catalog of all API keys and environment variables.
   * Classifies each key by environment (`Server` vs. `Browser`) and visibility (`Private` vs. `Public`).
   * Explicitly ensures `.env` is included in `.gitignore`.

5. **`THREAT_MODEL.md` (Protect what, from whom?):**
   * Identifies critical assets to protect (user data, payments, API keys).
   * Lists potential threat vectors (bots, malicious users, scrapers).
   * Outlines defense strategies to prevent data leaks and account takeovers using frameworks like **STRIDE**.

---

## 2. Web Application Security Checklist & Best Practices
*(Source: `@BREAKINGBREACH`, `@SECUREDBYCASCO`, & Video Content)*

To prevent unauthorized access, data breaches, and unexpected infrastructure costs (e.g., AWS billing spikes), implement the following pre-launch security steps:

### OAuth Open Redirect Vulnerability Mitigation
* **The Vulnerability:** Hackers craft login links with malicious redirect parameters (e.g., `yourapp.com/callback?next=evil.io`). Unvalidated callback routes hand login tokens/session keys over to attacker-controlled servers, leading to total account takeover, customer data theft, and unauthorized payout settings changes.
* **How to Avoid:**
  1. **Exact Redirect Allowlist:** Enforce strict array matching for callback locations (`ALLOW_LIST = ["https://yourapp.com/callback"]`).
  2. **Never Trust Request Redirects:** Never blindly redirect based on query parameters (`res.redirect(req.query.next)`).
  3. **Use State Parameters:** Validate CSRF/state tokens (`req.query.state === session.state`) before processing auth responses.
  4. **Review OAuth Provider Settings:** Ensure callback URIs in Google Console, GitHub Developer Settings, etc., match exact allowlists.

### Pre-Launch Security Checklist (27 Checks)
1. **Authentication:** Set up proper server-issued session authentication (e.g., login/password hashing with Argon2id, session tokens).
2. **API Keys:** Store keys on server secret storage or environment variables (`.env`). Rotate keys regularly.
3. **Database Security:** Enforce strict access control per user/owner.
4. **HTTPS Enforcement:** Encrypt all data in transit across all endpoints.
5. **Password Hashing:** Use one-way hashing algorithms (e.g., Argon2id).
6. **Server-Side Validation:** Validate form submissions and payload parameters on the server.
7. **XSS Protection:** Encode output properly (e.g., render `<script>` tags as raw text).
8. **Logging & Monitoring:** Monitor activity logs for brute-force or suspicious activity.
9. **Admin Route Lockdown:** Enforce strict role-based verification for admin routes.
10. **Parameterized Queries:** Protect against SQL injections by binding input parameters as data.
11. **Environment Variables:** Clearly separate client bundles (public keys) from server-only secrets.
12. **Rate Limiting:** Implement rate limits across public endpoints.
13. **CORS Restrictions:** Set explicit `Access-Control-Allow-Origin` headers.
14. **Security Headers:** Enforce `Content-Security-Policy`, `Strict-Transport-Security`, and `X-Frame-Options: DENY`.
15. **Session Cookies:** Set cookies with `Secure`, `HttpOnly`, and `SameSite=Lax/Strict`.
16. **CSRF Protection:** Pass and verify CSRF tokens for state-changing requests.
17. **Password Reset Links:** Set strict expiration timers on reset links.
18. **File Upload Restrictions:** Filter file types, sizes, and content server-side.
19. **Price & Payment Verification:** Always validate payment amounts against server database/catalog prices.
20. **Disable Debug Mode:** Turn off verbose production debug pages.
21. **Update Vulnerable Dependencies:** Keep all packages patched.
22. **Remove Unused Packages:** Clean up unused libraries.
23. **Check Exposed Files:** Prevent public exposure of `.env.backup`, `db-dump.sql`, or `.git/config`.
24. **Scan Git History:** Clean up git logs to ensure keys were not committed.
25. **Revoke Compromised Keys:** Invalidate any leaked key immediately.
26. **Security Review / Audit:** Conduct systemic reviews across all application entry points.
27. **Automated Protection Testing:** Run integration tests to verify rate limits and access controls.

---

## 3. Web Performance & Scalability Checklist

### Web App Performance Optimization Checklist
*(Source: `@JOSHTHEAIGUY`)*

- [x] Compress images
- [x] Add lazy loading
- [x] Split code into chunks
- [x] Cache API responses
- [x] Add CDN
- [x] Minify JS and CSS
- [x] Index the database
- [x] Eliminate unnecessary re-renders
- [x] Debounce input handlers
- [x] Paginate large lists
- [x] Remove unused dependencies
- [x] Defer non-critical scripts
- [x] Loading skeletons
- [x] Load balancer
- [x] Compress API payloads
- [x] Database connection pooling
- [x] Cache expensive computed query results
- [x] Fix N+1 database queries
- [x] Enable server-side caching
- [x] Run Lighthouse audit

### 10 Things to Fix Before Scaling to 1,000 Users
*(Source: `@minutelet`)*

1. **Race Conditions:** Ensure atomic operations for concurrent database updates.
2. **N+1 Queries:** Optimize ORM queries to fetch relational data in batches.
3. **Error Tracking:** Set up centralized logging and tracking (e.g., Sentry, LogRocket).
4. **Rate Limits:** Prevent API abuse and billing exhaustion.
5. **Background Jobs:** Offload long-running tasks to async queues (e.g., Redis, BullMQ).
6. **Spend Alerts:** Set up cloud cost caps and alert thresholds on AWS/GCP/Vercel.
7. **Rollback Strategy:** Maintain zero-downtime deployment rollbacks.
8. **Live Database Management:** Provision auto-scaling database instances and replicas.
9. **Webhooks:** Build retry mechanisms and idempotent webhook handlers.
10. **Backups:** Implement automated, point-in-time database backups.

---

## 4. $0 Free Tech Stack for Launching Web Apps
*(Source: `@MAXJOHNSCN`)*

1. **Clerk (Authentication):** Handles logins, OAuth, and password resets.
2. **Resend (Email Delivery):** Up to 3,000 transactional/marketing emails/month free.
3. **Neon (Database):** Serverless Postgres database with branching.
4. **Cloudflare R2 (Object Storage):** 10 GB free file storage with **zero egress fees**.
5. **Cloudflare Pages (Hosting):** Continuous deployment via GitHub with unlimited traffic.
6. **Vercel (Deployment):** One-click serverless function and web app hosting.

---

## 5. Post-Domain Purchase Setup Checklist
*(Source: `@BUILDWITHNICO`)*

1. **Host App on a Subdomain:** Separate main domain (`yourdomain.com`) for marketing from application (`app.yourdomain.com`). Set CNAME record pointing `app` to host.
2. **Dedicated Email Subdomains:** Use `mail.yourdomain.com` for transactional emails and `news.yourdomain.com` for marketing. Configure SPF, DKIM, and DMARC.
3. **Enable Google Indexing:** Generate `sitemap.xml` for all public pages and submit it to Google Search Console.

---

## 6. Premium UI, Micro-Interactions, & Motion Design

### 4 Rules for Premium App Motion & UI Polish
*(Source: `@ceciliakimdesign`)*

1. **Animate State Changes (`numericText`):** Roll numbers during balance/value updates instead of jumping suddenly (`numericText` transition in SwiftUI).
2. **Optimal Animation Speeds (~0.2s):** Keep standard state animations around 0.2 seconds so the UI feels snappy, reserving grander celebration animations for major achievements (e.g., paying off a loan).
3. **Skeleton Loaders over Spinners:** Display subtle, pulsing layout outlines while loading data so users perceive faster load times.
4. **Live & Ambient Backgrounds:** Use subtle, slow-moving shaders (e.g., Metal shaders in iOS/SwiftUI). Pause animations in Low Power Mode or when `Reduce Motion` is enabled.

### 20 UI/UX Micro-Interactions Checklist
*(Source: `@murphmaxxing`)*

1. Skeleton loaders
2. Optimistic updates
3. Command menu (`Cmd+K`)
4. Shortcut hints
5. Undo toasts
6. Stale-while-revalidate
7. Pre-rendering
8. BlurHash placeholders
9. View transitions
10. Swipe-to-dismiss sheets
11. Interruptible animations
12. Predictive back
13. Hit slop (expanded touch targets)
14. Safe area insets
15. One-time code autofill
16. Tabular numbers
17. Balanced headlines
18. Continuous corners (squircles)
19. Idempotency keys
20. Amazon safe triangle

---

## 7. AI Agent Tools & Taste Skills

### AI Extension Tools
- **Agent Reach (`Agent-Reach`):** Open-source GitHub repository granting AI agents web browsing capabilities to read protected or anti-bot content across 13 platforms (e.g., Reddit, X/Twitter, LinkedIn, YouTube) without API fees.
- **Ponytail:** AI tool focused on reducing code volume (80–94% less code) and accelerating output execution while cutting API costs.

### AI Design & Taste Frameworks
1. **Taste Skill (`tasteskill.dev`):** `npx skills add Loomlore/taste-skill` — Framework providing controls for variance, motion, density, and pre-flight quality checks.
2. **Hallmark (`usehallmark.com`):** `npx skills add nutlope/hallmark -g` — Offers 21 themes, page structures, and 58 quality checks.
3. **UI UX Pro Max (`uupm.cc`):** `npx uupm init --ai on` — Searchable database containing color palettes, font pairings, UI styles, and UX rules.
4. **Hue (`hueapp.io`):** Extracts design systems from brand URLs or screenshots.
5. **Extract DESIGN.md (`stitch.withgoogle.com`):** Generates design tokens from codebases into a `DESIGN.md` file.
6. **shadcn/ui Skill (`ui.shadcn.com/docs/skills`):** `npx skills add shadcn/ui` — Integrates component composition patterns directly into agent context.
7. **Interface Design (`interface-design.dev`):** Stores layout decisions between AI conversations to maintain visual hierarchy.
8. **Better Typography (`jakub.kr/skills`):** `npx skills add jakubkretel/skills` — Enforces typography scales and line heights by role.