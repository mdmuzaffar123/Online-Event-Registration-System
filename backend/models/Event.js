import mongoose from "mongoose";
import slugify from "slugify";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    slug: { type: String, unique: true, index: true },
    description: { type: String, trim: true },
    banner: { type: String },
    category: { type: String, required: [true, "Category is required"], trim: true },
    organizer: { type: String, trim: true },
    eventType: { type: String, enum: ["Online", "Offline", "Hybrid"], default: "Offline" },
    location: { type: String, trim: true },
    onlineMeetingLink: { type: String, trim: true },
    startDate: { type: Date, required: [true, "Start date is required"] },
    endDate: { type: Date },
    registrationStart: { type: Date },
    registrationDeadline: { type: Date },
    capacity: { type: Number, default: 100, min: 1 },
    registeredCount: { type: Number, default: 0, min: 0 },
    price: { type: Number, default: 0, min: 0 },
    requirements: { type: String, trim: true },
    status: {
      type: String,
      enum: ["draft", "published", "cancelled", "completed"],
      default: "draft",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// Generate a unique slug from the title
eventSchema.pre("save", async function () {
  if (!this.isModified("title") && this.slug) return;
  const base = slugify(this.title, { lower: true, strict: true });
  let slug = base;
  let n = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const exists = await mongoose.models.Event.findOne({ slug, _id: { $ne: this._id } });
    if (!exists) break;
    slug = `${base}-${n++}`;
  }
  this.slug = slug;
});

eventSchema.virtual("seatsAvailable").get(function () {
  return Math.max(this.capacity - (this.registeredCount || 0), 0);
});

eventSchema.set("toJSON", { virtuals: true });
eventSchema.set("toObject", { virtuals: true });

export default mongoose.model("Event", eventSchema);
