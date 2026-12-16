
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

let io;

const initializeSocket = (server) => {

    const allowedOrigins = [
        process.env.CLIENT_URL || "http://localhost:5500"
    ];

    io = new Server(server, {
        cors: {
            origin: (origin, callback) => {

                if (!origin || allowedOrigins.includes(origin)) {
                    return callback(null, true);
                }

                return callback(new Error("Not allowed by Socket.IO CORS policy"));
            },
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    // Authenticate socket connections
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            socket.user = {
                id: decoded.id,
                role: decoded.role
            };

            next();

        } catch (error) {
            next(new Error("Invalid authentication token"));
        }
    });

    io.on("connection", (socket) => {

        console.log(`User connected: ${socket.user.id}`);

        // Join personal notification room
        socket.join(String(socket.user.id));

        socket.on("disconnect", () => {
            console.log(`User disconnected: ${socket.user.id}`);
        });
    });

    return io;
};

const getIO = () => {
    if (!io) {
        throw new Error("Socket.IO has not been initialized");
    }

    return io;
};

module.exports = {
    initializeSocket,
    getIO
};
