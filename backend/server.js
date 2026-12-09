const path = require("path");
const dotenv = require("dotenv");

// Load settings before anything else reads process.env
dotenv.config({ path: path.join(__dirname, "config", "config.env") });

const mongoose = require("mongoose");
const app = require("./app");
const databaseConnection = require("./config/databaseConnection");

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    // Only start taking requests once the database is reachable
    await databaseConnection();

    const server = app.listen(PORT, () => {
      console.log(`server is running on port ${PORT}`);
    });

    // Close the database connection cleanly when the server stops
    const shutdown = async () => {
      server.close();
      await mongoose.connection.close();
      process.exit(0);
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

start();
