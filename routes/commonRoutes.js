import express from "express";
const router = express.Router();

import Movie from '../models/movie.js';
import Pageview from "../models/pageview.js";
import { downloadPosters } from "../services/poster_service.js";
import logger from "../startup/logger.js";

import Tv from '../models/tv.js';
import watchlistExport from '../models/watchlist.js';

const {validateWatchlist ,Watchlist} = watchlistExport;

import authMiddleware from '../middleware/auth.js';

router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await Pageview.aggregate([
      { $group: { _id: '$page', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 9 },
    ]);
    res.status(200).render("index", {
      title: "Dashboard | Notes App",
      pageviewsByUser: result,
    });
  } catch (err) {
    res.status(200).render("index", {
      title: "Dashboard | Notes App",
      pageviewsByUser: false,
    });
  }
});

router.get('/download-posters', authMiddleware, async (req, res) => {
    const { downloaded, alreadyExists, failed } = await downloadPosters({
      model: Movie,
      pathField: 'poster_path',
      imageDirectory: 'public/tmdb/movie_posters',
    });

    res.status(200).send(`
    Downloaded: ${downloaded} 
    Exists: ${alreadyExists}
    Failed: ${failed}
    `);
});

router.post('/add-to-download-list', authMiddleware, async (req, res) => {
    const result = validateWatchlist(req.body);
    if(result.error){
        return res.status(400).send({status:false, message: result.error.details[0].message});
    }

    const saveTasks = [];

    if(Array.isArray(req.body.movArr)){
      for(const mov of req.body.movArr){
        saveTasks.push(
          new Movie(mov).save().catch((err) => {
            if(err.code !== 11000){
              logger.error('Error saving movie', { message: err.message });
            }
          })
        );
      }
    }
    
    if(Array.isArray(req.body.tvArr)){
      for(const tv of req.body.tvArr){
        saveTasks.push(
          new Tv(tv).save().catch((err) => {
            if(err.code !== 11000){
              logger.error('Error saving TV show', { message: err.message });
            }
          })
        );
      }
    }

    await Promise.all(saveTasks);

    const newWatchlistEntry = new Watchlist({
      mediaType:req.body.mediaType,
      id:req.body.selectedTitle,
      adult:req.body.adult,
      priority:req.body.priority,
      url:req.body.url,
      comment:req.body.comment,
      tags:req.body.tags
    });

    await newWatchlistEntry.save();

    res.status(200).send({status: true, data: req.body});
});

export default router;