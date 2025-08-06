const express = require('express');
const { v4: uuidv4 } = require('uuid');
const redisClient = require('./redisClient');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Create short URL
app.post('/api/shorten', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'Missing url' });

  const shortId = uuidv4().split('-')[0];
  await redisClient.set(`url:${shortId}`, url);
  await redisClient.set(`count:${shortId}`, 0);

  res.status(201).json({ shortId, url });
});

// Redirect
app.get('/:shortId', async (req, res) => {
  const { shortId } = req.params;
  const targetUrl = await redisClient.get(`url:${shortId}`);
  if (!targetUrl) return res.status(404).json({ error: 'Not found' });

  await redisClient.incr(`count:${shortId}`);
  res.redirect(302, targetUrl);
});

// Get click count
app.get('/api/metrics/:shortId', async (req, res) => {
  const { shortId } = req.params;
  const count = await redisClient.get(`count:${shortId}`);
  if (count === null) return res.status(404).json({ error: 'Not found' });

  res.json({ shortId, count: Number(count) });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
