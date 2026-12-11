import Redis from "ioredis"
import logger from "./logger.config";


const redisConfig = {
    host: process.env.REDIS_HOST || "localhost",
    PORT: Number(process.env.REDIS_PORT || 6380),
    maxRetriesPerRequest: null
}
export const redis = new Redis(redisConfig);

redis.on('connect', () => {
    logger.info("Connected to redis successfully")
})
redis.on('error', () => {
    logger.error("Error connecting to redis")
})


export const createNewRedisConnection = () => {
    return new Redis(redisConfig)

}