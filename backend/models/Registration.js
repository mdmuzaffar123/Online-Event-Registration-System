import mongoose from "mongoose";
import crypto from "crypto";

const registrationSchema = new mongoose.Schema(
  {
    registrationId: { type: String, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    ticketCode: { type: String, unique: true, index: true },
    ticketToken: { type: String }, // secret token encoded in the QR for verification
    qrCode: { type: String }, // data-URL image
    ticketCount: { type: Number, default: 1, min: 1 },
    registrationStatus: {
      type: String,
      enum: ["pending", "confirmed", "approved", "rejected", "cancelled", "waitlisted"],
      default: "confirmed",
    },
    paymentStatus: {
      type: String,
      enum: ["not_required", "pending", "paid", "refunded"],
      default: "not_required",
    },
    checkedIn: { type: Boolean, default: false },
    checkedInAt: { type: Date },
    registeredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// One user can register for a given event only once.
registrationSchema.index({ user: 1, event: 1 }, { unique: true });

registrationSchema.pre("validate", function () {
  if (!this.registrationId) {
    this.registrationId = "REG-" + crypto.randomBytes(4).toString("hex").toUpperCase();
  }
  if (!this.ticketCode) {
    this.ticketCode = "TKT-" + crypto.randomBytes(5).toString("hex").toUpperCase();
  }
  if (!this.ticketToken) {
    this.ticketToken = crypto.randomBytes(16).toString("hex");
  }
});

export default mongoose.model("Registration", registrationSchema);
