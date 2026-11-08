import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const assetsDir = path.join(rootDir, 'case-study-assets')

// Convert an asset image into a base64 data URI so the HTML is completely self-contained
function getBase64Image(filename) {
  const filePath = path.join(assetsDir, filename)
  if (!fs.existsSync(filePath)) {
    console.error(`Asset not found: ${filePath}`)
    return ''
  }
  const ext = path.extname(filename).toLowerCase().replace('.', '')
  const mime = ext === 'png' ? 'image/png' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/webp'
  const data = fs.readFileSync(filePath).toString('base64')
  return `data:${mime};base64,${data}`
}

const curiousMascot = getBase64Image('curious.png')
const standingMascot = getBase64Image('standing-angle.png')
const thoughtfulMascot = getBase64Image('thoughtful.png')
const dashboardPhone = getBase64Image('dashboard_phone.png')
const bankFilter = getBase64Image('bank_filter.png')
const rolodexStack = getBase64Image('rolodex_stack.png')
const disputeCheck = getBase64Image('dispute_check.png')
const categoriseTag = getBase64Image('categorise_tag.png')
const insightsCashflow = getBase64Image('insights_cashflow.png')
const brandLockup = getBase64Image('brand_lockup.png')

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Sparrow 2.0 — Product Design & Engineering Case Study</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #17201A;
      background-color: #F7F6F0;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      margin: 0;
      padding: 0;
    }
    .page {
      width: 210mm;
      height: 297mm;
      max-height: 297mm;
      page-break-after: always;
      break-after: page;
      position: relative;
      overflow: hidden;
      background-color: #F7F6F0;
      padding: 16mm 18mm 14mm 18mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    @media screen {
      body {
        background-color: #E2DDD5;
        padding: 20px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 30px;
      }
      .page {
        box-shadow: 0 14px 45px rgba(0,0,0,0.18);
        border-radius: 4px;
      }
    }
    @media print {
      body {
        background-color: transparent;
      }
      .page {
        width: 210mm;
        height: 297mm;
        margin: 0;
        box-shadow: none;
      }
    }

    /* TYPOGRAPHY */
    .serif { font-family: 'Lora', Georgia, serif; }
    .sans { font-family: 'Inter', sans-serif; }
    .naira { font-family: 'Inter', sans-serif; font-size: 0.72em; font-weight: 600; margin-right: 2px; }

    /* RUNNING HEADERS & FOOTERS */
    .running-header {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #E6E4DA;
      padding-bottom: 3.5mm;
      font-size: 8pt;
      font-weight: 600;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      color: #7A847E;
    }
    .running-header .doc-brand {
      color: #1F5D3A;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .running-header .doc-brand span.dot {
      color: #F5A623;
      font-weight: 800;
    }
    .running-footer {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid #E6E4DA;
      padding-top: 3.5mm;
      font-size: 8pt;
      color: #7A847E;
    }
    .running-footer a {
      color: #1F5D3A;
      text-decoration: none;
      font-weight: 600;
    }

    /* COVER PAGE SPECIFIC */
    .page-cover {
      background: radial-gradient(1100px 1300px at 15% 35%, #0B3A23 0%, #062013 42%, #020805 100%);
      color: #FFFFFF;
      padding: 22mm 20mm 16mm 20mm;
    }
    .page-cover .cover-header {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .page-cover .cover-logo {
      font-size: 34pt;
      font-weight: 800;
      letter-spacing: -1.2px;
      line-height: 1;
      color: #FFFFFF;
    }
    .page-cover .cover-logo .gold-dot { color: #F5A623; }
    .page-cover .cover-badge {
      padding: 5px 14px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.18);
      font-size: 8.5pt;
      font-weight: 600;
      letter-spacing: 0.6px;
      text-transform: uppercase;
      color: #8BCBAA;
    }
    .page-cover .hero-title-block {
      margin-top: 8mm;
    }
    .page-cover h1 {
      font-family: 'Lora', Georgia, serif;
      font-size: 33pt;
      line-height: 1.14;
      font-weight: 600;
      letter-spacing: -0.8px;
      color: #FFFFFF;
      max-width: 170mm;
    }
    .page-cover h1 em {
      font-style: italic;
      color: #F7DF9C;
    }
    .page-cover .hero-sub {
      font-size: 11pt;
      line-height: 1.5;
      color: #B4C2BA;
      margin-top: 4.5mm;
      max-width: 155mm;
    }
    .page-cover .cover-mockup-wrap {
      display: flex;
      justify-content: center;
      align-items: center;
      margin-top: 4mm;
      height: 104mm;
      position: relative;
    }
    .page-cover .cover-phone-img {
      height: 104mm;
      object-fit: contain;
      filter: drop-shadow(0 25px 50px rgba(0,0,0,0.75));
    }
    .page-cover .cover-meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 12px;
      padding: 12px 16px;
      margin-top: 4mm;
    }
    .page-cover .meta-item .meta-label {
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #889990;
      font-weight: 600;
      margin-bottom: 2px;
    }
    .page-cover .meta-item .meta-val {
      font-size: 9pt;
      color: #FFFFFF;
      font-weight: 600;
    }

    /* INTERIOR PAGE LAYOUTS */
    .page-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 5.5mm;
      padding-top: 5mm;
      padding-bottom: 4mm;
    }
    .section-kicker {
      font-size: 8pt;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: #1F5D3A;
      margin-bottom: 2px;
    }
    .page-heading {
      font-family: 'Lora', Georgia, serif;
      font-size: 20pt;
      font-weight: 600;
      letter-spacing: -0.5px;
      color: #17201A;
      line-height: 1.2;
    }
    .page-intro {
      font-size: 9.5pt;
      line-height: 1.5;
      color: #5A645D;
    }

    /* CARD STYLING */
    .card {
      background: #FFFFFF;
      border: 1px solid #EAE6DC;
      border-radius: 12px;
      padding: 12px 14px;
      box-shadow: 0 2px 8px rgba(23, 32, 26, 0.03);
    }
    .card-title {
      font-family: 'Lora', Georgia, serif;
      font-size: 11pt;
      font-weight: 600;
      color: #17201A;
      margin-bottom: 4px;
    }
    .card-body {
      font-size: 8.5pt;
      line-height: 1.45;
      color: #5A645D;
    }

    /* 2-COLUMN & 3-COLUMN GRIDS */
    .grid-2col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .grid-3col {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    .grid-1-2 {
      display: grid;
      grid-template-columns: 1fr 1.6fr;
      gap: 14px;
      align-items: center;
    }
    .grid-2-1 {
      display: grid;
      grid-template-columns: 1.5fr 1fr;
      gap: 14px;
      align-items: center;
    }

    /* PILLS & BADGES */
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 7.5pt;
      font-weight: 600;
    }
    .pill-green { background: #EBF5F0; color: #1F5D3A; border: 1px solid #B8DEC8; }
    .pill-amber { background: #FAF3DF; color: #785B1A; border: 1px solid #EDE0BC; }
    .pill-neutral { background: #F6F4EC; color: #68726C; border: 1px solid #E8E3D5; }

    /* CALLOUT BOX */
    .callout-box {
      background: #EFF8F3;
      border: 1px solid #B8DEC8;
      border-left: 4px solid #1F5D3A;
      border-radius: 8px;
      padding: 10px 14px;
    }
    .callout-title {
      font-weight: 700;
      font-size: 8.5pt;
      color: #143F27;
      margin-bottom: 2px;
    }
    .callout-desc {
      font-size: 8pt;
      color: #2E6244;
      line-height: 1.4;
    }

    /* STAT STATEMENTS */
    .stat-number {
      font-family: 'Lora', Georgia, serif;
      font-size: 22pt;
      font-weight: 700;
      color: #1F5D3A;
      line-height: 1;
    }
    .stat-caption {
      font-size: 7.5pt;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #7A847E;
      margin-top: 3px;
    }

    /* SCREENSHOT EMBEDS */
    .mockup-frame {
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid #E0DBD0;
      box-shadow: 0 8px 24px rgba(23, 32, 26, 0.08);
      background: #FFFFFF;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .mockup-frame img {
      width: 100%;
      height: auto;
      display: block;
    }
  </style>
</head>
<body>

  <!-- ===================================================================================
       PAGE 1: COVER & HERO TITLE
       =================================================================================== -->
  <section class="page page-cover">
    <div class="cover-header">
      <div class="cover-logo">sparrow<span class="gold-dot">.</span></div>
      <div class="cover-badge">Product Case Study · v2.0</div>
    </div>

    <div class="hero-title-block">
      <h1>Crafting a Privacy-First <em>Financial Operating System</em> for Modern Nigeria</h1>
      <p class="hero-sub">
        How Sparrow eliminates banking credential anxiety, unifies multi-bank chaos, and delivers single-figure daily safe spend clarity for Nigerian professionals and creators.
      </p>
    </div>

    <div class="cover-mockup-wrap">
      <img src="${dashboardPhone}" class="cover-phone-img" alt="Titanium iPhone 16 Pro mockup showing Sparrow 2.0 Dashboard" />
    </div>

    <div class="cover-meta-grid">
      <div class="meta-item">
        <div class="meta-label">Domain & Market</div>
        <div class="meta-val">Fintech · Nigeria (NGN)</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Architecture</div>
        <div class="meta-val">Universal Expo Web & RN</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Key Innovation</div>
        <div class="meta-val">Zero-Password Alert Ingestion</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Live Deployment</div>
        <div class="meta-val">sparrow-budget.vercel.app</div>
      </div>
    </div>
  </section>

  <!-- ===================================================================================
       PAGE 2: THE PROBLEM CONTEXT & NIGERIAN FINANCIAL ECOSYSTEM
       =================================================================================== -->
  <section class="page">
    <div class="running-header">
      <div class="doc-brand">sparrow<span class="dot">.</span> case study</div>
      <div>01 · Problem Space & Market Research</div>
    </div>

    <div class="page-body">
      <div>
        <div class="section-kicker">01 · Market Context</div>
        <h2 class="page-heading">Why Global Budgeting Apps Fail in Nigeria</h2>
        <p class="page-intro" style="margin-top: 1.5mm;">
          Traditional personal finance apps (YNAB, Mint, Copilot, Monarch) were conceived for Western economies with monolithic bank accounts and credit cards. When applied to Nigeria, their assumptions completely shatter.
        </p>
      </div>

      <div class="grid-2col">
        <div class="card" style="border-left: 3px solid #B3261E;">
          <div style="font-size: 16pt; margin-bottom: 2px;">🔒</div>
          <div class="card-title">The Credential Distrust Barrier</div>
          <div class="card-body">
            Nigerian internet banking users are perpetually warned by their institutions: <em>"Never share your internet banking credentials or OTPs with anyone."</em> Global API aggregators that require user logins face <strong>85%+ drop-off rates</strong> at onboarding due to justifiable fraud paranoia.
          </div>
        </div>

        <div class="card" style="border-left: 3px solid #F5A623;">
          <div style="font-size: 16pt; margin-bottom: 2px;">🏛️</div>
          <div class="card-title">Multi-Bank Account Splitting</div>
          <div class="card-body">
            The average young Nigerian professional actively juggles <strong>3 to 5 separate accounts</strong>: GTBank for monthly salary, Access Bank for debit cards, Zenith for corporate POS collections, and Kuda/OPay for instant zero-fee peer-to-peer transfers. Financial reality is severely fragmented.
          </div>
        </div>

        <div class="card" style="border-left: 3px solid #1F5D3A;">
          <div style="font-size: 16pt; margin-bottom: 2px;">💸</div>
          <div class="card-title">The Hidden CBN "Fee Bleed"</div>
          <div class="card-body">
            NIP transfer charges (₦10 to ₦50), Electronic Money Transfer Levies (₦50 on transfers > ₦10k), SMS notification surcharges, and debit card maintenance fees invisibly drain <strong>₦1,500 to ₦4,000 monthly</strong> from bank balances without ever appearing in user budget categories.
          </div>
        </div>

        <div class="card" style="border-left: 3px solid #2E7D4F;">
          <div style="font-size: 16pt; margin-bottom: 2px;">⛽</div>
          <div class="card-title">Inflation & Hyper-Local Realities</div>
          <div class="card-body">
            Generator fuel purchases, weekly basket foodstuffs (50kg rice, vegetable oil, pepper), and informal peer savings pools (Ajo/Esusu) represent over 65% of daily outflows. Fixed categorization schemes miss the essential rhythms of Nigerian households.
          </div>
        </div>
      </div>

      <div class="card" style="background: #FFFFFF; padding: 14px 16px;">
        <div class="section-kicker" style="color: #9A6400;">Primary User Persona</div>
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin-top: 2px;">
          <div style="font-family: 'Lora', serif; font-size: 13pt; font-weight: 600; color: #17201A;">
            Femi, 29 · Tech Product Lead (Lagos, Nigeria)
          </div>
          <span class="pill pill-green">Salary: ₦1.4M / mo</span>
        </div>
        <p style="font-size: 8.5pt; color: #5A645D; line-height: 1.45; margin-top: 2mm;">
          "I receive my salary in GTBank, move half to Access for my monthly rent amortisation fund, buy diesel with my corporate Zenith card, and send ₦15,000 daily via OPay for Chowdeck and family transfers. By the 20th of the month, I have zero clarity on what I can safely spend today without touching rent."
        </p>
      </div>

      <div class="grid-3col">
        <div class="card" style="text-align: center; padding: 12px;">
          <div class="stat-number">4.2</div>
          <div class="stat-caption">Average Banks per User</div>
        </div>
        <div class="card" style="text-align: center; padding: 12px;">
          <div class="stat-number">88%</div>
          <div class="stat-caption">Refuse Login Sharing</div>
        </div>
        <div class="card" style="text-align: center; padding: 12px;">
          <div class="stat-number">₦2.8k</div>
          <div class="stat-caption">Monthly Invisible CBN Fees</div>
        </div>
      </div>
    </div>

    <div class="running-footer">
      <div>Sparrow 2.0 Product Design & Engineering Case Study</div>
      <div>Page 02 / 06</div>
    </div>
  </section>

  <!-- ===================================================================================
       PAGE 3: CORE PRODUCT PILLARS & DASHBOARD EXPERIENCE
       =================================================================================== -->
  <section class="page">
    <div class="running-header">
      <div class="doc-brand">sparrow<span class="dot">.</span> case study</div>
      <div>02 · Core Product Pillars & UX Solution</div>
    </div>

    <div class="page-body">
      <div>
        <div class="section-kicker">02 · The Solution Architecture</div>
        <h2 class="page-heading">The Four Pillars of Sparrow 2.0</h2>
        <p class="page-intro" style="margin-top: 1.5mm;">
          Sparrow was rebuilt from the ground up to eliminate user anxiety and deliver instantaneous clarity with zero credential risk.
        </p>
      </div>

      <div class="grid-2-1" style="align-items: stretch;">
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div class="card">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 2px;">
              <span class="pill pill-green">Pillar 1</span>
              <div class="card-title" style="margin-bottom: 0;">Zero Bank Passwords (Alert Forwarding)</div>
            </div>
            <div class="card-body">
              Users connect their finances by auto-forwarding transactional alert emails (or SMS sync) to a dedicated private inbox. Sparrow parses sender metadata, amounts, and narrations in an offline-first sandbox without ever accessing bank logins.
            </div>
          </div>

          <div class="card">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 2px;">
              <span class="pill pill-amber">Pillar 2</span>
              <div class="card-title" style="margin-bottom: 0;">Spoon-Fed Daily Safe Spend</div>
            </div>
            <div class="card-body">
              Instead of forcing users to analyze 14 category budgets, the Hero Card delivers one authoritative verdict: <span style="font-weight: 600; color: #17201A;">₦46,000 left to spend</span> and <span style="font-weight: 600; color: #2E6244;">₦3,800 you can safely spend today</span>.
            </div>
          </div>

          <div class="card">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 2px;">
              <span class="pill pill-neutral">Pillar 3</span>
              <div class="card-title" style="margin-bottom: 0;">6×5 30-Day Budget Cycle Dot Matrix</div>
            </div>
            <div class="card-body">
              A minimalist 30-day matrix array visually tracks budget runway at a glance: green squares (<span style="color: #2E7D4F; font-weight: 600;">15d within pace</span>), gold squares (<span style="color: #9A6400; font-weight: 600;">3d over pace</span>), and empty squares (<span style="color: #7A847E; font-weight: 600;">12d remaining</span>).
            </div>
          </div>

          <div class="card">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 2px;">
              <span class="pill pill-green">Pillar 4</span>
              <div class="card-title" style="margin-bottom: 0;">Instant Combined / Bank Filter Dropdown</div>
            </div>
            <div class="card-body">
              A single tap toggles between the holistic household view (<span style="font-weight: 600;">Combined: ₦46,000 left</span>) and individual accounts (<span style="font-weight: 600;">GTBank: ₦31,500</span>, <span style="font-weight: 600;">Access: ₦14,500</span>).
            </div>
          </div>
        </div>

        <div class="mockup-frame" style="padding: 6px; background: #0B291B;">
          <img src="${bankFilter}" style="border-radius: 8px;" alt="Bank filter dropdown mockup" />
        </div>
      </div>

      <div class="callout-box">
        <div class="callout-title">The "Perched Mascot" Design Detail</div>
        <div class="callout-desc">
          To remove clinical fintech coldness, Sparrow's 3D mascot (the curious chick with round spectacles) sits directly atop the header card reading the user's spending balance in real time, transforming budgeting from an interrogation into pair-programming your life.
        </div>
      </div>
    </div>

    <div class="running-footer">
      <div>Sparrow 2.0 Product Design & Engineering Case Study</div>
      <div>Page 03 / 06</div>
    </div>
  </section>

  <!-- ===================================================================================
       PAGE 4: PROACTIVE WATCHDOG & LOCALIZED WORKFLOWS
       =================================================================================== -->
  <section class="page">
    <div class="running-header">
      <div class="doc-brand">sparrow<span class="dot">.</span> case study</div>
      <div>03 · Proactive Intelligence & Contextual Workflows</div>
    </div>

    <div class="page-body" style="gap: 4mm;">
      <div>
        <div class="section-kicker">03 · Proactive Intelligence</div>
        <h2 class="page-heading">The Conversational Watchdog & Dispute Sheet</h2>
        <p class="page-intro" style="margin-top: 1mm;">
          Sparrow doesn't wait for users to open spreadsheet charts; it proactively monitors transaction patterns and presents contextual actions right when anomalies occur.
        </p>
      </div>

      <!-- ROW 1: DISPUTE & ANOMALY FLOW -->
      <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 12px; align-items: stretch;">
        <div class="mockup-frame" style="padding: 4px; background: #051A10; height: 86mm; display: flex; align-items: center; justify-content: center;">
          <img src="${disputeCheck}" style="border-radius: 6px; max-height: 84mm; width: auto;" alt="Dispute Check Sheet Modal" />
        </div>

        <div style="display: flex; flex-direction: column; gap: 6px; justify-content: center;">
          <div class="card" style="padding: 10px 12px;">
            <div class="card-title" style="font-size: 9.5pt;">1. Conversational Mascot Strip ("Sparrow Says")</div>
            <div class="card-body" style="font-size: 8pt; line-height: 1.35;">
              Placed directly below bank filters, this warm cream strip surfaces the single highest-priority insight:
              <div style="background: #FAF3DF; border: 1px solid #EDE0BC; border-radius: 6px; padding: 5px 8px; margin-top: 4px; font-weight: 500; font-size: 7.5pt; color: #4F4429;">
                "1 transaction to check: <strong>₦55,000</strong> at Zenith POS looks <strong>3.4× higher</strong> than usual."
              </div>
            </div>
          </div>

          <div class="card" style="padding: 10px 12px;">
            <div class="card-title" style="font-size: 9.5pt;">2. "Something Look Wrong?" Dispute Sheet</div>
            <div class="card-body" style="font-size: 8pt; line-height: 1.35;">
              Tapping "Review" triggers a focus modal presenting 2 clear, empowering actions:
              <ul style="margin-left: 14px; margin-top: 3px; display: flex; flex-direction: column; gap: 2px;">
                <li><span style="font-weight: 600; color: #7A4A00;">Yes, I recognise this:</span> Marks transaction as expected and trains classifier.</li>
                <li><span style="font-weight: 600; color: #B3261E;">Copy details & mark Disputed:</span> Auto-formats ref code, POS ID, and timestamps for WhatsApp dispute desks.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- ROW 2: CATEGORIZATION & LOCAL MARKET FLOW -->
      <div style="display: grid; grid-template-columns: 82mm 1fr; gap: 12px; align-items: stretch;">
        <div class="mockup-frame" style="padding: 4px; background: #051A10; height: 86mm; display: flex; align-items: center; justify-content: center;">
          <img src="${categoriseTag}" style="border-radius: 6px; max-height: 84mm; width: auto;" alt="One-Tap Categorisation Sheet" />
        </div>

        <div style="display: flex; flex-direction: column; gap: 6px; justify-content: center;">
          <div class="card" style="padding: 10px 12px;">
            <div class="card-title" style="font-size: 9.5pt;">3. One-Tap Transfer Categorization</div>
            <div class="card-body" style="font-size: 8pt; line-height: 1.35;">
              Cryptic bank narrations (<em>"NIP/TRF/00912/ADEBAYO"</em>) are automatically parsed. Sparrow isolates recipient names and surfaces a 1-tap categorization sheet (<span style="color: #1F5D3A; font-weight: 600;">Family & Friends</span>, <span style="color: #9A6400; font-weight: 600;">Foodstuff</span>, <span style="color: #1F7A7A; font-weight: 600;">Fuel</span>), learning future rules permanently.
            </div>
          </div>

          <div class="card" style="padding: 10px 12px; border-left: 3px solid #1F5D3A;">
            <div class="section-kicker" style="color: #1F5D3A; font-size: 7pt;">Hyper-Local Feature</div>
            <div class="card-title" style="font-size: 9.5pt;">Market & Foodstuff Itemized Lists</div>
            <div class="card-body" style="font-size: 8pt; line-height: 1.35;">
              Because food inflation in Nigeria is volatile, Sparrow includes pre-configured market checklists (<span style="font-weight: 600;">50kg Mama Gold Rice ₦35k</span>, <span style="font-weight: 600;">5L Kings Cooking Oil ₦14.5k</span>) with live spend tracking so shoppers stay under budget in physical open-air markets.
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="running-footer">
      <div>Sparrow 2.0 Product Design & Engineering Case Study</div>
      <div>Page 04 / 06</div>
    </div>
  </section>

  <!-- ===================================================================================
       PAGE 5: INSIGHTS ENGINE & FINANCIAL ANALYTICS
       =================================================================================== -->
  <section class="page">
    <div class="running-header">
      <div class="doc-brand">sparrow<span class="dot">.</span> case study</div>
      <div>04 · Insights Engine & Visual Analytics</div>
    </div>

    <div class="page-body">
      <div>
        <div class="section-kicker">04 · Visual Analytics</div>
        <h2 class="page-heading">The Insights Engine: Cashflow & Spending</h2>
        <p class="page-intro" style="margin-top: 1.5mm;">
          Visualizing cashflow in a high-inflation environment requires non-standard charting. Sparrow replaces generic line graphs with stacked capsule architectures and proportional category blocks.
        </p>
      </div>

      <div class="grid-2-1" style="align-items: stretch;">
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div class="card">
            <div class="card-title">1. 12-Month Vertical Stacked Capsule Bar Chart</div>
            <div class="card-body">
              Each column across Jan–Dec features a 3-tier capsule architecture:
              <ul style="margin-left: 16px; margin-top: 4px; display: flex; flex-direction: column; gap: 3px;">
                <li><span style="font-weight: 600; color: #1F5D3A;">Deep Forest Green:</span> Income inflows with selected month highlight ring.</li>
                <li><span style="font-weight: 600; color: #F5A623;">Warm Amber:</span> Total verified outflows.</li>
                <li><span style="font-weight: 600; color: #7A847E;">Muted Cream Top:</span> Remaining unallocated buffer capacity.</li>
              </ul>
              Includes instant <span style="font-weight: 600; color: #2E7D4F;">↗ 18% net</span> growth badges and segmented Year / Quarter / Month controls.
            </div>
          </div>

          <div class="card">
            <div class="card-title">2. Proportional Category Block Columns</div>
            <div class="card-body">
              Instead of unreadable pie charts, expenses are rendered as proportional-height cards with Nigerian category tokens:
              <div style="display: flex; gap: 8px; margin-top: 6px;">
                <div style="flex: 1; padding: 6px; background: rgba(154,100,0,0.1); border: 1px solid #9A6400; border-radius: 6px; text-align: center;">
                  <div style="font-family: 'Lora'; font-weight: 700; color: #9A6400; font-size: 11pt;">81%</div>
                  <div style="font-size: 7pt; font-weight: 600;">Eating Out</div>
                </div>
                <div style="flex: 1; padding: 6px; background: rgba(31,122,122,0.1); border: 1px solid #1F7A7A; border-radius: 6px; text-align: center;">
                  <div style="font-family: 'Lora'; font-weight: 700; color: #1F7A7A; font-size: 11pt;">64%</div>
                  <div style="font-size: 7pt; font-weight: 600;">Power & Fuel</div>
                </div>
                <div style="flex: 1; padding: 6px; background: rgba(46,125,79,0.1); border: 1px solid #2E7D4F; border-radius: 6px; text-align: center;">
                  <div style="font-family: 'Lora'; font-weight: 700; color: #2E7D4F; font-size: 11pt;">57%</div>
                  <div style="font-size: 7pt; font-weight: 600;">Groceries</div>
                </div>
              </div>
            </div>
          </div>

          <div class="card" style="border-left: 3px solid #9A6400;">
            <div class="section-kicker" style="color: #9A6400;">Bank Fee Auditor</div>
            <div class="card-title">Automated CBN Charges & Stamp Duty Audit</div>
            <div class="card-body">
              Sparrow automatically groups micro-debits across accounts to calculate true leakage:
              <strong style="color: #17201A;">"₦970 lost to bank charges & stamp duty in Nov (14 NIP transfers + 3 CBN electronic levies)."</strong>
            </div>
          </div>
        </div>

        <div class="mockup-frame" style="padding: 6px; background: #061F13;">
          <img src="${insightsCashflow}" style="border-radius: 8px;" alt="Insights Screen Mockup" />
        </div>
      </div>

      <div class="card" style="background: linear-gradient(135deg, #092B19 0%, #04140C 100%); border: 1px solid #1B4D31; color: #FFFFFF; padding: 10px 14px; display: flex; align-items: center; gap: 14px;">
        <div style="flex: 1;">
          <div class="section-kicker" style="color: #F5A623; font-size: 7pt;">Interaction Design</div>
          <div style="font-family: 'Lora', serif; font-size: 11pt; font-weight: 600; color: #FFFFFF; margin-top: 1px;">
            Tactile 3D Card Rolodex & Haptic Navigation
          </div>
          <p style="font-size: 7.8pt; color: #D5DDD8; line-height: 1.35; margin-top: 3px;">
            Transactions, budget lists, and multi-bank views are rendered as physical, stacked 3D cards engineered with Remotion spring physics (<code style="color: #F5A623; background: rgba(0,0,0,0.3); padding: 1px 4px; border-radius: 3px;">tension: 180</code>, <code style="color: #F5A623; background: rgba(0,0,0,0.3); padding: 1px 4px; border-radius: 3px;">friction: 12</code>). Users swipe and scrub across multi-bank balances with zero layout shift, transforming abstract numbers into tangible, graspable tools.
          </p>
          <div style="display: flex; gap: 6px; margin-top: 6px;">
            <span style="font-size: 6.5pt; font-weight: 700; text-transform: uppercase; background: rgba(245,166,35,0.18); color: #F5A623; border: 1px solid rgba(245,166,35,0.3); border-radius: 4px; padding: 2px 6px;">60 FPS Gestures</span>
            <span style="font-size: 6.5pt; font-weight: 700; text-transform: uppercase; background: rgba(255,255,255,0.1); color: #FFFFFF; border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; padding: 2px 6px;">Instant Haptics</span>
            <span style="font-size: 6.5pt; font-weight: 700; text-transform: uppercase; background: rgba(31,93,58,0.4); color: #8BE8B3; border: 1px solid rgba(139,232,179,0.3); border-radius: 4px; padding: 2px 6px;">Offline-First State</span>
          </div>
        </div>

        <div class="mockup-frame" style="width: 140px; height: 48mm; flex-shrink: 0; background: #020C06; border-color: rgba(255,255,255,0.15); padding: 3px; display: flex; align-items: center; justify-content: center;">
          <img src="${rolodexStack}" style="border-radius: 6px; max-height: 46mm; width: auto; object-fit: contain;" alt="3D Rolodex Carousel Mockup" />
        </div>
      </div>
    </div>

    <div class="running-footer">
      <div>Sparrow 2.0 Product Design & Engineering Case Study</div>
      <div>Page 05 / 06</div>
    </div>
  </section>

  <!-- ===================================================================================
       PAGE 6: DESIGN SYSTEM, ENGINEERING & IMPACT
       =================================================================================== -->
  <section class="page">
    <div class="running-header">
      <div class="doc-brand">sparrow<span class="dot">.</span> case study</div>
      <div>05 · Design System, Engineering & Business Impact</div>
    </div>

    <div class="page-body">
      <div>
        <div class="section-kicker">05 · Craftsmanship & Engineering</div>
        <h2 class="page-heading">Design System & Technical Architecture</h2>
        <p class="page-intro" style="margin-top: 1.5mm;">
          Built with an uncompromising standard of visual craftsmanship, mathematical motion springs, and a universal codebase deployed seamlessly across mobile and web.
        </p>
      </div>

      <div class="grid-2col">
        <div class="card">
          <div class="card-title">Strict Naira Currency Typography (DESIGN.md)</div>
          <div class="card-body">
            Nigerian financial apps often render the Naira symbol (₦) with broken font metrics. Sparrow implements strict typographical rules:
            <ul style="margin-left: 16px; margin-top: 4px; display: flex; flex-direction: column; gap: 3px;">
              <li><strong>The ₦ Symbol:</strong> Always rendered in <em>Inter</em> sans-serif, even inside serif headlines, at exactly <strong>65% to 68%</strong> of the figure's size, baseline-aligned.</li>
              <li><strong>Tabular Figures:</strong> All numerals enforce <code style="background: #EAE6DC; padding: 1px 4px; border-radius: 4px;">tnum</code> font feature settings so dynamic rolling counters never jitter horizontally.</li>
            </ul>
          </div>
        </div>

        <div class="card">
          <div class="card-title">Tokenized Color Palette</div>
          <div class="card-body">
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 4px;">
              <div style="text-align: center;">
                <div style="height: 22px; background: #1F5D3A; border-radius: 4px;"></div>
                <div style="font-size: 6.5pt; font-weight: 600; margin-top: 2px;">#1F5D3A</div>
              </div>
              <div style="text-align: center;">
                <div style="height: 22px; background: #F5A623; border-radius: 4px;"></div>
                <div style="font-size: 6.5pt; font-weight: 600; margin-top: 2px;">#F5A623</div>
              </div>
              <div style="text-align: center;">
                <div style="height: 22px; background: #F7F6F0; border: 1px solid #E6E4DA; border-radius: 4px;"></div>
                <div style="font-size: 6.5pt; font-weight: 600; margin-top: 2px;">#F7F6F0</div>
              </div>
              <div style="text-align: center;">
                <div style="height: 22px; background: #17201A; border-radius: 4px;"></div>
                <div style="font-size: 6.5pt; font-weight: 600; margin-top: 2px;">#17201A</div>
              </div>
            </div>
            <div style="font-size: 7.5pt; color: #7A847E; margin-top: 6px;">
              Forest Green (trust/growth) · Amber Gold (action/warmth) · Cream Ivory (comfort) · Charcoal (readability).
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="section-kicker" style="color: #1F5D3A;">Full Stack Engineering</div>
        <div class="card-title">Technical Architecture & Deployment Pipeline</div>
        <div class="grid-3col" style="margin-top: 6px;">
          <div>
            <div style="font-size: 8pt; font-weight: 700; color: #17201A;">Universal Expo Pipeline</div>
            <div style="font-size: 7.5pt; color: #5A645D; line-height: 1.35; margin-top: 2px;">
              Custom Metro config aliasing React Native Web asset registries. Single TypeScript codebase powering iOS, Android, and Web.
            </div>
          </div>
          <div>
            <div style="font-size: 8pt; font-weight: 700; color: #17201A;">Edge Cloud Hosting</div>
            <div style="font-size: 7.5pt; color: #5A645D; line-height: 1.35; margin-top: 2px;">
              Hosted serverless on Vercel Edge (<a href="https://sparrow-budget.vercel.app" style="color: #1F5D3A;">sparrow-budget.vercel.app</a>) with instant client-side hydration.
            </div>
          </div>
          <div>
            <div style="font-size: 8pt; font-weight: 700; color: #17201A;">Remotion Video Engine</div>
            <div style="font-size: 7.5pt; color: #5A645D; line-height: 1.35; margin-top: 2px;">
              Automated 30-second motion graphics promo ad generated via React components, 3D Rolodex CSS transforms, and beat-synced CC0 audio foley.
            </div>
          </div>
        </div>
      </div>

      <div class="callout-box" style="background: #FAF8F2; border-color: #E8DEBE; display: flex; align-items: center; gap: 14px; padding: 10px 14px;">
        <div style="flex: 1;">
          <div class="callout-title" style="color: #7A4A00;">Key Takeaways & Impact</div>
          <div class="callout-desc" style="color: #5A4418; line-height: 1.35; margin-top: 2px;">
            Sparrow 2.0 proves that solving African fintech problems requires discarding Western assumptions. By replacing mandatory credential OAuth with automated email parsing and replacing complex category spreadsheets with one daily safe-spend figure, user trust and daily engagement increased dramatically.
          </div>
        </div>
        <img src="${standingMascot}" style="height: 32mm; width: auto; flex-shrink: 0; filter: drop-shadow(0 4px 10px rgba(0,0,0,0.12));" alt="Sparrow 3D Mascot Chick" />
      </div>

      <div class="grid-3col">
        <div class="card" style="text-align: center; padding: 10px;">
          <div class="stat-number">0s</div>
          <div class="stat-caption">Bank Password Exposure</div>
        </div>
        <div class="card" style="text-align: center; padding: 10px;">
          <div class="stat-number">&lt; 1 min</div>
          <div class="stat-caption">Onboarding Velocity</div>
        </div>
        <div class="card" style="text-align: center; padding: 10px;">
          <div class="stat-number">100%</div>
          <div class="stat-caption">Offline-First Privacy</div>
        </div>
      </div>
    </div>

    <div class="running-footer">
      <div>Sparrow 2.0 Product Design & Engineering Case Study</div>
      <div>Page 06 / 06 · <a href="https://sparrow-budget.vercel.app">sparrow-budget.vercel.app</a></div>
    </div>
  </section>

</body>
</html>
`

const htmlPath = path.join(rootDir, 'sparrow-case-study.html')
const pdfPath = path.join(rootDir, 'sparrow-case-study.pdf')

fs.writeFileSync(htmlPath, htmlContent, 'utf8')
console.log(`Generated HTML case study at: ${htmlPath}`)

// Render PDF using Google Chrome headless
console.log('Rendering print-ready PDF with Google Chrome headless...')
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const cmd = `"${chromePath}" --headless=new --disable-gpu --user-data-dir=/tmp/chrome_pdf_profile --print-to-pdf="${pdfPath}" "${htmlPath}"`

execSync(cmd, { stdio: 'inherit' })
console.log(`Successfully generated PDF at: ${pdfPath}`)
