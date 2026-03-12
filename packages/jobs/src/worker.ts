import { Queue, Worker } from "bullmq";
import IORedis from "ioredis";
import pino from "pino";

const logger = pino({ name: "jobs-worker" });
const connection = new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", { maxRetriesPerRequest: null });

export const syncQueue = new Queue("sync-jobs", { connection });

new Worker(
  "sync-jobs",
  async (job) => {
    logger.info({ jobId: job.id, name: job.name }, "Processing sync job");
    return { processedAt: new Date().toISOString() };
  },
  {
    connection,
    concurrency: 4
  }
);
