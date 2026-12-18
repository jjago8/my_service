import { loadConfig } from './config.js';
import { createDataLayer } from './data/index.js';
import { createApp } from './app.js';

const config = loadConfig();
const data = createDataLayer(config);
const app = createApp({ data, corsOrigins: config.corsOrigins });

app.listen(config.port, () => {
  console.log(`[back] listening on :${config.port} (DB_MODE=${config.dbMode})`);
});
