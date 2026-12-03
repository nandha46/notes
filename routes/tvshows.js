import express from 'express';

const router = express.Router();

import Tv from '../models/tv.js';
import WatchlistExport from '../models/watchlist.js';
const {validateWatchlist, Watchlist} = WatchlistExport;

import authMiddleware from '../middleware/auth.js';

router.get('/all-tvshows', authMiddleware, async (req, res) => {
    const allShows = await Tv.find();
    res.status(200).render('tvshows/tvshows', {title: "All TV Shows", allShows: allShows});
});

router.get('/tvshows-gallery', authMiddleware, async (req, res) => {
    const allShows = await Tv.find();
    res.status(200).render('tvshows/tvshowGallery', {title: "TV Shows Gallery", allShows: allShows});
});

router.get('/tvshows-to-download', authMiddleware, async (req, res) => {
    const allWatchlists = await Watchlist.find({mediaType:2}).populate('tvshow');
    res.status(200).render('tvshows/toDownloadTv', {title: "TV Shows Download list", allWatchlists: allWatchlists});
});

router.get('/watched-tvshows', authMiddleware, async (req, res) => {
    const watchedShows = await Watchlist.find({ mediaType: 2, completed: true }).populate('tvshow tags');
    res.status(200).render('tvshows/watchedTv', { title: "Watched TV Shows", watchedShows });
});

router.post('/watched-tvshows/:id', authMiddleware, async (req, res) => {
    await Watchlist.findByIdAndUpdate(req.params.id, { completed: true });
    res.redirect('/tvshows-to-download');
});

export default router;