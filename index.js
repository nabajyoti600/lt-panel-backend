const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3001;

const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  optionsSuccessStatus: 200 // some legacy browsers (IE11, various SmartTVs) choke on 204
}

app.use(cors(corsOptions));
app.use(express.json());

const dbURL = process.env.MONGODB_URL;

mongoose.connect(dbURL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const readingSchema = new mongoose.Schema({
  readingDate: Date,
  shift: String,
  voltageR: Number,
  voltageY: Number,
  voltageB: Number,
  voltageRY: Number,
  voltageYB: Number,
  voltageBR: Number,
  voltageRYB: Number,
  currentR: Number,
  currentY: Number,
  currentB: Number,
  currentRYB: Number,
  frequency: Number,
  powerFactor: Number,
  phaseSequence: String,
  eod: String,
  shiftStaff: String,
  remarks: String,
});

const Reading = mongoose.model('Reading', readingSchema);

app.post('/api/readings', async (req, res) => {
  try {
    const newReading = new Reading(req.body);
    await newReading.save();
    res.status(201).json({ message: 'Reading saved successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to save reading' });
  }
});

app.get('/api/readings', async (req, res) => {
  try {
    const readings = await Reading.find();
    res.json(readings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve readings' });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const readings = await Reading.find();
    const totalReadings = readings.length;
    const avgVoltage = readings.reduce((acc, r) => acc + (r.voltageR + r.voltageY + r.voltageB) / 3, 0) / totalReadings || 0;
    const avgCurrent = readings.reduce((acc, r) => acc + (r.currentR + r.currentY + r.currentB) / 3, 0) / totalReadings || 0;

    res.json({
      totalReadings,
      avgVoltage,
      avgCurrent,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve stats' });
  }
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
