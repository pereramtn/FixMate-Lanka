
const { io } = require("socket.io-client");

// Get JWT token from terminal argument
const token = process.argv[2];

if (!token) {
    console.log("Please provide a JWT token.");
    console.log("Example: node scripts/testSocket.js YOUR_TOKEN");
    process.exit(1);
}

// Connect to FixMate Lanka backend
const socket = io("http://localhost:5000", {
    auth: {
        token: token
    }
});

socket.on("connect", () => {
    console.log("--------------------------------");
    console.log("Socket.IO Connected Successfully!");
    console.log("Socket ID:", socket.id);
    console.log("--------------------------------");
});

socket.on("new_notification", (notification) => {
    console.log("NEW REAL-TIME NOTIFICATION!");
    console.log(notification);
});

socket.on("connect_error", (error) => {
    console.log("Socket Connection Failed:", error.message);
});

socket.on("disconnect", (reason) => {
    console.log("Socket Disconnected:", reason);
});
