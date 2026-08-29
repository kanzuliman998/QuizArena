const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true
    },
    options: {
        type: [String],   // array of 4 answer options
        required: true,
        validate: {
            validator: (arr) => arr.length === 4,  // must have exactly 4 options
            message: 'Question must have exactly 4 options'
        }
    },
    correctAnswer: {
        type: Number,     // index of correct option (0, 1, 2, or 3)
        required: true
    },
    category: {
        type: String,
        default: 'General'
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],  // only these values allowed
        default: 'medium'
    },
    points: {
        type: Number,
        default: 10       // base points for answering correctly
    }
}, {
    timestamps: true
});

const Question = mongoose.model('Question', questionSchema);
module.exports = Question;