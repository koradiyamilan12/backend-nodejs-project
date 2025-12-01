const eventEmitter = require("../utils/eventManager");

const clients = [];

const events = async(req, res, next) => {
  try {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    res.write("data: Connected to server\n\n");

    const client = { res };
    clients.push(client);

    req.on("close", () => {
      clients.splice(clients.indexOf(client), 1);
      res.end();
    });
  } catch (error) {
    next(error);
  }
};

eventEmitter.on("userCreated", (user) => {
  clients.forEach((client) => {
    client.res.write("event: userCreated\n");
    client.res.write(`data: ${JSON.stringify(user)}\n\n`);
  });
});

const packageEvents = async(req, res, next) => {
  try {
    const ee = new eventEmitter();
    ee.on("message", function(text) {
      console.log(text);
    });
    ee.emit("message", "hello world");
  } catch (error) {
    next(error);
  }
};

module.exports = {
  events,
  packageEvents,
};