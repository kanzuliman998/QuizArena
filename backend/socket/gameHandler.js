const Room = require('../models/Room');
const User = require('../models/User');

// store active game timers
const gameTimers = {};

const gameHandler = (io, socket) => {

    // ─────────────────────────────────────────
    // JOIN ROOM — player joins a game room
    // ─────────────────────────────────────────
    socket.on('joinRoom', async ({ roomCode, username, userId }) => {
        try {
            const room = await Room.findOne({ roomCode }).populate('questions');

            if (!room) {
                socket.emit('error', { message: 'Room not found' });
                return;
            }

            // join the socket room
            socket.join(roomCode);
            socket.roomCode = roomCode;
            socket.username = username;
            socket.userId = userId;

            // tell everyone in room a new player joined
            io.to(roomCode).emit('playerJoined', {
                username,
                players: room.players
            });

            // send room data to the player who just joined
            socket.emit('roomData', {
                roomCode,
                players: room.players,
                status: room.status,
                category: room.category
            });

            console.log(`${username} joined room ${roomCode}`);

        } catch (error) {
            socket.emit('error', { message: 'Failed to join room' });
        }
    });

    // ─────────────────────────────────────────
    // START GAME — host starts the game
    // ─────────────────────────────────────────
    socket.on('startGame', async ({ roomCode, userId }) => {
        try {
            const room = await Room.findOne({ roomCode }).populate('questions');

            if (!room) {
                socket.emit('error', { message: 'Room not found' });
                return;
            }

            // only host can start
            if (room.host.toString() !== userId) {
                socket.emit('error', { message: 'Only host can start the game' });
                return;
            }

            // update room status
            room.status = 'playing';
            room.currentQuestion = 0;
            await room.save();

            // tell everyone game is starting
            io.to(roomCode).emit('gameStarted', {
                message: 'Game is starting!',
                totalQuestions: room.questions.length
            });

            // start sending questions after 3 seconds
            setTimeout(() => {
                sendQuestion(io, roomCode, room, 0);
            }, 3000);

        } catch (error) {
            socket.emit('error', { message: 'Failed to start game' });
        }
    });

    // ─────────────────────────────────────────
    // SUBMIT ANSWER — player submits an answer
    // ─────────────────────────────────────────
    socket.on('submitAnswer', async ({ roomCode, userId, answerIndex, timeTaken }) => {
        try {
            const room = await Room.findOne({ roomCode }).populate('questions');

            if (!room || room.status !== 'playing') return;

            const currentQ = room.questions[room.currentQuestion];
            const isCorrect = answerIndex === currentQ.correctAnswer;

            // calculate points — faster answer = more points
            // max 30 seconds, min multiplier 0.5
            const timeMultiplier = Math.max(0.5, 1 - (timeTaken / 30000));
            const pointsEarned = isCorrect
                ? Math.round(currentQ.points * timeMultiplier)
                : 0;

            // update player score in room
            const playerIndex = room.players.findIndex(
                p => p.user.toString() === userId
            );

            if (playerIndex !== -1) {
                room.players[playerIndex].score += pointsEarned;
                room.players[playerIndex].answers.push(isCorrect);
                await room.save();
            }

            // send result back to the player who answered
            socket.emit('answerResult', {
                isCorrect,
                pointsEarned,
                correctAnswer: currentQ.correctAnswer,
                currentScore: room.players[playerIndex]?.score || 0
            });

            // send updated scores to everyone
            io.to(roomCode).emit('scoresUpdated', {
                players: room.players.map(p => ({
                    username: p.username,
                    score: p.score
                })).sort((a, b) => b.score - a.score)
            });

        } catch (error) {
            socket.emit('error', { message: 'Failed to submit answer' });
        }
    });

    // ─────────────────────────────────────────
    // DISCONNECT — player leaves
    // ─────────────────────────────────────────
    socket.on('disconnect', async () => {
        if (socket.roomCode) {
            io.to(socket.roomCode).emit('playerLeft', {
                username: socket.username
            });
            console.log(`${socket.username} left room ${socket.roomCode}`);
        }
    });
};

// ─────────────────────────────────────────
// SEND QUESTION — sends question to all players
// called automatically every 35 seconds
// ─────────────────────────────────────────
const sendQuestion = async (io, roomCode, room, questionIndex) => {
    try {
        // check if game is over
        if (questionIndex >= room.questions.length) {
            await endGame(io, roomCode, room);
            return;
        }

        const question = room.questions[questionIndex];

        // send question to everyone — WITHOUT correctAnswer
        io.to(roomCode).emit('newQuestion', {
            questionNumber: questionIndex + 1,
            totalQuestions: room.questions.length,
            question: question.question,
            options: question.options,
            timeLimit: 30,           // 30 seconds to answer
            points: question.points
        });

        console.log(`Sending question ${questionIndex + 1} to room ${roomCode}`);

        // auto move to next question after 35 seconds
        gameTimers[roomCode] = setTimeout(async () => {
            // update current question index in DB
            await Room.findOneAndUpdate(
                { roomCode },
                { currentQuestion: questionIndex + 1 }
            );

            // get fresh room data
            const updatedRoom = await Room.findOne({ roomCode }).populate('questions');
            sendQuestion(io, roomCode, updatedRoom, questionIndex + 1);

        }, 35000);  // 35 seconds (30 to answer + 5 to show results)

    } catch (error) {
        console.error('Send question error:', error);
    }
};

// ─────────────────────────────────────────
// END GAME — calculate final scores and XP
// ─────────────────────────────────────────
const endGame = async (io, roomCode, room) => {
    try {
        // clear any pending timers
        if (gameTimers[roomCode]) {
            clearTimeout(gameTimers[roomCode]);
            delete gameTimers[roomCode];
        }

        // sort players by score
        const sortedPlayers = room.players
            .sort((a, b) => b.score - a.score);

        // award XP based on rank
        for (let i = 0; i < sortedPlayers.length; i++) {
            const player = sortedPlayers[i];
            let xpEarned = 0;

            if (i === 0) xpEarned = 100;       // 1st place
            else if (i === 1) xpEarned = 70;   // 2nd place
            else if (i === 2) xpEarned = 50;   // 3rd place
            else xpEarned = 30;                 // everyone else

            // bonus XP for perfect score
            const totalCorrect = player.answers.filter(Boolean).length;
            if (totalCorrect === room.questions.length) {
                xpEarned += 50;  // perfect score bonus
            }

            player.xpEarned = xpEarned;

            // update user in database
            try {
                const user = await User.findById(player.user);
                if (user) {
                    user.addXP(xpEarned);
                    user.totalGamesPlayed += 1;
                    if (i === 0) user.totalWins += 1;
                    await user.save();
                }
            } catch (e) {
                console.error('XP update error:', e);
            }
        }

        // update room status
        room.status = 'finished';
        await room.save();

        // send final results to everyone
        io.to(roomCode).emit('gameOver', {
            leaderboard: sortedPlayers.map((p, i) => ({
                rank: i + 1,
                username: p.username,
                score: p.score,
                xpEarned: p.xpEarned,
                correctAnswers: p.answers.filter(Boolean).length,
                totalQuestions: room.questions.length
            })),
            message: 'Game Over!'
        });

        console.log(`Game over in room ${roomCode}`);

    } catch (error) {
        console.error('End game error:', error);
    }
};

module.exports = gameHandler;