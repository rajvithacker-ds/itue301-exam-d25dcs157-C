require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

require("./listeners/reminderListener"); // register event listeners at startup

const requestLogger = require("./middleware/requestLogger");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.use(cors({ exposedHeaders: ["X-Cache"] })); // let the browser read X-Cache
app.use(express.json());
app.use(requestLogger); // global logger

app.get("/", (req, res) => res.json({ success: true, message: "MediSlot API running" }));

app.use("/api/v1/auth", require("./routes/auth"));
app.use("/api/v1/doctors", require("./routes/doctors"));
app.use("/api/v1/appointments", require("./routes/appointments"));
app.use("/api/v1/admin", require("./routes/admin"));

app.use(notFound); // unknown routes
app.use(errorHandler); // always last

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log("Server running on port " + PORT));
  })
  .catch((err) => console.log("MongoDB error:", err.message));
