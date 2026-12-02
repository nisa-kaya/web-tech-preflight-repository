import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";


function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}


const KORUNAN_ALANLAR = ["_id", "owner", "createdAt", "updatedAt", "__v"];

export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    
    if (category) filter.category = category;
    
    if (search) {
      const guvenli = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" }; 
    }
    
    const events = await Event.find(filter).sort({ date: 1 }).populate("owner", "name email");
    res.json(events);
  } catch (err) {
    next(err);
  }
}
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({ date: { $gte: todayStart() } }) 
      .sort({ date: 1, time: 1 })
      .populate("owner", "name email");
    res.json(events);
  } catch (err) {
    next(err);
  }
}

export async function getEventById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return notFound(res); 
    }

    const event = await Event.findById(req.params.id).populate("owner", "name email");
    if (!event) {
      return notFound(res); 
    }
    res.json(event);
  } catch (err) {
    next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    
    const eventData = {
      ...(req.body ?? {}),
      owner: req.user.id,
    };

    const event = await Event.create(eventData);
    res.status(201).json(event);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    
    const body = req.body ?? {};
    if (Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }
    
    const korunan = Object.keys(body).filter((k) => KORUNAN_ALANLAR.includes(k));
    if (korunan.length > 0) {
      return res.status(400)
        .json({ error: { message: `${korunan.join(", ")} cannot be changed` } });
    }

    
    const eventToUpdate = await Event.findById(req.params.id);
    if (!eventToUpdate) return notFound(res);

    if (eventToUpdate.owner.toString() !== req.user.id) {
      return res.status(403).json({ error: { message: "Forbidden: You are not the owner of this event" } });
    }

    const event = await Event.findByIdAndUpdate(req.params.id, body, {
      returnDocument: "after", 
      runValidators: true,     
    });
    
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return notFound(res);

  
    const eventToDelete = await Event.findById(req.params.id);
    if (!eventToDelete) return notFound(res);

    if (eventToDelete.owner.toString() !== req.user.id) {
      return res.status(403).json({ error: { message: "Forbidden: You are not the owner of this event" } });
    }

    await Event.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
