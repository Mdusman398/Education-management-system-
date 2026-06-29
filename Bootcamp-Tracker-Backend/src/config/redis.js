import { Redis } from "ioredis";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const redisOptions = {
  maxRetriesPerRequest: null,
};

// Only add TLS if the URL starts with rediss://
if (process.env.REDIS_URL?.startsWith("rediss://")) {
  redisOptions.tls = {
    rejectUnauthorized: false
  };
}

const redis = new Redis(process.env.REDIS_URL, redisOptions);

let lastErrorCode = null;
let errorCount = 0;

redis.on("error", (err) => {
    // Prevent spamming the same error repeatedly
    if (err.message === lastErrorCode) {
        errorCount++;
        if (errorCount % 100 === 0) {
            console.error(`❌ Redis error (repeated ${errorCount}x):`, err.message);
        }
        return;
    }

    lastErrorCode = err.message;
    errorCount = 1;

    if (err.code === 'ECONNREFUSED') {
        console.error(`❌ Redis connection refused at ${err.address}:${err.port}. Is Redis running?`);
    } else if (err.message.includes("max requests limit exceeded")) {
        console.error("⚠️ Upstash Quota Exceeded: Your Redis request limit has been reached.");
        console.error("👉 To stop these alerts, set DISABLE_WORKERS=true in your .env file.");
    } else if (err.message.includes("NOAUTH")) {
        console.error("❌ Redis Auth Error: Your REDIS_URL is missing a password or is incorrect.");
        console.error("👉 Check your .env file. It should be like: redis://:password@host:port");
    } else {
        console.error("❌ Redis error:", err.message);
    }
});

export default redis;