const mongoose = require('mongoose');

const WaitlistSchema = new mongoose.Schema({
  book_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  role: String,
  position: Number
});

module.exports = mongoose.model('Waitlist', WaitlistSchema);