const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

router.patch('/likes/:songId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const songId = req.params.songId;
    const isLiked = user.likedSongs.map(String).includes(songId);
    if (isLiked) {
      user.likedSongs = user.likedSongs.filter((id) => String(id) !== songId);
    } else {
      user.likedSongs.push(songId);
    }
    await user.save();
    res.json({ liked: !isLiked, likedSongs: user.likedSongs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/likes', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'likedSongs',
      populate: { path: 'artist', select: 'name' },
    });
    res.json({ songs: user.likedSongs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/history', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'recentlyPlayed.song',
      populate: { path: 'artist', select: 'name' },
    });
    const history = [...user.recentlyPlayed]
      .sort((a, b) => b.playedAt - a.playedAt)
      .slice(0, 20);
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/profile', protect, async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, avatar },
      { new: true, runValidators: true }
    );
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;