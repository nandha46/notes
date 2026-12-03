import jwt from 'jsonwebtoken';
import config from "config";

function verifyToken(req, res, next) {
    const token = req.cookies?.jwt;
    res.locals.user = null;

    const isApiRequest = req.originalUrl.startsWith('/api') || req.xhr;
    if (!token) {
        return isApiRequest
            ? res.status(401).json({ error: 'Authentication required' })
            : res.redirect(302, '/login');
    }

    try {
        const decoded = jwt.verify(token, config.get('jwt_private_key'));
        res.locals.user = decoded;
        next();
    } catch (err) {
        res.clearCookie('jwt');
        return isApiRequest
            ? res.status(401).json({ error: 'Invalid or expired token' })
            : res.redirect(302, '/login');
    }
}

export default verifyToken;