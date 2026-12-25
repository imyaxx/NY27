import { defineConfig } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

// Development only: the page can post a rendered frame here, so motion can be
// reviewed as frame sequences with FFmpeg. Not part of the production build.
const capture = () => ({
  name: 'ny27-capture',
  apply: 'serve' as const,
  configureServer(server: any) {
    server.middlewares.use('/__cap', (req: any, res: any) => {
      const local = /^(::1|::ffff:127\.0\.0\.1|127\.0\.0\.1)$/.test(req.socket.remoteAddress || '');
      if (req.method !== 'POST' || !local) { res.statusCode = 403; return res.end(); }
      const name = basename(new URL(req.url, 'http://x').searchParams.get('name') || 'frame.jpg');
      const parts: any[] = [];
      req.on('data', (d: any) => parts.push(d));
      req.on('end', () => {
        mkdirSync('captures', { recursive: true });
        writeFileSync(join('captures', name), Buffer.concat(parts));
        res.end('ok');
      });
    });
  },
});

export default defineConfig({
  base: './',
  plugins: [capture()],
  server: { host: true, port: 5227, strictPort: false },
  build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
});
