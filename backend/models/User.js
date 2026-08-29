const mongoose = require('mongoose');

// ─────────────────────────────────────────
// USER SCHEMA — defines structure of a user
// in the database
// ─────────────────────────────────────────
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,      // must be provided
        unique: true,        // no two users same username
        trim: true,          // removes extra spaces
        minlength: 3,        // minimum 3 characters
        maxlength: 20        // maximum 20 characters
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true      // always store email in lowercase
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },

    // ── Gamification fields ──
    xp: {
        type: Number,
        default: 0           // starts at 0
    },
    level: {
        type: Number,
        default: 1           // starts at level 1
    },
    badges: {
        type: [String],      // array of badge names
        default: []          // starts with no badges
    },
    totalGamesPlayed: {
        type: Number,
        default: 0
    },
    totalWins: {
        type: Number,
        default: 0
    },
    winStreak: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true         // auto adds createdAt and updatedAt
});

// ─────────────────────────────────────────
// VIRTUAL FIELD — not stored in DB
// calculated on the fly
// tells us how much XP needed for next level
// ─────────────────────────────────────────
userSchema.virtual('xpForNextLevel').get(function() {
    return this.level * 100;  // level 1 needs 100xp, level 2 needs 200xp etc
});

// ─────────────────────────────────────────
// METHOD — add XP and level up if enough
// called like: user.addXP(50)
// ─────────────────────────────────────────
userSchema.methods.addXP = function(amount) {
    this.xp += amount;

    // check if should level up
    while (this.xp >= this.level * 100) {
        this.xp -= this.level * 100;  // subtract XP needed
        this.level += 1;               // level up!
        console.log(`User leveled up to level ${this.level}`);
    }
};

// ─────────────────────────────────────────
// EXPORT — make this available to other files
// ─────────────────────────────────────────
const User = mongoose.model('User', userSchema);
module.exports = User;
