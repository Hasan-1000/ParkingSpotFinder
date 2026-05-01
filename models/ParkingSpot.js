const mongoose = require("mongoose");

const ParkingSpotSchema = new mongoose.Schema({
  location: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  status: {
    type: String,
    enum: ["available", "taken"],
    default: "available"
  },
  latitude: {
    type: Number,
    required: true
  },
  longitude: {
    type: Number,
    required: true
  },
  timePosted: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("ParkingSpot", ParkingSpotSchema);