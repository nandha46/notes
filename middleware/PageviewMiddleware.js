import Pageview from '../models/pageview.js'
import logger from '../startup/logger.js'

function storePageview(req, res, next){
    if (req.path.startsWith('/api/')) {
        return next();
    }

    const pageview = new Pageview({
        ip: req.ip,
        page: req.path
    });
    pageview.save().catch(err => {
        logger.error('Failed to store pageview', err);
    });
    next();
}

export default storePageview;