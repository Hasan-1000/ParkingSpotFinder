const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const ParkingSpot = require("./models/ParkingSpot");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

mongoose.connect(process.env.DB)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.log("MongoDB connection error:", err));

app.get("/spots", async (req, res) => {
  try {
    const spots = await ParkingSpot.find().sort({ timePosted: -1 });
    res.json(spots);
  } catch (err) {
    res.status(500).json({ error: "Failed to get parking spots" });
  }
});

app.post("/spots", async (req, res) => {
  try {
    const newSpot = new ParkingSpot({
      location: req.body.location,
      description: req.body.description,
      latitude: req.body.latitude,
      longitude: req.body.longitude,
      status: "available"
    });

    const savedSpot = await newSpot.save();
    res.status(201).json(savedSpot);
  } catch (err) {
    res.status(400).json({ error: "Failed to create parking spot" });
  }
});


app.put("/spots/:id", async (req, res) => {
  try {
    const updatedSpot = await ParkingSpot.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updatedSpot);
  } catch (err) {
    res.status(400).json({ error: "Failed to update parking spot" });
  }
});

app.delete("/spots/:id", async (req, res) => {
  try {
    await ParkingSpot.findByIdAndDelete(req.params.id);
    res.json({ message: "Parking spot deleted" });
  } catch (err) {
    res.status(400).json({ error: "Failed to delete parking spot" });
  }
});

app.listen(process.env.PORT || 8080, () => {
  console.log(`Server running on port ${process.env.PORT || 8080}`);
});