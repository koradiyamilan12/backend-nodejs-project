require("dotenv").config();
const http = require("http");
const app = require("./app");
const initSocket = require("./src/config/socket");
const logger = require("./src/config/logger");

const server = http.createServer(app);

initSocket(server);

const PORT = Number(process.env.PORT ?? 3000);

// console.log(typeof PORT);

server.listen(PORT, () => {
  logger.info(`Server running on http://localhost:%i`, PORT);
  logger.info(`API docs available at http://localhost:%i/api-docs`, PORT);
});

// const name = "test";
// const number = 5;
// const error = new Error("Test error");
// const boolean = true;

// logger.error("Hello from logger! Error: %o", error);
// logger.info("Hello from logger! Name: %s", name);
// logger.info("Hello from logger! Number: %i", Number(number));
// logger.info("Hello from logger! Boolean: %o", boolean);
// logger.info("Hello from logger! Object: %o", { name, number, error, boolean });
// logger.info("hello from logger! Name: %s", name, "Number: %i", Number(number), "Boolean: %o", boolean);
// logger.info("hello from logger! Name: %s, Number: %i, Boolean: %o", name, Number(number), boolean);
// console.log("hello from logger! Name: %s, Number: %i, Boolean: %o", name, number, boolean);