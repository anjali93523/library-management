const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./src/config/db.config");

const appRoutes = require("./src/route/index"); // books/users/issues
const authRoutes = require("./src/route/auth.route");



dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api", appRoutes);

app.get("/", (req, res) => res.send("Library API running..."));

const PORT = process.env.PORT || 5005;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
