const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const MONGODB_URI = 'mongodb://127.0.0.1/quizify';
const SALT = 10;

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected');

  const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: { type: String },
    verified: { type: Boolean, default: false }
  }, { collection: 'users' });

  const User = mongoose.models.User || mongoose.model('User', userSchema);

  // Delete if exists
  await User.deleteOne({ email: 'haweloc616@soco7.com' });

  const hashedPassword = await bcrypt.hash('Jatin@1234', SALT);
  const user = new User({
    name: 'Test User',
    email: 'haweloc616@soco7.com',
    password: hashedPassword,
    verified: true
  });

  await user.save();
  console.log('Test User Inserted and Verified!');

  await mongoose.disconnect();
}

run().catch(console.error);
