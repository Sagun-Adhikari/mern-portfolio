
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./db/db");

const adminRoutes = require("./routes/adminRoutes");
const projectRoutes = require("./routes/projectRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", function (req, res) {
    res.send("Portfolio server is running");
});

// API routes
app.use("/api/admin", adminRoutes.router);
app.use("/api/projects", projectRoutes);
app.use("/api/analytics", analyticsRoutes);

// Start server
async function startServer() {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, function () {
        console.log("Server running on port " + PORT);
    });
}

startServer();
