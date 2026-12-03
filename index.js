import express from 'express';
const app = express();
import helmet from 'helmet';
import morgan from 'morgan';

import logger from './startup/logger.js';

import compression from 'compression';
app.use(compression());

app.use(helmet({
    contentSecurityPolicy: {
        useDefaults: true,
        directives: {
            "script-src": ["'self'", "'unsafe-inline'"],
            "script-src-attr": ["'unsafe-inline'"],
            "img-src": ["'self'", "data:", "https://image.tmdb.org"],
        },
    },
}));

app.use(morgan('dev'));

import config from 'config';
import validateConfig from './startup/config.js';
validateConfig();

app.set('view engine', 'ejs');
app.set('views', './views');

import cookieParser from 'cookie-parser';
app.use(cookieParser());

import routes from './startup/routes.js';
routes(app);
import db from './startup/db.js';
db(logger);
const port = config.get('port');

app.listen(port, () => {
    console.log(`listening on port ${port}....`);
});


