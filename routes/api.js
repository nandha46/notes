import express from "express";
const router = express.Router();

import authMiddleware from "../middleware/auth.js";
import Person from "../models/person.js";
import Tags from "../models/tags.js";
import Movie from "../models/movie.js";
import FavPerson from "../models/fav_person.js";

router.use(authMiddleware);

router.post("/v1/persons", async (req, res) => {
  const { searchValue, start, length, draw, sortQuery } = parseDataTableParams(req, [
    "name",
    "place_of_birth",
    "popularity",
    "gender",
    "known_for_department",
    "createdAt",
  ]);

  let persons, filteredPersons;
  const totalPersons = await Person.estimatedDocumentCount();
  if (searchValue === "") {
    persons = await Person.find()
      .sort(sortQuery)
      .limit(length)
      .skip(start);
    filteredPersons = totalPersons;
  } else {
    const search = new RegExp(escapeRegex(searchValue), "i");
    const filter = {
      $or: [
        { name: { $regex: search } },
        { place_of_birth: { $regex: search } },
        { biography: { $regex: search } },
      ],
    };
    filteredPersons = await Person.countDocuments(filter);
    persons = await Person.find(filter)
      .sort(sortQuery)
      .limit(length)
      .skip(start);
  }
  res.status(200).send({
    draw,
    recordsTotal: totalPersons,
    recordsFiltered: filteredPersons,
    data: persons,
  });
});

router.post("/v1/fav/persons", async (req, res) => {
  const { searchValue, start, length, draw, sortQuery } = parseDataTableParams(req, [
    "name",
    "place_of_birth",
    "createdAt",
    "updatedAt",
  ]);

  let persons, filteredPersons;
  const totalPersons = await FavPerson.countDocuments({
    isFavourite: true,
  });
  if (searchValue === "") {
    persons = await FavPerson.find({ isFavourite: true })
      .sort(sortQuery)
      .populate("person known_movie tags")
      .limit(length)
      .skip(start);
    filteredPersons = totalPersons;
  } else {
    const matchingPersonIds = await findMatchingPersonIds(searchValue);
    const filter = {
      isFavourite: true,
      person: { $in: matchingPersonIds },
    };
    filteredPersons = await FavPerson.countDocuments(filter);
    persons = await FavPerson.find(filter)
      .populate("person known_movie tags")
      .sort(sortQuery)
      .limit(length)
      .skip(start);
  }
  res.status(200).send({
    draw,
    recordsTotal: totalPersons,
    recordsFiltered: filteredPersons,
    data: persons,
  });
});

router.post("/v1/known/persons", async (req, res) => {
  const { searchValue, start, length, draw, sortQuery } = parseDataTableParams(req, [
    "createdAt",
    "updatedAt",
    "rating",
  ]);

  let persons, filteredPersons;
  const totalPersons = await FavPerson.countDocuments({
    isKnown: true,
  });
  if (searchValue === "") {
    persons = await FavPerson.find({ isKnown: true })
      .sort(sortQuery)
      .populate("person known_movie tags")
      .limit(length)
      .skip(start);
    filteredPersons = totalPersons;
  } else {
    const matchingPersonIds = await findMatchingPersonIds(searchValue);
    const filter = {
      isKnown: true,
      person: { $in: matchingPersonIds },
    };
    filteredPersons = await FavPerson.countDocuments(filter);
    persons = await FavPerson.find(filter)
      .sort(sortQuery)
      .populate("person known_movie tags")
      .limit(length)
      .skip(start);
  }
  res.status(200).send({
    draw,
    recordsTotal: totalPersons,
    recordsFiltered: filteredPersons,
    data: persons,
  });
});

router.post("/v1/movies", async (req, res) => {
  const { searchValue, start, length, draw, sortQuery } = parseDataTableParams(req, [
    "title",
    "original_title",
    "original_language",
    "release_date",
    "popularity",
    "vote_average",
    "createdAt",
  ]);
  let movies, moviesFiltered;
  const totalMovies = await Movie.estimatedDocumentCount();

  if (searchValue === "") {
    movies = await Movie.find()
      .sort(sortQuery)
      .limit(length)
      .skip(start)
      .populate("language");
    moviesFiltered = totalMovies;
  } else {
    const search = new RegExp(escapeRegex(searchValue), "i");
    const filter = {
      $or: [
        { title: { $regex: search } },
        { original_title: { $regex: search } },
        { original_language: { $regex: search } },
        { overview: { $regex: search } },
      ],
    };
    moviesFiltered = await Movie.countDocuments(filter);
    movies = await Movie.find(filter)
      .sort(sortQuery)
      .limit(length)
      .skip(start)
      .populate("language");
  }

  res.status(200).send({
    draw,
    recordsTotal: totalMovies,
    recordsFiltered: moviesFiltered,
    data: movies,
  });
});

router.get("/v1/tags", async (req, res) => {
  const query = typeof req.query?.option?.term === "string" ? req.query.option.term.trim() : "";
  const searchKey = new RegExp(escapeRegex(query), "i");
  try {
    const result = await Tags.find({ name: { $regex: searchKey } }, "_id name");
    res.status(200).send(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/v1/person/fav{/:id}", async (req, res) => {
  try {
    const favPerson = new FavPerson({
      person: req.params.id,
      isFavourite: true,
    });
    await favPerson.save();
    res.send({ success: true });
  } catch (err) {
    console.error(err);
    res.status(400).send({ success: false });
  }
});

router.post("/v1/person/known{/:id}", async (req, res) => {
  try {
    const favPerson = new FavPerson({ person: req.params.id, isKnown: true });
    await favPerson.save();
    res.send({ success: true });
  } catch (err) {
    console.error(err);
    res.status(400).send({ success: false });
  }
});

router.get("/v1/favperson{/:id}", async (req, res) => {
  if (!req.params.id) {
    return res.status(400).json({ error: "Missing person id" });
  }
  try {
    const result = await FavPerson.findById(req.params.id).populate("person known_movie");
    if (!result) return res.status(404).json({ error: "Not found" });
    res.send(result);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Invalid person id" });
  }
});

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function findMatchingPersonIds(searchValue) {
  const search = new RegExp(escapeRegex(searchValue), "i");
  return Person.find({
    $or: [
      { name: { $regex: search } },
      { place_of_birth: { $regex: search } },
      { biography: { $regex: search } },
    ],
  }).distinct("_id");
}

function parseDataTableParams(req, allowedSortFields = []) {
  const body = req.body || {};
  const searchValue =
    typeof body.search?.value === "string" ? body.search.value.trim() : "";
  const start = Math.max(0, parseInt(body.start, 10) || 0);
  const length = Math.min(100, Math.max(1, parseInt(body.length, 10) || 10));
  const draw = parseInt(body.draw, 10) || 0;
  const sortQuery = generateSortQuery(req, allowedSortFields);
  return { searchValue, start, length, draw, sortQuery };
}

function generateSortQuery(req, allowedSortFields = []) {
  const cols = req.body?.columns;
  const order = req.body?.order?.[0];
  if (!Array.isArray(cols) || !order) return [];

  const colData = cols[order.column]?.data;
  const dir = order.dir === "desc" ? "desc" : "asc";
  if (typeof colData !== "string" || !allowedSortFields.includes(colData)) {
    return [];
  }
  return [[colData, dir]];
}

export { escapeRegex, parseDataTableParams };
export default router;
