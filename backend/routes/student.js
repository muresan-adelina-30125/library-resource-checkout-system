const express = require('express');
const router = express.Router();

const Book = require('../models/book');
const User = require('../models/User');
const Checkout = require('../models/checkout');
const Waitlist = require('../models/waitlist');

function getDueDays(role) {
  return role === "faculty" ? 30 : 14;
}

// 🔹 List books
router.get('/books', async (req, res) => {
  const books = await Book.find().sort({ createdAt: -1 });
  res.json(books);
});

// 🔹 Checkout
router.post('/checkout', async (req, res) => {
  try {
    const user_id = String(req.body.user_id || "").trim();
    const qr_code = String(req.body.qr_code || "").trim();

    if (!user_id || !qr_code)
      return res.status(400).json({ message: "user_id and qr_code required" });

    const user = await User.findById(user_id);
    if (!user)
      return res.status(404).json({ message: "User not found" });

    const book = await Book.findOne({ qr_code });
    if (!book)
      return res.status(404).json({ message: "Book not found by QR" });

    if (book.available_copies > 0) {
      const dueDays = getDueDays(user.role);
      const dueDate = new Date(Date.now() + dueDays * 86400000);

      const checkout = await Checkout.create({
        user_id,
        book_id: book._id,
        checkout_date: new Date(),
        due_date: dueDate
      });

      book.available_copies -= 1;
      await book.save();

      return res.json({
        message: "Checkout successful",
        checkout,
        due_date: dueDate
      });
    }

    // join waitlist
    const existing = await Waitlist.findOne({ book_id: book._id, user_id });
    if (existing)
      return res.json({ message: "Already in waitlist", position: existing.position });

    const count = await Waitlist.countDocuments({ book_id: book._id });

    const wl = await Waitlist.create({
      book_id: book._id,
      user_id,
      role: user.role,
      position: count + 1
    });

    res.json({
      message: "Book unavailable. Added to waitlist",
      position: wl.position
    });

  } catch (e) {
    res.status(500).json({ message: "Checkout failed", error: String(e) });
  }
});

// 🔹 Return
router.post('/return', async (req, res) => {
  try {
    const checkout_id = String(req.body.checkout_id || "").trim();

    const checkout = await Checkout.findById(checkout_id)
      .populate('book_id')
      .populate('user_id');

    if (!checkout)
      return res.status(404).json({ message: "Checkout not found" });

    if (checkout.returned)
      return res.json({ message: "Already returned", lateFee: checkout.late_fee });

    let lateFee = 0;
    const today = new Date();

    if (today > checkout.due_date) {
      const diffDays = Math.ceil((today - checkout.due_date) / 86400000);
      lateFee = diffDays * 2;
    }

    checkout.returned = true;
    checkout.late_fee = lateFee;
    await checkout.save();

    const book = checkout.book_id;
    book.available_copies += 1;
    await book.save();

    // priority queue
    const waitlist = await Waitlist.find({ book_id: book._id })
      .sort({ createdAt: 1 })
      .populate('user_id');

    if (waitlist.length > 0 && book.available_copies > 0) {

      let next = waitlist.find(w => w.role === "faculty") || waitlist[0];

      console.log(`
==============================
NOTIFICATION (SIMULATED)
User: ${next.user_id.email}
Book available: ${book.title}
Role: ${next.role}
==============================
`);

      await Waitlist.findByIdAndDelete(next._id);

      const dueDays = getDueDays(next.role);
      const dueDate = new Date(Date.now() + dueDays * 86400000);

      await Checkout.create({
        user_id: next.user_id._id,
        book_id: book._id,
        checkout_date: new Date(),
        due_date: dueDate
      });

      book.available_copies -= 1;
      await book.save();
    }

    res.json({ message: "Book returned", lateFee });

  } catch (e) {
    res.status(500).json({ message: "Return failed", error: String(e) });
  }
});

// 🔹 History
router.get('/history/:user_id', async (req, res) => {
  const user_id = String(req.params.user_id || "").trim();

  const history = await Checkout.find({ user_id })
    .populate('book_id')
    .sort({ checkout_date: -1 });

  res.json(history);
});

module.exports = router;