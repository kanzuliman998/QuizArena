// ─────────────────────────────────────────
// IMPORTS — bring in all the tools we need
// ─────────────────────────────────────────
const express = require('express');      // web server framework
const http = require('http');            // built into Node — creates HTTP server
const { Server } = require('socket.io'); // real-time engine
const mongoose = require('mongoose');    // MongoDB connection
const cors = require('cors');            // allows frontend to talk to backend
require('dotenv').config();              // loads .env file variables

// ─────────────────────────────────────────
// SETUP — create app and server
// ─────────────────────────────────────────
const app = express();                   // create express app
const server = http.createServer(app);   // wrap express in HTTP server
                                         // (socket.io needs HTTP server, not just express)

// ─────────────────────────────────────────
// SOCKET.IO — attach to our HTTP server
// ─────────────────────────────────────────
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",  // allow our Next.js frontend
        methods: ["GET", "POST"]
    }
});

// ─────────────────────────────────────────
// MIDDLEWARE — runs on every request
// ─────────────────────────────────────────
app.use(cors({
    origin: "http://localhost:3000"       // only allow requests from frontend
}));
app.use(express.json());                  // lets us read JSON from request body

// ─────────────────────────────────────────
// ROUTES — different URLs for different jobs
// ─────────────────────────────────────────
const authRoutes = require('./routes/auth');
const quizRoutes = require('./routes/quiz');
const questionRoutes = require('./routes/questions');

app.use('/api/auth', authRoutes);         // /api/auth/register, /api/auth/login
app.use('/api/quiz', quizRoutes);         // /api/quiz/create, /api/quiz/join
app.use('/api/questions', questionRoutes);// /api/questions/all

// ─────────────────────────────────────────
// TEST ROUTE — just to confirm server works
// ─────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({ message: 'QuizArena backend is running!' });
});

// ─────────────────────────────────────────
// SOCKET.IO — real-time game events
// ─────────────────────────────────────────
const gameHandler = require('./socket/gameHandler');

io.on('connection', (socket) => {
    // this runs every time a user connects
    console.log(`User connected: ${socket.id}`);

    // pass socket and io to our game handler
    gameHandler(io, socket);

    // this runs when user disconnects
    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
    });
});

// ─────────────────────────────────────────
// DATABASE — connect to MongoDB
// ─────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,  // wait 10 seconds before giving up
    socketTimeoutMS: 45000,           // socket timeout
})
    .then(() => {
        console.log('MongoDB connected successfully');

        // only start server after DB is connected
        const PORT = process.env.PORT || 5000;
        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.log('MongoDB connection failed:', err);
    });