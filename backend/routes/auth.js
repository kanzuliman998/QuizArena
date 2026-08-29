const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ─────────────────────────────────────────
// REGISTER — POST /api/auth/register
// Creates a new user account
// ─────────────────────────────────────────
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // 1. Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]  // check both email and username
        });

        if (existingUser) {
            return res.status(400).json({
                message: 'Username or email already taken'
            });
        }

        // 2. Hash the password — never store plain text passwords
        const salt = await bcrypt.genSalt(10);  // generate salt
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Create new user
        const user = new User({
            username,
            email,
            password: hashedPassword
        });

        await user.save();  // save to database

        // 4. Create JWT token — so user stays logged in
        const token = jwt.sign(
            { userId: user._id },           // payload — what's inside the token
            process.env.JWT_SECRET,          // secret key to sign with
            { expiresIn: '7d' }             // token expires in 7 days
        );

        // 5. Send back token and user info
        res.status(201).json({
            message: 'Account created successfully',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                xp: user.xp,
                level: user.level,
                badges: user.badges
            }
        });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// ─────────────────────────────────────────
// LOGIN — POST /api/auth/login
// ─────────────────────────────────────────
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // 2. Compare password with hashed password in DB
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // 3. Create token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // 4. Send back response
        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                xp: user.xp,
                level: user.level,
                badges: user.badges,
                totalGamesPlayed: user.totalGamesPlayed,
                totalWins: user.totalWins
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// ─────────────────────────────────────────
// GET PROFILE — GET /api/auth/profile
// Returns logged in user's data
// ─────────────────────────────────────────
router.get('/profile', async (req, res) => {
    try {
        // get token from header
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }

        // verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // find user
        const user = await User.findById(decoded.userId).select('-password');
        // .select('-password') means return everything EXCEPT password

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ user });

    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
});

module.exports = router;