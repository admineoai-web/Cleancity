const { MongoClient, ServerApiVersion } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_URI || process.env.MONGO_URI, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true },
});

let db;
async function getDb() {
  if (!db) {
    await client.connect();
    db = client.db(process.env.DB_NAME || "cleanlinessDB");
    console.log("MongoDB connected:", db.databaseName);
  }
  return db;
}

module.exports = getDb;