import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Election from "../models/Election.js";
import Vote from "../models/Vote.js";

dotenv.config();

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const seedElections = [
  {
    title: "2025 Student Council Election",
    description:
      "Vote for the next student council leadership team. Help shape campus initiatives, events, and student services.",
    candidates: [
      {
        name: "Ariana Patel",
        image: "https://i.pravatar.cc/150?img=12",
        description: "Focused on student wellbeing, mental health, and academic support."
      },
      {
        name: "Marcus Lee",
        image: "https://i.pravatar.cc/150?img=32",
        description: "Advocates for campus sustainability and green initiatives."
      },
      {
        name: "Sophia Martinez",
        image: "https://i.pravatar.cc/150?img=45",
        description: "Committed to improving student engagement and event experiences."
      }
    ],
    startDate: daysFromNow(-7),
    endDate: daysFromNow(7),
    isActive: true
  },
  {
    title: "Community Board 2025",
    description:
      "Select representatives for the community board to oversee neighborhood development and public programs.",
    candidates: [
      {
        name: "Jin Park",
        image: "https://i.pravatar.cc/150?img=8",
        description: "Prioritizes infrastructure upgrades and safety initiatives."
      },
      {
        name: "Emily Johnson",
        image: "https://i.pravatar.cc/150?img=48",
        description: "Focused on community education and youth mentorship."
      },
      {
        name: "Carlos Mendes",
        image: "https://i.pravatar.cc/150?img=59",
        description: "Supports small business growth and local economic development."
      }
    ],
    startDate: daysFromNow(-2),
    endDate: daysFromNow(10),
    isActive: true
  },
  {
    title: "Product Feature Council",
    description:
      "Vote on the next wave of product features. Results will guide the Q3 roadmap.",
    candidates: [
      {
        name: "Unified Dashboard",
        image: "https://i.pravatar.cc/150?img=68",
        description: "Single dashboard for all analytics and integrations."
      },
      {
        name: "Automation Studio",
        image: "https://i.pravatar.cc/150?img=14",
        description: "No-code workflow automation and smart triggers."
      },
      {
        name: "Mobile Experience",
        image: "https://i.pravatar.cc/150?img=26",
        description: "Revamped mobile app with offline access and alerts."
      }
    ],
    startDate: daysFromNow(-30),
    endDate: daysFromNow(-10),
    isActive: false
  }
];

const seed = async () => {
  await connectDB();

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@votesphere.app";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin123!";
  const adminName = process.env.SEED_ADMIN_NAME || "VoteSphere Admin";

  const existingAdmin = await User.findOne({ email: adminEmail }).select("+password");

  if (existingAdmin) {
    existingAdmin.name = adminName;
    existingAdmin.role = "admin";
    if (adminPassword) {
      existingAdmin.password = adminPassword;
    }
    await existingAdmin.save();
  } else {
    await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: "admin"
    });
  }

  await Vote.deleteMany();
  await Election.deleteMany();
  await Election.insertMany(seedElections);

  console.log("✅ Seed completed: admin user + elections created.");
};

const destroy = async () => {
  await connectDB();
  await Vote.deleteMany();
  await Election.deleteMany();
  console.log("🧹 Data destroyed: votes and elections removed.");
};

const run = async () => {
  try {
    if (process.argv[2] === "--destroy") {
      await destroy();
    } else {
      await seed();
    }
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

run();
