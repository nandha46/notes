# Changelog

## [2026.2.0] - 2026-12-18

### Added
- Implemented persistent dark mode using `localStorage` (`darkMode`) with pre-render initialization in `views/includes/header.ejs` and `views/auth/header.ejs`.
- Added a quick-access dark mode toggle button in `views/includes/navbar.ejs` and dynamic sun/moon icon and label updates (`ni-sun` / `ni-moon`, `Light Mode` / `Dark Mode`) in `NioApp.ModeSwitch` (`public/assets/js/scripts.js`).
- Added Thumbnail View (`ni-view-grid-sq`) and List View (`ni-view-list-sq`) toggle buttons in DataTable toolbars (`public/assets/js/scripts.js`, `public/frontend/script.js`), gallery pages (`views/movies/movieGallery.ejs`, `views/tvshows/tvshowGallery.ejs`, `views/persons/personGallery.ejs`), and responsive `.dt-thumbnail-view` card grid styles in `public/assets/css/custom.css`.
- Added UI feature and EJS template rendering tests in `tests/ui.features.test.js`.

### Changed
- Removed DataTables export buttons (`copy`, `excel`, `csv`, `pdf`, `colvis`) and `data-export-title` attributes across table views, replacing them with Thumbnail View and List View toggles.
- Replaced placeholder `Open`, `Closed`, and `Onhold` options in `Filtered By` dropdowns with `Watched`, `Watchlist`, and `Favourite` links across `views/movies/films.ejs`, `views/movies/toDownloadMovie.ejs`, `views/tvshows/tvshows.ejs`, `views/tvshows/toDownloadTv.ejs`, `views/persons/allPersons.ejs`, and `views/persons/favPersons.ejs`.
