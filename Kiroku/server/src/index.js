const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const http = require('http');
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all for dev, restrict in prod
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 5000;

const authRoutes = require('./routes/auth');
const fandomRoutes = require('./routes/fandom');
const animeRoutes = require('./routes/anime');
const socialRoutes = require('./routes/social');
const chatRoutes = require('./routes/chat');

// Middleware
app.use(cors());
app.use(express.json());

// Inject Socket.io into Request
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/fandom', fandomRoutes);
app.use('/api/anime', animeRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/chat', chatRoutes);

app.get('/', (req, res) => {
    res.send('Kiroku API is running...');
});

// Socket.io Events
io.on('connection', (socket) => {
    // console.log('User connected:', socket.id);

    socket.on('join_conversation', (conversationId) => {
        socket.join(conversationId);
        // console.log(`User ${socket.id} joined ${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
        socket.leave(conversationId);
    });

    socket.on('disconnect', () => {
        // console.log('User disconnected');
    });
});

// Start Server
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
