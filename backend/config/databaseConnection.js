const mongoose = require("mongoose");

// Builds the MongoDB connection string from config.env.
// - Atlas (default): MONGO_USER, MONGO_PASSWORD, MONGO_CLUSTER, MONGO_DB
//   The password is URL-encoded here, so it may contain symbols like @ : / #
// - Any other server: set DB_URI to a full connection string; it wins over the Atlas values.
const buildDbUri = () => {
  const { DB_URI, MONGO_USER, MONGO_PASSWORD, MONGO_CLUSTER, MONGO_DB } = process.env;

  if (DB_URI) return DB_URI;

  if (!MONGO_USER || !MONGO_PASSWORD || !MONGO_CLUSTER) {
    throw new Error(
      "Database settings missing: set MONGO_USER, MONGO_PASSWORD and MONGO_CLUSTER (or DB_URI) in config/config.env"
    );
  }

  const user = encodeURIComponent(MONGO_USER);
  const password = encodeURIComponent(MONGO_PASSWORD);
  const db = MONGO_DB || "hospital";

  return `mongodb+srv://${user}:${password}@${MONGO_CLUSTER}/${db}?retryWrites=true&w=majority&appName=hospital-app`;
};

// Hides the password when the connection string is printed.
const maskUri = (uri) => uri.replace(/\/\/([^:/]+):[^@]+@/, "//$1:****@");

let listenersAdded = false;

const addConnectionListeners = () => {
  if (listenersAdded) return;
  listenersAdded = true;

  mongoose.connection.on("disconnected", () => console.warn("database disconnected"));
  mongoose.connection.on("reconnected", () => console.log("database reconnected"));
  mongoose.connection.on("error", (err) => console.error("database error:", err.message));
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Connects to MongoDB, retrying a few times because an Atlas free cluster
// can take a while to answer (for example right after it was resumed).
// Throws if every attempt fails.
const databaseConnection = async ({ retries = 5, quiet = false } = {}) => {
  const uri = buildDbUri();
  addConnectionListeners();

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000, // give up on one attempt after 10 s
        maxPoolSize: 10,
      });

      if (!quiet) {
        console.log(
          `database is connected: ${conn.connection.host}/${conn.connection.name}`
        );
      }
      return conn;
    } catch (err) {
      console.error(
        `database connection failed (attempt ${attempt}/${retries}) to ${maskUri(uri)}: ${err.message}`
      );

      if (attempt === retries) {
        throw new Error(
          "Could not connect to the database. Check config/config.env, your internet connection, " +
            "and in Atlas that the cluster is not paused and Network Access allows this IP."
        );
      }

      await wait(attempt * 2000); // 2 s, 4 s, 6 s, ...
    }
  }
};

module.exports = databaseConnection;
module.exports.buildDbUri = buildDbUri;
