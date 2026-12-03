import path from "path";
import { promises as fsPromises } from "fs";
import axios from "axios";

import delay from "./delay_service.js";
import fileExists from "./file_service.js";
import logger from "../startup/logger.js";

const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/original";

/**
 * Download missing TMDB images for documents in a Mongoose model and mark them downloaded.
 */
export async function downloadPosters({ model, pathField, imageDirectory, delayMs = 0 }) {
  const docs = await model
    .find({
      $and: [
        { [pathField]: { $ne: null } },
        { [pathField]: { $exists: true } },
        { poster_downloaded: { $exists: false } },
      ],
    })
    .select(pathField);

  const rootDir = path.resolve();
  let downloaded = 0;
  let alreadyExists = 0;
  let failed = 0;

  for (const doc of docs) {
    if (delayMs > 0) {
      await delay(delayMs);
    }

    const remotePath = doc[pathField];
    try {
      const fileName = path.basename(remotePath);
      const imagePath = path.join(rootDir, imageDirectory, fileName);

      if (await fileExists(imagePath)) {
        doc.poster_downloaded = true;
        await doc.save();
        alreadyExists++;
        continue;
      }

      const response = await axios.get(`${TMDB_IMAGE_BASE_URL}${remotePath}`, {
        responseType: "arraybuffer",
      });

      await fsPromises.writeFile(imagePath, response.data);
      doc.poster_downloaded = true;
      await doc.save();
      downloaded++;
    } catch (error) {
      failed++;
      if (error.response && error.response.status !== 404) {
        logger.error("Poster download error", { status: error.response.status, remotePath });
      } else {
        logger.warn("Skipping poster download error", { message: error.message });
      }
    }
  }

  return { downloaded, alreadyExists, failed };
}
