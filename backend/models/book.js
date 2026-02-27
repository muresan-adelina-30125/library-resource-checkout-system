const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    author: {
      type: String,
      required: true
    },

    available_copies: {
      type: Number,
      default: 1
    },

    qr_code: {
      type: String
    }
  },
  {
    collection: "carti", // 🔥 Forțează colecția din MongoDB
    timestamps: true     // 🔥 Adaugă createdAt + updatedAt automat
  }
);

// 🔥 EXPORT CORECT — FOARTE IMPORTANT
module.exports = mongoose.model("Book", bookSchema);