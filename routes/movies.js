import express from 'express';
import mongoose from 'mongoose';

const router = express.Router();

import Movie from '../models/movie.js';
import WatchlistExport from '../models/watchlist.js';
const {validateWatchlist, Watchlist} = WatchlistExport;

import authMiddleware from '../middleware/auth.js';

router.get('/all', authMiddleware, async (req, res) => {
    const movieCount = await Movie.estimatedDocumentCount();
    res.status(200).render('movies/films', { title:"All Movies", movieCount: movieCount});
});

router.get('/gallery', authMiddleware, async (req, res) => {
    const perPage = 48;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const lang = typeof req.query.lang === 'string' ? req.query.lang.trim() : '';

    const filter = {
        poster_path: { $ne: null },
        poster_downloaded: true,
        ...(lang ? { original_language: lang } : {}),
    };

    const [totalFilms, allFilms, languages] = await Promise.all([
        Movie.countDocuments(filter),
        Movie.find(filter).skip((page - 1) * perPage).limit(perPage),
        Movie.distinct('original_language', { poster_downloaded: true }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalFilms / perPage));
    res.status(200).render('movies/movieGallery', {
        title: "Movie Gallery",
        allFilms,
        page,
        totalPages,
        totalFilms,
        selectedLang: lang,
        languages: languages.filter(Boolean).sort(),
    });
});

router.get('/watchlist', authMiddleware, async (req, res) => {
    const allWatchlists = await getAllWatchlist();
    res.status(200).render('movies/toDownloadMovie', { title:"Movies To Download", allWatchlists: allWatchlists});
});

router.get('/watched', authMiddleware, async (req, res) => {
    const watchedMovies = await Watchlist.find({ mediaType: 1, completed: true }).populate('movie tags');
    res.status(200).render('movies/watchedMovies', { title: "Watched Movies", watchedMovies });
});

router.post('/watched/:id', authMiddleware, async (req, res) => {
    await Watchlist.findByIdAndUpdate(req.params.id, { completed: true });
    res.redirect('/films/watchlist');
});

router.get('/:id', authMiddleware, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(404).render('auth/error', { title: "Error", code: 404 });
    }
    const movie = await Movie.findById(req.params.id).populate('language');
    if (!movie) {
        return res.status(404).render('auth/error', { title: "Error", code: 404 });
    }
    res.status(200).render('movies/movieDetail', { title: movie.title, movie });
});

async function getAllWatchlist () {
    const watchlist = await Watchlist.find({mediaType:1}).populate('movie');
    return watchlist;
}
// 
export default router;