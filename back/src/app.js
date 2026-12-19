import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { z } from 'zod';

const idSchema = z.coerce.number().int().positive();
const idParams = z.object({ id: z.string().regex(/^\d+$/).pipe(idSchema) });

/**
 * Express 앱 생성 (서버 시작과 분리 — 테스트에서 주입해서 사용).
 * @param {{ data: import('./data/types.js').DataLayer,
 *           corsOrigins: string[],
 *           auth?: import('express').RequestHandler }} deps
 */
export function createApp({ data, corsOrigins, auth }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: corsOrigins, methods: ['GET'], allowedHeaders: ['Authorization', 'Content-Type'] }));

  app.get('/health', (_req, res) => res.json({ ok: true }));

  const api = express.Router();
  if (auth) app.use('/api', auth);

  const parseId = (req, res) => {
    const r = idParams.safeParse(req.params);
    if (!r.success) {
      res.status(400).json({ error: '잘못된 요청입니다.' });
      return null;
    }
    return r.data.id;
  };

  api.get('/body-parts', async (_req, res) => {
    res.json(await data.listBodyParts());
  });

  api.get('/body-parts/:id/stretches', async (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const list = await data.listStretchesByBodyPart(id);
    if (!list) return res.status(404).json({ error: '찾을 수 없습니다.' });
    res.json(list);
  });

  api.get('/body-parts/:id/related', async (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const list = await data.listRelatedBodyParts(id);
    if (!list) return res.status(404).json({ error: '찾을 수 없습니다.' });
    res.json(list);
  });

  api.get('/stretches/:id', async (req, res) => {
    const id = parseId(req, res);
    if (id === null) return;
    const s = await data.getStretch(id);
    if (!s) return res.status(404).json({ error: '찾을 수 없습니다.' });
    res.json(s);
  });

  app.use('/api', api);

  app.use((_req, res) => res.status(404).json({ error: '찾을 수 없습니다.' }));

  // 전역 오류 핸들러: 일반 문구만 반환, 상세는 서버 로그에만.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error('[error]', err);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  });

  return app;
}
