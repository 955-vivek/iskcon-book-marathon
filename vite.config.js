import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Writes browser errors sent to /__log-error into error.log during local dev.
function errorLogPlugin() {
  const logFile = path.resolve(process.cwd(), 'error.log');

  return {
    name: 'dev-error-logger',
    configureServer(server) {
      server.middlewares.use('/__log-error', (req, res, next) => {
        if (req.method !== 'POST') return next();

        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          try {
            const entry = JSON.parse(body || '{}');
            const lines = [
              `[${entry.timestamp || new Date().toISOString()}] [${entry.source || 'app'}] ${entry.message || 'Unknown error'}`,
              entry.url ? `URL: ${entry.url}` : null,
              entry.file ? `Location: ${entry.file}:${entry.line || 0}:${entry.col || 0}` : null,
              entry.stack ? `Stack:\n${entry.stack}` : null,
              entry.componentStack ? `Component Stack:${entry.componentStack}` : null,
              '-'.repeat(72),
            ]
              .filter(Boolean)
              .join('\n');

            fs.appendFileSync(logFile, `${lines}\n`, 'utf8');
          } catch {
            // Ignore malformed payloads
          }
          res.statusCode = 204;
          res.end();
        });
      });
    },
  };
}

// base: './' makes asset paths relative, so the site works on GitHub Pages
// no matter what your repository is named.
export default defineConfig({
  plugins: [react(), errorLogPlugin()],
  base: './',
});
