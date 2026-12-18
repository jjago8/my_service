import { loadConfig } from './config.js';
import { createDataLayer } from './data/index.js';
import { createAuth } from './auth/index.js';
import { createApp } from './app.js';

let config;
try {
  config = loadConfig();
} catch (e) {
  console.error(`[back] 시작 중단: ${e.message}`);
  process.exit(1);
}

const data = createDataLayer(config);
const auth = createAuth(config);
const app = createApp({ data, auth, corsOrigins: config.corsOrigins });

app.listen(config.port, () => {
  console.log(`[back] listening on :${config.port} (AUTH_MODE=${config.authMode}, DB_MODE=${config.dbMode})`);
  if (config.authMode === 'dev') console.warn('[back] 경고: 개발용 인증(dev-token)이 켜져 있습니다.');
});
