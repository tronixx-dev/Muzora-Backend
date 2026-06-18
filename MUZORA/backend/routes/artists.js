const express = require('express');
const router = express.Router();
const Artist = require('../models/Artist');
const Song = require('../models/Song');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const query = search ? { $text: { $search: search } } : {};
    const artists = await Artist.find(query).sort({ followers: -1 }).limit(50);
    res.json({ artists });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const artist = await Artist.findById(req.params.id);
    if (!artist) return res.status(404).json({ error: 'Artist not found' });
    const songs = await Song.find({ artist: req.params.id, isPublished: true })
      .populate('album', 'title coverUrl')
      .sort({ plays: -1 })
      .limit(10);
    res.json({ artist, songs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const artist = await Artist.create(req.body);
    res.status(201).json({ artist });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const artist = await Artist.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!artist) return res.status(404).json({ error: 'Artist not found' });
    res.json({ artist });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Artist.findByIdAndDelete(req.params.id);
    res.json({ message: 'Artist deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bulk create artists
router.post('/bulk', protect, adminOnly, async (req, res) => {
  try {
    const artists = await Artist.insertMany(req.body.artists);
    res.status(201).json({ artists, count: artists.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;