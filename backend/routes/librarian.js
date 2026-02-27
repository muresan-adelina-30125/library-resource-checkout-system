const express = require('express');
const router = express.Router();
const QRCode = require("qrcode");

const Book = require('../models/book');
const User = require('../models/User');
const Checkout = require('../models/checkout');
const Waitlist = require('../models/waitlist');

// ✅ Add new book + QR generation
router.post("/create", async (req, res) => {
  try {
    const { title, author, available_copies } = req.body;

    const qrCodeValue = "BOOK-" + Date.now();
    const qrImage = await QRCode.toDataURL(qrCodeValue);

    const book = new Book({
      title,
      author,
      available_copies,
      qr_code: qrCodeValue
    });

    await book.save();

    res.json({
      message: "Book created",
      qr_code: qrCodeValue,
      qr_image: qrImage
    });
  } catch (e) {
    res.status(500).json({ message: "Create book failed", error: String(e) });
  }
});

// ✅ View all books (real-time availability)
router.get('/books', async (req, res) => {
  const books = await Book.find().sort({ createdAt: -1 });
  res.json(books);
});

// ✅ View overdue checkouts
router.get('/overdue', async (req, res) => {
  const today = new Date();
  const overdue = await Checkout.find({
    due_date: { $lt: today },
    returned: false
  }).populate('book_id user_id');

  res.json(overdue);
});

// ✅ Simulate reminders (prints in console)
router.post('/overdue/remind', async (req, res) => {
  const today = new Date();
  const overdue = await Checkout.find({
    due_date: { $lt: today },
    returned: false
  }).populate('book_id user_id');

  overdue.forEach(c => {
    console.log(`
==============================
REMINDER (SIMULATED)
To: ${c.user_id?.email}
Book: ${c.book_id?.title}
Due: ${c.due_date}
==============================
`);
  });

  res.json({ message: "Reminders simulated", count: overdue.length });
});

// ✅ Statistics (popular, totals, overdue)
router.get('/stats', async (req, res) => {
  const totalBooks = await Book.countDocuments();
  const totalUsers = await User.countDocuments();
  const totalCheckouts = await Checkout.countDocuments();

  const overdue = await Checkout.countDocuments({
    returned: false,
    due_date: { $lt: new Date() }
  });

  const popular = await Checkout.aggregate([
    { $group: { _id: "$book_id", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 }
  ]);

  res.json({
    totalBooks,
    totalUsers,
    totalCheckouts,
    overdue,
    popularBooks: popular
  });
});

router.get('/users', async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users);
});

module.exports = router;