const { connect } = require("../config/rabbitmq");

const sendMessage = async (queueName, message) => {
  const channel = await connect(queueName, true);
  return new Promise((resolve, reject) => {
    channel.sendToQueue(
      queueName,
      Buffer.from(JSON.stringify(message)),
      { persistent: true },
      (err) => {
        if (err) reject(err);
        else resolve();
      }
    );
  });
};

module.exports = { sendMessage };
