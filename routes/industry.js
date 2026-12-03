import express from "express";

import authMiddleware from "../middleware/auth.js";
import Movie from "../models/movie.js";
import Tv from "../models/tv.js";

const router = express.Router();

router.get("/industry", authMiddleware, async (req, res) => {
  const [movieIndustries, tvIndustries] = await Promise.all([
    Movie.aggregate([
      {
        $group: {
          _id: { $ifNull: ["$original_language", "unknown"] },
          movieCount: { $sum: 1 },
          avgVote: { $avg: "$vote_average" },
          totalRevenue: { $sum: { $ifNull: ["$revenue", 0] } },
        },
      },
      { $sort: { movieCount: -1 } },
    ]),
    Tv.aggregate([
      {
        $group: {
          _id: { $ifNull: ["$original_language", "unknown"] },
          tvCount: { $sum: 1 },
        },
      },
    ]),
  ]);

  const tvMap = new Map(tvIndustries.map((item) => [item._id, item.tvCount]));
  const industries = movieIndustries.map((m) => ({
    language: m._id,
    movieCount: m.movieCount,
    tvCount: tvMap.get(m._id) || 0,
    avgVote: m.avgVote ? m.avgVote.toFixed(1) : "-",
    totalRevenue: m.totalRevenue || 0,
  }));

  for (const tv of tvIndustries) {
    if (!movieIndustries.some((m) => m._id === tv._id)) {
      industries.push({
        language: tv._id,
        movieCount: 0,
        tvCount: tv.tvCount,
        avgVote: "-",
        totalRevenue: 0,
      });
    }
  }

  res.status(200).render("options/industry", {
    title: "Industry Overview",
    industries,
  });
});

export default router;
