const mongoose = require('mongoose');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Retries because, in Docker, MongoDB can start slower than the server.
async function connectDB(retries = 15) {
  const uri = process.env.MONGO_URI || 'mongodb://mongodb:27017/CESMA_db';
  for (let i = 1; i <= retries; i++) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
      console.log(`✅ MongoDB connecté (${mongoose.connection.name})`);
      return;
    } catch (err) {
      console.error(`❌ MongoDB (${i}/${retries}) : ${err.message}`);
      if (i === retries) throw err;
      await sleep(2000);
    }
  }
}

module.exports = connectDB;