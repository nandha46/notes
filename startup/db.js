import mongoose from "mongoose";
import config from 'config';
import SyncStatus from "../models/sync_status.js";

const db_url = config.get('db_url');
const db_name = config.get('db_name');

export default function (logger) {
  mongoose
    .connect(`${db_url}${db_name}`)
    .then(async () => {
      logger.info("connected to MongoDB");
      await SyncStatus.updateMany(
        { isRunning: true },
        { isRunning: false, stopRequested: false }
      );
    })
    .catch((err) => {
      logger.error("Could not connect to MongoDB", err);
      process.exit(1);
    });
}
