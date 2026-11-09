const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');
const distIndex = path.join(distDir, 'index.html');
if (!fs.existsSync(distIndex)) {
  console.log('dist/index.html not found, skipping post-build');
  process.exit(0);
}

let html = fs.readFileSync(distIndex, 'utf8');

const seoMeta = `
<meta name="description" content="Sparrow 2.0 — Automatic Income & Expense Tracker for Nigeria. Forward bank alerts once, track every naira with zero bank passwords.">
<meta property="og:title" content="Sparrow — Automatic Income & Expense Tracker">
<meta property="og:description" content="Track every naira across GTBank, Access, Zenith, First Bank & UBA automatically with zero bank passwords.">
<meta property="og:type" content="website">
<meta name="theme-color" content="#1F5D3A">`;

const iosMeta = `
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Sparrow">`;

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

if (!html.includes('background-color: #F7F6F0')) {
  html = html.replace(
    'body {',
    'body { background-color: #F7F6F0; '
  );
}

fs.writeFileSync(distIndex, html);

const manifest = {
  short_name: 'Sparrow',
  name: 'Sparrow — Automatic Income & Expense Tracker',
  start_url: '/',
  display: 'standalone',
  background_color: '#F7F6F0',
  theme_color: '#1F5D3A',
};

fs.writeFileSync(
  path.join(distDir, 'manifest.json'),
  JSON.stringify(manifest, null, 2)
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
