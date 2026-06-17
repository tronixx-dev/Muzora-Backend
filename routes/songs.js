const express = require('express');
const router = express.Router();
const {
  getAllSongs,
  getSong,
  uploadSong,
  updateSong,
  deleteSong,
  incrementPlays,
} = require('../controllers/songController');
const { protect, adminOnly } = require('../middleware/auth');
const { uploadSongFiles } = require('../middleware/upload');

router.get('/', getAllSongs);
router.get('/:id', getSong);
router.post('/:id/play', protect, incrementPlays);

router.post('/', protect, adminOnly, (req, res, next) => {
  uploadSongFiles(req, res, (err) => {
    if (err) {
      console.error('Upload error:', err);
      return res.status(400).json({ error: err.message });
    }
    next();
  });
}, uploadSong);

router.patch('/:id', protect, adminOnly, updateSong);
router.delete('/:id', protect, adminOnly, deleteSong);

module.exports = router;