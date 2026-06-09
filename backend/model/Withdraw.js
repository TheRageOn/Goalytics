/*
 * Withdraw Model
 * Stores user withdrawal requests with Esewa payment details.
 */

const mongoose = require("mongoose");

const withdrawSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    pointsWithdrawn: {
      type: Number,
      required: true,
      min: 300,
    },
    amountInRupees: {
      type: Number,
      required: true,
    },
    esewaId: {
      type: String,
      required: true,
      match: /^\d{10}$/,
    },
    accountHolderName: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Withdraw", withdrawSchema);
