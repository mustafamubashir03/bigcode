import mongoose from "mongoose";
import logger from "./logger.config";
import { serverConfig } from ".";

export const connectDB = async () => {
    try {
        await mongoose.connect(serverConfig.DB_URL)
        logger.info("Connected to mongodb")
        mongoose.connection.on("error", () => {
            logger.error("Monogodb connection error")
        })
        mongoose.connection.on("disconnected", () => {
            logger.warn("Mongodb disconnected")
        })
        process.on("SIGINT", async () => {
            await mongoose.connection.close()
            logger.info("Mongodb connection closed")
            process.exit(0)
        })

    } catch (error) {
        logger.error("Failed to connect mongodb", error)
        process.exit(1)

    }

}