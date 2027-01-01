
// FIXMATE LANKA - MAIN SERVER

// Load environment variables
require("dotenv").config();

// Import packages
const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { rateLimit } = require("express-rate-limit");
const mongoose = require("mongoose");

// Import routes
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const providerRoutes = require("./routes/providerRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const providerApplicationRoutes = require("./routes/providerApplicationRoutes");

// Import configurations
const connectDB = require("./config/db");
const { initializeSocket } = require("./config/socket");

// INITIALIZE APPLICATION

const app = express();
const server = http.createServer(app);

// ALLOWED FRONTEND ORIGINS

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5500",
    process.env.CLIENT_URL
].filter(Boolean);

// CORS CONFIGURATION

const corsOptions = {
    origin: (origin, callback) => {

        // Allow requests without an Origin header
        if (!origin) {
            return callback(null, true);
        }

        // Allow trusted frontend origins
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        console.error("Blocked CORS Origin:", origin);

        return callback(new Error("Not allowed by CORS"));
    },

    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ],

    credentials: true,
    optionsSuccessStatus: 204
};

// INITIALIZE SOCKET.IO
// Socket.IO has its own CORS configuration in config/socket.js.

initializeSocket(server);

// SECURITY MIDDLEWARE

app.use(helmet());

// Apply CORS before API routes and other request handlers
app.use(cors(corsOptions));

// Explicitly handle preflight requests
app.options(/.*/, cors(corsOptions));

// REQUEST MIDDLEWARE

app.use(express.json({
    limit: "10kb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "10kb"
}));

// HTTP REQUEST LOGGING

if (process.env.NODE_ENV === "development") {
    app.use(morgan("dev"));
}

// API RATE LIMITING

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", apiLimiter);

// // AUTHENTICATION RATE LIMITING

// const authLimiter = rateLimit({
//     windowMs: 15 * 60 * 1000,
//     limit: 10,
//     standardHeaders: "draft-8",
//     legacyHeaders: false,

//     message: {
//         success: false,
//         message: "Too many authentication attempts. Please try again after 15 minutes."
//     }
// });

// app.use("/api/auth", authLimiter);

// API ROUTES

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", categoryRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reviews", reviewRoutes);

// PROVIDER APPLICATION ROUTES

app.use(
    "/api/provider-applications",
    providerApplicationRoutes
);

// ROOT ROUTE

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to FixMate Lanka API!",
        version: "1.0.0",
        status: "Running"
    });
});

// HEALTH CHECK ROUTE

app.get("/api/health", (req, res) => {

    const databaseConnected =
        mongoose.connection.readyState === 1;

    res.status(databaseConnected ? 200 : 503).json({
        success: databaseConnected,

        message: databaseConnected
            ? "FixMate Lanka API is running successfully!"
            : "Database connection is unavailable.",

        server: "Running",

        database: databaseConnected
            ? "Connected"
            : "Disconnected",

        timestamp: new Date().toISOString()
    });
});

// 404 - ROUTE NOT FOUND

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found."
    });
});

// GLOBAL ERROR HANDLER

app.use((err, req, res, next) => {

    console.error("Server Error:", err.message);

    // Handle Multer upload errors
    if (err.name === "MulterError") {
        return res.status(400).json({
            success: false,
            message: err.code === "LIMIT_FILE_SIZE"
                ? "Uploaded file exceeds the 10MB limit."
                : "File upload failed. Please check your uploaded files."
        });
    }

    // Handle invalid file types
    if (err.message === "Only JPG, PNG, WEBP and PDF files are allowed.") {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success: false,

        message: statusCode === 403
            ? "Request blocked by server security policy."
            : statusCode === 400
                ? "Invalid request data."
                : "Internal Server Error."
    });
});

// START SERVER

const PORT = process.env.PORT || 5000;

const startServer = async () => {

    try {

        // Connect to MongoDB first
        await connectDB();

        // Start HTTP and Socket.IO server
        server.listen(PORT, () => {

            console.log("------------------------------------");
            console.log("FIXMATE LANKA BACKEND");
            console.log("------------------------------------");

            console.log(`Server running on port ${PORT}`);
            console.log("Environment:", process.env.NODE_ENV);
            console.log("MongoDB: Connected");
            console.log("Socket.IO: Ready");

            console.log("Allowed Frontend Origins:");

            allowedOrigins.forEach((origin) => {
                console.log(" -", origin);
            });

            console.log("------------------------------------");

        });

    } catch (error) {

        console.error(
            "Server Startup Failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
