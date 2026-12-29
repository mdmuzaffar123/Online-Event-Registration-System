import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Event from "./models/Event.js";
import Category from "./models/Category.js";
import Registration from "./models/Registration.js";
import Notification from "./models/Notification.js";
import ContactMessage from "./models/ContactMessage.js";
import { generateTicketQR } from "./utils/ticket.js";

const daysFromNow = (d) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);

const categories = [
  { name: "Hackathon", description: "Competitive coding and building events." },
  { name: "Workshop", description: "Hands-on skill-building sessions." },
  { name: "Seminar", description: "Expert talks and knowledge sessions." },
  { name: "Cultural Event", description: "Music, dance, and arts celebrations." },
  { name: "Sports Event", description: "Athletic competitions and tournaments." },
];

function buildEvents(adminId) {
  const base = [
    ["National Level Hackathon", "Hackathon", "Offline", 30, 250, "Innovation Cell", "Main Auditorium"],
    ["Annual College Fest", "Cultural Event", "Offline", 10, 0, "Student Council", "College Grounds"],
    ["Web Development Workshop", "Workshop", "Hybrid", 7, 150, "CS Department", "Lab 3 / Online"],
    ["AI & Machine Learning Seminar", "Seminar", "Offline", 14, 0, "AI Club", "Seminar Hall A"],
    ["Competitive Coding Contest", "Hackathon", "Online", 5, 50, "Coding Club", "Online"],
    ["Cultural Night 2027", "Cultural Event", "Offline", 20, 100, "Cultural Committee", "Open Air Theatre"],
    ["Entrepreneurship Summit", "Seminar", "Offline", 25, 300, "E-Cell", "Convention Center"],
    ["Inter-College Sports Tournament", "Sports Event", "Offline", 12, 0, "Sports Dept", "Sports Complex"],
    ["UI/UX Design Workshop", "Workshop", "Online", 9, 120, "Design Club", "Online"],
    ["Robotics Challenge", "Hackathon", "Offline", 40, 200, "Robotics Club", "Engineering Block"],
    ["Data Science Bootcamp", "Workshop", "Hybrid", 18, 500, "Analytics Club", "Lab 5 / Online"],
    ["Photography Contest", "Competition", "Offline", 16, 50, "Media Club", "Fine Arts Dept"],
  ];
  return base.map(([title, category, eventType, startIn, price, organizer, location], i) => ({
    title,
    description: `${title} — join us for an exciting ${category.toLowerCase()} experience. Network, learn, and compete with the best.`,
    category,
    eventType,
    organizer,
    location: eventType === "Online" ? "" : location,
    onlineMeetingLink: eventType !== "Offline" ? "https://meet.eventhub.dev/room" : "",
    banner: `https://picsum.photos/seed/eventhub${i}/800/400`,
    startDate: daysFromNow(startIn),
    endDate: daysFromNow(startIn),
    registrationDeadline: daysFromNow(startIn - 1),
    capacity: [50, 500, 60, 200, 300, 400, 250, 100, 80, 40, 150, 70][i],
    price,
    requirements: "Bring your student ID. Laptops recommended for technical events.",
    status: "published",
    createdBy: adminId,
  }));
}

async function run() {
  await connectDB();
  const destroy = process.argv.includes("--destroy");

  console.log("Clearing existing data...");
  await Promise.all([
    User.deleteMany({}),
    Event.deleteMany({}),
    Category.deleteMany({}),
    Notification.deleteMany({}),
    ContactMessage.deleteMany({}),
  ]);

  // Drop the registrations collection outright to clear any stale indexes
  // (an earlier demo model used a different unique index), then rebuild
  // indexes from the current schema.
  await mongoose.connection.collection("registrations").drop().catch(() => {});
  await Registration.syncIndexes();

  if (destroy) {
    console.log("Database cleared. Exiting (--destroy).");
    await mongoose.disconnect();
    return;
  }

  console.log("Seeding categories...");
  await Category.create(categories);

  console.log("Seeding admin + users...");
  const admin = await User.create({
    name: "Event Admin",
    email: "admin@eventhub.dev",
    phone: "9999900000",
    college: "EventHub University",
    department: "Administration",
    role: "admin",
    password: "Admin@123",
  });

  const userDefs = [
    "Aarav Sharma", "Priya Nair", "Rahul Verma", "Sneha Iyer", "Arjun Mehta",
    "Ananya Gupta", "Vikram Singh", "Isha Reddy", "Kabir Khan", "Diya Patel",
  ].map((name, i) => ({
    name,
    email: `user${i + 1}@eventhub.dev`,
    phone: `98765${String(10000 + i).slice(-5)}`,
    college: "EventHub University",
    department: ["CSE", "ECE", "IT", "MECH", "Design"][i % 5],
    year: ["1st", "2nd", "3rd", "4th"][i % 4],
    password: "User@123",
  }));
  const users = await User.create(userDefs);

  console.log("Seeding events...");
  const events = await Event.create(buildEvents(admin._id));

  console.log("Seeding registrations...");
  let count = 0;
  for (let e = 0; e < 6; e++) {
    const event = events[e];
    const numRegs = 3 + (e % 4);
    for (let u = 0; u < numRegs && u < users.length; u++) {
      const reg = new Registration({
        user: users[u]._id,
        event: event._id,
        ticketCount: 1,
        registrationStatus: "confirmed",
        paymentStatus: event.price > 0 ? "pending" : "not_required",
      });
      await reg.save();
      reg.qrCode = await generateTicketQR(reg);
      await reg.save();
      event.registeredCount += 1;
      count++;
    }
    await event.save();
  }

  console.log("Seeding sample notifications + contact message...");
  await Notification.create({
    user: users[0]._id,
    title: "Welcome to EventHub",
    message: "Thanks for joining! Explore and register for events.",
    type: "info",
  });
  await ContactMessage.create({
    name: "Curious Student",
    email: "curious@college.edu",
    subject: "How do I get a refund?",
    message: "I registered for a paid event but can no longer attend. What is the refund policy?",
  });

  console.log("\n✅ Seed complete!");
  console.log(`   Categories: ${categories.length}`);
  console.log(`   Users: ${users.length} (+1 admin)`);
  console.log(`   Events: ${events.length}`);
  console.log(`   Registrations: ${count}`);
  console.log("\n🔑 Admin login:  admin@eventhub.dev / Admin@123");
  console.log("🔑 User login:   user1@eventhub.dev / User@123\n");

  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
