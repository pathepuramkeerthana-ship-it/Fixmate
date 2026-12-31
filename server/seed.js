import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Service from "./models/Service.js";
import User from "./models/User.js";

dotenv.config();

const starterServices = [
  {
    icon: "⚡",
    title: "Electrical Services",
    description: "Fans, lights, switches, sockets, and safe home wiring fixes.",
    price: 299,
  },
  {
    icon: "🚰",
    title: "Plumbing",
    description: "Leaking taps, blocked pipes, bathroom fittings, and water repairs.",
    price: 249,
  },
  {
    icon: "❄️",
    title: "AC Repair",
    description: "AC servicing, gas refilling, cooling checks, and filter cleaning.",
    price: 499,
  },
  {
    icon: "🧹",
    title: "Home Cleaning",
    description: "Deep room, kitchen, bathroom, and full house cleaning services.",
    price: 599,
  },
  {
    icon: "🧺",
    title: "Appliance Repair",
    description: "Washing machine, refrigerator, microwave, and geyser repairs.",
    price: 349,
  },
  {
    icon: "🪚",
    title: "Carpentry",
    description: "Door repairs, locks, hinges, shelves, and wooden furniture fixes.",
    price: 399,
  },
];

// Demo providers so customers have technicians to pick immediately
const starterProviders = [
  {
    name: "Ravi Kumar",
    email: "ravi@fixmate.demo",
    skills: "Plumbing, Pipe Repair, Bathroom Fittings",
    experience: 5,
    pricePerVisit: 249,
  },
  {
    name: "Anita Sharma",
    email: "anita@fixmate.demo",
    skills: "Electrical Services, Wiring, Fans & Lights",
    experience: 4,
    pricePerVisit: 299,
  },
  {
    name: "Vikram Rao",
    email: "vikram@fixmate.demo",
    skills: "AC Repair, Appliance Repair, Home Cleaning, Carpentry",
    experience: 6,
    pricePerVisit: 399,
  },
];

async function seedData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding...");

    for (const item of starterServices) {
      await Service.updateOne(
        { title: item.title },
        { $setOnInsert: item },
        { upsert: true }
      );
    }

    const demoPassword = await bcrypt.hash("provider123", 10);
    for (const provider of starterProviders) {
      await User.updateOne(
        { email: provider.email },
        {
          $setOnInsert: {
            ...provider,
            password: demoPassword,
            role: "provider",
            isAvailable: true,
          },
        },
        { upsert: true }
      );
    }

    const totalServices = await Service.countDocuments();
    const totalProviders = await User.countDocuments({ role: "provider" });

    // Demo admin account (public /register blocks admin creation for security)
    const adminPassword = await bcrypt.hash("admin123", 10);
    await User.updateOne(
      { email: "admin@fixmate.demo" },
      {
        $setOnInsert: {
          name: "FixMate Admin",
          email: "admin@fixmate.demo",
          password: adminPassword,
          role: "admin",
        },
      },
      { upsert: true }
    );
    const totalAdmins = await User.countDocuments({ role: "admin" });

    console.log(
      `Seed complete! Services: ${totalServices}, Providers: ${totalProviders}, Admins: ${totalAdmins}`
    );
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedData();
