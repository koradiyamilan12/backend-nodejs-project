const logger = require("../config/logger");
const { connect } = require("../config/rabbitmq");

const startWorker = async (queueName, processMessage) => {
  const channel = await connect(queueName, true);
  channel.prefetch(1);

  logger.info(`Worker listening on ${queueName}...`);

  channel.consume(queueName, async (msg) => {
    if (!msg) return;

    try {
      const data = JSON.parse(msg.content.toString());
      await processMessage(data);
      channel.ack(msg);
      logger.info(`Message processed from ${queueName}`);
    } catch (err) {
      logger.error(`Worker error on ${queueName}:`, err.stack);
      channel.nack(msg, false, true);
    }
  });

  process.on("SIGINT", async () => {
    logger.info(`Stopping worker ${queueName}...`);
    await channel.close();
    await channel.connection.close();
    process.exit(0);
  });
};

module.exports = { startWorker };
