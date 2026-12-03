import logger from "../startup/logger.js";

export default function (err, req, res, next) {
    logger.error(err.message, err);
    const message = process.env.NODE_ENV === "production"
        ? "Internal Server Error"
        : err.message;
    res.status(500).send(message);
}