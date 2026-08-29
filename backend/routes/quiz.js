const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Room = require('../models/Room');
const Question = require('../models/Question');

// ─────────────────────────────────────────
// MIDDLEWARE — verify JWT token
// This runs before any protected route
// ─────────────────────────────────────────
const auth = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;  // attach userId to request
        next();  // move to the actual route handler
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
};

// ─────────────────────────────────────────
// HELPER — generate random room code
// e.g. "ABC123"
// ─────────────────────────────────────────
const generateRoomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
};

// ─────────────────────────────────────────
// CREATE ROOM — POST /api/quiz/create
// Host creates a new game room
// ─────────────────────────────────────────
router.post('/create', auth, async (req, res) => {
    try {
        const { category, maxPlayers } = req.body;

        // generate unique room code
        let roomCode;
        let isUnique = false;

        while (!isUnique) {
            roomCode = generateRoomCode();
            const existing = await Room.findOne({ roomCode });
            if (!existing) isUnique = true;  // keep generating until unique
        }

        // get 10 random questions for this room
        const questions = await Question.aggregate([
            { $match: { category: category || 'General' } },
            { $sample: { size: 10 } }  // random 10
        ]);

        // if no questions found, use any questions
        const finalQuestions = questions.length > 0
            ? questions
            : await Question.aggregate([{ $sample: { size: 10 } }]);

        // create the room
        const room = new Room({
            roomCode,
            host: req.userId,
            players: [{
                user: req.userId,
                username: req.body.username || 'Host',
                score: 0
            }],
            questions: finalQuestions.map(q => q._id),
            category: category || 'General',
            maxPlayers: maxPlayers || 10
        });

        await room.save();

        res.status(201).json({
            message: 'Room created successfully',
            roomCode,
            roomId: room._id
        });

    } catch (error) {
        console.error('Create room error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// ─────────────────────────────────────────
// JOIN ROOM — POST /api/quiz/join
// Player joins existing room with code
// ─────────────────────────────────────────
router.post('/join', auth, async (req, res) => {
    try {
        const { roomCode, username } = req.body;

        // find room
        const room = await Room.findOne({ roomCode });
        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        // check if game already started
        if (room.status !== 'waiting') {
            return res.status(400).json({ message: 'Game already started' });
        }

        // check if room is full
        if (room.players.length >= room.maxPlayers) {
            return res.status(400).json({ message: 'Room is full' });
        }

        // check if player already in room
        const alreadyIn = room.players.find(
            p => p.user.toString() === req.userId
        );
        if (alreadyIn) {
            return res.status(400).json({ message: 'Already in room' });
        }

        // add player to room
        room.players.push({
            user: req.userId,
            username: username || 'Player',
            score: 0
        });

        await room.save();

        res.json({
            message: 'Joined room successfully',
            roomCode,
            roomId: room._id,
            players: room.players
        });

    } catch (error) {
        console.error('Join room error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// ─────────────────────────────────────────
// GET ROOM — GET /api/quiz/room/:roomCode
// Get room details and players
// ─────────────────────────────────────────
router.get('/room/:roomCode', auth, async (req, res) => {
    try {
        const room = await Room.findOne({ roomCode: req.params.roomCode })
            .populate('questions');  // populate fills in question details

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        res.json({ room });

    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ─────────────────────────────────────────
// GET LEADERBOARD — GET /api/quiz/leaderboard/:roomCode
// Get final scores after game ends
// ─────────────────────────────────────────
router.get('/leaderboard/:roomCode', async (req, res) => {
    try {
        const room = await Room.findOne({ roomCode: req.params.roomCode });

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        // sort players by score descending
        const leaderboard = room.players
            .sort((a, b) => b.score - a.score)
            .map((player, index) => ({
                rank: index + 1,
                username: player.username,
                score: player.score,
                xpEarned: player.xpEarned
            }));

        res.json({ leaderboard });

    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;