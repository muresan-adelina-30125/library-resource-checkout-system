const mongoose = require('mongoose');

const CheckoutSchema = new mongoose.Schema({
  book_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  checkout_date: Date,
  due_date: Date,
  returned: { type: Boolean, default: false },
  late_fee: { type: Number, default: 0 }
});

module.exports = mongoose.model('Checkout', CheckoutSchema);