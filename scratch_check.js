const mongoose = require('mongoose');

async function check() {
  // Let's try both 127.0.0.1 and localhost
  const URIs = ['mongodb://127.0.0.1/quizify', 'mongodb://localhost:27017/quizify'];

  for (const uri of URIs) {
    try {
      console.log('Connecting to', uri);
      const conn = await mongoose.connect(uri);
      const admin = conn.connection.db.admin();
      const dbs = await admin.listDatabases();
      console.log('Databases:', dbs.databases.map(d => d.name));

      const collections = await conn.connection.db.listCollections().toArray();
      console.log('Collections in quizify:', collections.map(c => c.name));

      const userSchema = new mongoose.Schema({}, { strict: false });
      // In mongoose, check if model User already exists
      const User = mongoose.models.User || mongoose.model('User', userSchema, 'users');
      const usersCount = await User.countDocuments();
      console.log('Users count:', usersCount);

      if (usersCount > 0) {
        const someUsers = await User.find().limit(5);
        console.log('Sample users:', JSON.stringify(someUsers, null, 2));
      }

      await mongoose.disconnect();
    } catch (err) {
      console.error('Error for', uri, err.message);
    }
  }
}

check().catch(console.error);
