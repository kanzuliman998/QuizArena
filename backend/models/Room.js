const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    roomCode: {
        type: String,
        required: true,
        unique: true
    },
    host: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    players: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        username: String,
        score: { type: Number, default: 0 },
        xpEarned: { type: Number, default: 0 },
        answers: [Boolean]
    }],
    questions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question'
    }],
    status: {
        type: String,
        enum: ['waiting', 'playing', 'finished'],
        default: 'waiting'
    },
    currentQuestion: {
        type: Number,
        default: 0
    },
    maxPlayers: {
        type: Number,
        default: 10
    },
    category: {
        type: String,
        default: 'General'
    }
}, {
    timestamps: true
});

const Room = mongoose.model('Room', roomSchema);
module.exports = Room;