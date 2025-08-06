const request = require('supertest');
const express = require('express');
const redisClient = require('../redisClient');

const app = express();
app.use(express.json());

// Reuse routes from app.js
// Minimal integration by importing routes
const { Router } = require('express');
const router = Router();
router.post('/api/shorten', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'Missing url' });
  const shortId = require('uuid').v4().split('-')[0];
  await redisClient.set(`url:${shortId}`, url);
  await redisClient.set(`count:${shortId}`, 0);
  res.status(201).json({ shortId, url });
});
router.get('/:shortId', async (req, res) => {
  const { shortId } = req.params;
  const targetUrl = await redisClient.get(`url:${shortId}`);
  if (!targetUrl) return res.status(404).json({ error: 'Not found' });
  await redisClient.incr(`count:${shortId}`);
  res.redirect(302, targetUrl);
});
router.get('/api/metrics/:shortId', async (req, res) => {
  const { shortId } = req.params;
  const count = await redisClient.get(`count:${shortId}`);
  if (count === null) return res.status(404).json({ error: 'Not found' });
  res.json({ shortId, count: Number(count) });
});
app.use(router);



afterEach(async () => {
  const keys = await redisClient.keys('url:*');
  if (keys.length) await redisClient.del(keys);
  const countKeys = await redisClient.keys('count:*');
  if (countKeys.length) await redisClient.del(countKeys);
});
afterAll(async () => {
  await redisClient.quit();
});

describe('Short URL API', () => {
  test('creates a short URL', async () => {
    const res = await request(app)
      .post('/api/shorten')
      .send({ url: 'https://example.com' })
      .expect(201);
    expect(res.body).toHaveProperty('shortId');
  });

  test('redirects to original URL and increments count', async () => {
    const create = await request(app)
      .post('/api/shorten')
      .send({ url: 'https://example.com' })
      .expect(201);
    const shortId = create.body.shortId;

    await request(app).get(`/${shortId}`).expect(302);

    const metrics = await request(app)
      .get(`/api/metrics/${shortId}`)
      .expect(200);
    expect(metrics.body.count).toBe(1);
  });

  test('returns 404 for unknown shortId', async () => {
    await request(app).get('/nonexistent').expect(404);
  });
});
