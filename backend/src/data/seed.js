import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDatabase } from "../config/database.js";
import { User } from "../models/user-model.js";
import { Event } from "../models/event-model.js";
import { seedEvents } from "./seed-events.js";

async function runSeed() {
  try {
    await connectDatabase();
    
    
    await Event.deleteMany({});
    await User.deleteMany({});
    console.log("Eski veriler temizlendi.");

    
    const hashedPassword = await bcrypt.hash("seedpassword123", 10);
    const seedUser = await User.create({
      name: "Seed User",
      email: "seed@ornek.com",
      passwordHash: hashedPassword,
    });
    console.log("Seed kullanıcısı oluşturuldu:", seedUser._id);

   
    const eventsWithOwner = seedEvents.map(event => ({
      ...event,
      owner: seedUser._id,
    }));

    
    const created = await Event.insertMany(eventsWithOwner);
    console.log(`${created.length} etkinlik seed kullanıcıya bağlanarak eklendi`);
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Seed hatası:", err);
    process.exit(1);
  }
}

runSeed();