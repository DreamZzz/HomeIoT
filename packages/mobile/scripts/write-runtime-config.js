const fs = require('fs');
const path = require('path');

const environment = process.argv[2] || 'local';
const apiBaseUrl = process.argv[3];
const proxyTarget = process.argv[4] || '';
const demoTestLoginEnabled = process.env.APP_DEMO_TEST_LOGIN_ENABLED !== 'false';
const analyticsProvider = process.env.APP_ANALYTICS_PROVIDER || 'log';
const analyticsEndpoint =
  process.env.APP_ANALYTICS_HTTP_ENDPOINT || process.env.APP_ANALYTICS_ENDPOINT || '';
const adminDebugEnabled = process.env.APP_ADMIN_DEBUG_ENABLED === 'true';

if (!apiBaseUrl) {
  console.error('Usage: node scripts/write-runtime-config.js <environment> <apiBaseUrl> [proxyTarget]');
  process.exit(1);
}

const outputPath = path.join(__dirname, '..', 'src', 'app', 'config', 'runtime.generated.js');
const runtimeConfig = {
  environment,
  apiBaseUrl,
  proxyTarget,
  demoTestLoginEnabled,
  analyticsProvider,
  analyticsEndpoint,
  adminDebugEnabled,
};

// The generated file is plain JS so Metro, Jest, and Xcode bundle steps can all
// read the same runtime config without adding another build-time dependency.
const content = `const runtimeConfig = ${JSON.stringify(runtimeConfig, null, 2)};

export default runtimeConfig;
`;

fs.writeFileSync(outputPath, content, 'utf8');
console.log(`[runtime-config] wrote ${outputPath}`);
