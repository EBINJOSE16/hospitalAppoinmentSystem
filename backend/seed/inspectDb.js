// Read-only: lists every database on the server and how many documents each collection holds.
// Usage (from the backend folder): node seed/inspectDb.js

const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const databaseConnection = require("../config/databaseConnection");

dotenv.config({ path: path.join(__dirname, "..", "config", "config.env") });

async function inspect() {
  await databaseConnection();
  const client = mongoose.connection.getClient();
  const { databases } = await client.db().admin().listDatabases({ nameOnly: true });

  for (const { name } of databases) {
    if (["admin", "local", "config"].includes(name)) continue;
    console.log(`Database: ${name}`);
    const db = client.db(name);
    for (const c of await db.listCollections().toArray()) {
      console.log(`  ${c.name}: ${await db.collection(c.name).countDocuments()} documents`);
    }
  }
}

inspect()
  .catch((err) => {
    console.error("Could not inspect database:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
