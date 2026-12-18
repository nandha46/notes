import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import ejs from "ejs";

const ROOT = process.cwd();

async function readText(relPath) {
  return fs.readFile(path.join(ROOT, relPath), "utf8");
}

test("Dark mode is persisted via localStorage and updates icons in scripts and headers", async () => {
  const [header, authHeader, navbar, scripts] = await Promise.all([
    readText("views/includes/header.ejs"),
    readText("views/auth/header.ejs"),
    readText("views/includes/navbar.ejs"),
    readText("public/assets/js/scripts.js"),
  ]);

  assert.match(header, /localStorage\.getItem\(['"]darkMode['"]\)/);
  assert.match(authHeader, /localStorage\.getItem\(['"]darkMode['"]\)/);
  assert.match(navbar, /class="nk-quick-nav-icon dark-switch"/);
  assert.match(navbar, /ni-moon/);

  assert.match(scripts, /NioApp\.ModeSwitch/);
  assert.match(scripts, /localStorage\.getItem\(['"]darkMode['"]\)/);
  assert.match(scripts, /localStorage\.setItem\(['"]darkMode['"]/);
  assert.match(scripts, /ni-sun/);
  assert.match(scripts, /ni-moon/);
  assert.match(scripts, /Light Mode/);
  assert.match(scripts, /Dark Mode/);
});

test("DataTables replace export buttons with thumbnail and list view toggle buttons", async () => {
  const [scripts, frontendScript, customCss] = await Promise.all([
    readText("public/assets/js/scripts.js"),
    readText("public/frontend/script.js"),
    readText("public/assets/css/custom.css"),
  ]);

  assert.doesNotMatch(scripts, /dt-export-buttons/);
  assert.doesNotMatch(scripts, /\['copy',\s*'excel',\s*'csv',\s*'pdf',\s*'colvis'\]/);
  assert.match(scripts, /dt-view-buttons/);
  assert.match(scripts, /btn-view-thumbnail/);
  assert.match(scripts, /btn-view-list/);
  assert.match(scripts, /ni-view-grid-sq/);
  assert.match(scripts, /ni-view-list-sq/);

  assert.doesNotMatch(frontendScript, /"copy"/);
  assert.match(frontendScript, /viewToggle:\s*true/);

  assert.match(customCss, /\.dt-thumbnail-view/);
});

test("Filter By dropdowns use Watched, Watchlist, and Favourite options", async () => {
  const filterViews = [
    "views/movies/films.ejs",
    "views/movies/toDownloadMovie.ejs",
    "views/tvshows/tvshows.ejs",
    "views/tvshows/toDownloadTv.ejs",
    "views/persons/allPersons.ejs",
    "views/persons/favPersons.ejs",
  ];

  for (const relPath of filterViews) {
    const content = await readText(relPath);
    assert.match(content, />Watched<\/span>/, `${relPath} missing Watched option`);
    assert.match(content, />Watchlist<\/span>/, `${relPath} missing Watchlist option`);
    assert.match(content, />Favourite<\/span>/, `${relPath} missing Favourite option`);
    assert.doesNotMatch(content, />Open<\/span>/, `${relPath} still contains Open option`);
    assert.doesNotMatch(content, />Closed<\/span>/, `${relPath} still contains Closed option`);
    assert.doesNotMatch(content, />Onhold<\/span>/, `${relPath} still contains Onhold option`);
    assert.doesNotMatch(content, /data-export-title/, `${relPath} still contains data-export-title`);
  }
});

test("Table and gallery EJS templates render without errors and include view toggles", async () => {
  const baseLocals = {
    title: "Test Page",
    user: { name: "Test User", email: "test@example.com", isAdmin: true, profile: null },
  };

  const renderedFilms = await ejs.renderFile(path.join(ROOT, "views/movies/films.ejs"), {
    ...baseLocals,
    movieCount: 10,
  });
  assert.match(renderedFilms, /data-thumbnail-url="\/films\/gallery"/);
  assert.match(renderedFilms, /Watched/);

  const renderedMovieGallery = await ejs.renderFile(path.join(ROOT, "views/movies/movieGallery.ejs"), {
    ...baseLocals,
    allFilms: [{ poster_path: "/abc.jpg" }],
    page: 1,
    totalPages: 1,
    totalFilms: 1,
    selectedLang: "",
    languages: ["en"],
  });
  assert.match(renderedMovieGallery, /href="\/films\/all"/);
  assert.match(renderedMovieGallery, /ni-view-grid-sq/);
  assert.match(renderedMovieGallery, /ni-view-list-sq/);

  const renderedTvShows = await ejs.renderFile(path.join(ROOT, "views/tvshows/tvshows.ejs"), {
    ...baseLocals,
    allShows: [
      {
        name: "Show",
        original_language: "en",
        vote_average: 8.5,
        genre_ids: [18],
        first_air_date: "2024-01-01",
      },
    ],
  });
  assert.match(renderedTvShows, /data-thumbnail-url="\/tvshows-gallery"/);

  const renderedTvGallery = await ejs.renderFile(path.join(ROOT, "views/tvshows/tvshowGallery.ejs"), {
    ...baseLocals,
    allShows: [{ name: "Show", original_language: "en", vote_average: 8.5, poster_path: "/tv.jpg" }],
  });
  assert.match(renderedTvGallery, /href="\/all-tvshows"/);

  const renderedPersons = await ejs.renderFile(path.join(ROOT, "views/persons/allPersons.ejs"), {
    ...baseLocals,
  });
  assert.match(renderedPersons, /data-thumbnail-url="\/persons-gallery"/);

  const renderedPersonGallery = await ejs.renderFile(path.join(ROOT, "views/persons/personGallery.ejs"), {
    ...baseLocals,
    persons: [{ name: "Actor", gender: 2, popularity: 10, profile_path: "/p.jpg" }],
    page: 1,
    totalPages: 1,
    totalPersons: 1,
  });
  assert.match(renderedPersonGallery, /href="\/persons"/);
});
