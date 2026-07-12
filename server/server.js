console.log("THIS IS MY SERVER FILE");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Connected");
})
.catch((err) => {
    console.log(err);
});0

app.get("/", (req, res) => {
    res.send("Digital Learning Platform Running");
});

app.post("/test", (req, res) => {
  res.json({ message: "Test route works" });
});

app.listen(process.env.PORT, () => {
    console.log(`Server Started on Port ${process.env.PORT}`);
});