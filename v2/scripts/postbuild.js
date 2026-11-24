const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');
const distIndex = path.join(distDir, 'index.html');
if (!fs.existsSync(distIndex)) {
  console.log('dist/index.html not found, skipping post-build');
  process.exit(0);
}

let html = fs.readFileSync(distIndex, 'utf8');

// Replace any default Expo <link rel="icon"> so browsers fetch the Sparrow app icon instead of cached /favicon.ico
html = html.replace(/<link[^>]*rel=["'](?:shortcut\s+)?icon["'][^>]*>\s*/gi, '');

// Disable mobile browser auto-zoom when focusing inputs (especially iOS Safari)
html = html.replace(
  /<meta[^>]*name=["']viewport["'][^>]*>/i,
  '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, shrink-to-fit=no">'
);

const assetsDir = path.join(__dirname, '..', 'assets');
['favicon.png', 'favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'].forEach((file) => {
  const src = path.join(assetsDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(distDir, file));
  }
});

const faviconSrc = path.join(assetsDir, 'favicon.png');
if (fs.existsSync(faviconSrc)) {
  fs.copyFileSync(faviconSrc, path.join(distDir, 'sparrow-favicon.png'));
}

const seoMeta = `
<meta name="description" content="Sparrow 2.0 — Automatic Income & Expense Tracker for Nigeria. Forward bank alerts once, track every naira with zero bank passwords.">
<meta property="og:title" content="Sparrow — Automatic Income & Expense Tracker">
<meta property="og:description" content="Track every naira across GTBank, Access, Zenith, First Bank & UBA automatically with zero bank passwords.">
<meta property="og:type" content="website">
<meta property="og:image" content="https://sparrow-budget.vercel.app/icon-512.png">
<meta name="twitter:card" content="summary">
<meta name="twitter:image" content="https://sparrow-budget.vercel.app/icon-512.png">
<meta name="theme-color" content="#1F5D3A">`;

const iosMeta = `
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Sparrow">
<link rel="icon" type="image/png" sizes="96x96" href="/sparrow-favicon.png?v=sparrow2">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=sparrow2">
<link rel="shortcut icon" href="/favicon.ico?v=sparrow2">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=sparrow2">`;

const manifestLink = `<link rel="manifest" href="/manifest.json">`;

const fontLinks = `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">`;

if (!html.includes('og:title')) {
  html = html.replace('</head>', seoMeta + '\n</head>');
}

if (!html.includes('fonts.googleapis.com')) {
  html = html.replace('</head>', fontLinks + '\n</head>');
}

if (!html.includes('apple-mobile-web-app-capable')) {
  html = html.replace('</head>', iosMeta + '\n</head>');
}

if (!html.includes('manifest.json')) {
  html = html.replace('</head>', manifestLink + '\n</head>');
}

if (!html.includes('sparrow-mobile-modal-constraint')) {
  const modalConstraintCss = `
<style id="sparrow-mobile-modal-constraint">
  html, body { background-color: #111A15 !important; touch-action: manipulation; }
  input, textarea, select { font-size: 16px !important; }
  div[aria-modal="true"] {
    max-width: 430px !important;
    width: 100% !important;
    margin: 0 auto !important;
    left: 0 !important;
    right: 0 !important;
    overflow: hidden !important;
  }
</style>`;
  html = html.replace('</head>', modalConstraintCss + '\n</head>');
}

fs.writeFileSync(distIndex, html);

const budgetSafeAreaStyle = `
<style id="sparrow-budget-safe-area">
  @media (max-width: 480px) {
    html, body { background-color: #FBF8F1 !important; }
    #root {
      background-color: #FBF8F1 !important;
      padding-top: env(safe-area-inset-top, 0px);
      padding-bottom: env(safe-area-inset-bottom, 0px);
      box-sizing: border-box;
    }
  }
</style>`;

const budgetHtml = html
  .replace('<title>Sparrow</title>', '<title>Sparrow Budget</title>')
  .replace(
    '<meta name="apple-mobile-web-app-title" content="Sparrow">',
    '<meta name="apple-mobile-web-app-title" content="Sparrow Budget">'
  )
  .replace(
    '<link rel="manifest" href="/manifest.json">',
    '<link rel="manifest" href="/budget-manifest.json">'
  )
  .replace(
    '<meta name="theme-color" content="#1F5D3A">',
    '<meta name="theme-color" content="#FBF8F1">'
  )
  .replace(
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, shrink-to-fit=no">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover, shrink-to-fit=no">'
  )
  .replace('</head>', budgetSafeAreaStyle + '\n</head>');

fs.writeFileSync(path.join(distDir, 'budget.html'), budgetHtml);

const manifest = {
  short_name: 'Sparrow',
  name: 'Sparrow — Automatic Income & Expense Tracker',
  start_url: '/',
  display: 'standalone',
  background_color: '#F7F6F0',
  theme_color: '#1F5D3A',
  icons: [
    {
      src: '/icon-192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any maskable',
    },
    {
      src: '/icon-512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any maskable',
    },
  ],
};

fs.writeFileSync(
  path.join(distDir, 'manifest.json'),
  JSON.stringify(manifest, null, 2)
);

const budgetManifest = {
  id: '/budget',
  short_name: 'Sparrow Budget',
  name: 'Sparrow Budget — Personal Planner',
  start_url: '/budget',
  scope: '/budget',
  display: 'standalone',
  background_color: '#FBF8F1',
  theme_color: '#FBF8F1',
  icons: [
    {
      src: '/icon-192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any maskable',
    },
    {
      src: '/icon-512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any maskable',
    },
  ],
};

fs.writeFileSync(
  path.join(distDir, 'budget-manifest.json'),
  JSON.stringify(budgetManifest, null, 2)
);

const distVercelConfig = {
  buildCommand: '',
  installCommand: '',
  outputDirectory: '.',
  framework: null,
  headers: [
    {
      source: '/assets/(.*)',
      headers: [
        { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
      ],
    },
    {
      source: '/_expo/(.*)',
      headers: [
        { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
      ],
    },
    {
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-XSS-Protection', value: '1; mode=block' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    },
  ],
  rewrites: [
    {
      source: '/budget',
      destination: '/budget.html',
    },
    {
      source: '/budget/(.*)',
      destination: '/budget.html',
    },
    {
      source: '/(.*)',
      destination: '/index.html',
    },
  ],
};

fs.writeFileSync(
  path.join(distDir, 'vercel.json'),
  JSON.stringify(distVercelConfig, null, 2)
);

const vercelDir = path.join(distDir, '.vercel');
if (!fs.existsSync(vercelDir)) {
  fs.mkdirSync(vercelDir, { recursive: true });
}
fs.writeFileSync(
  path.join(vercelDir, 'project.json'),
  JSON.stringify({
    projectId: 'prj_q6tiPDZuBuAT4dkjOrOKrfN2j4Pk',
    orgId: 'team_LgZs4Qb55h5hDSCJv21o3G4t',
    projectName: 'sparrow',
  })
);

console.log('Post-build complete: Injected SEO meta, PWA manifest, and Sparrow theme.');
