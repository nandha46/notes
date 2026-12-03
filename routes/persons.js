import express from "express";
import mongoose from "mongoose";
const router = express.Router();

import authMiddleware from '../middleware/auth.js';
import Person from "../models/person.js";
import { downloadPosters } from "../services/poster_service.js";

router.get('/persons', authMiddleware, async(req, res)=> {
    res.status(200).render('persons/allPersons', {title: "All Persons"});
});

router.get('/persons-fav', authMiddleware, async(req, res)=> {
    res.status(200).render('persons/favPersons', {title: "Favorite Persons", serverside_class:"datatable-init-export-serverside-fav-persons"});
});

router.get('/persons-known', authMiddleware, async(req, res)=> {
    res.status(200).render('persons/favPersons', {title: "Known Persons", serverside_class:"datatable-init-export-serverside-known-persons"});
});

router.get('/persons-gallery', authMiddleware, async(req, res) => {
    const perPage = 48;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const filter = { profile_path: { $ne: null }, poster_downloaded: true };

    const [totalPersons, persons] = await Promise.all([
        Person.countDocuments(filter),
        Person.find(filter).skip((page - 1) * perPage).limit(perPage),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalPersons / perPage));
    res.status(200).render('persons/personGallery', {
        title: "Person Gallery",
        persons,
        page,
        totalPages,
        totalPersons,
    });
});

router.get('/download-persons-posters', authMiddleware, async(req, res) => {
    const { downloaded, alreadyExists, failed } = await downloadPosters({
        model: Person,
        pathField: 'profile_path',
        imageDirectory: 'public/tmdb/person_posters',
        delayMs: 500,
    });

    res.status(200).send({
        status: true,
        downloaded,
        alreadyExists,
        failed
    });
});

router.get('/persons/:id', authMiddleware, async (req, res) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(404).render('auth/error', { title: "Error", code: 404 });
    }
    const person = await Person.findById(req.params.id);
    if (!person) {
        return res.status(404).render('auth/error', { title: "Error", code: 404 });
    }
    res.status(200).render('persons/personDetail', { title: person.name, person });
});

export default router;