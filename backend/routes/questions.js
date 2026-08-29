const express = require('express');
const router = express.Router();
const Question = require('../models/Question');

// ─────────────────────────────────────────
// ADD QUESTION — POST /api/questions/add
// Admin adds a new question to the bank
// ─────────────────────────────────────────
router.post('/add', async (req, res) => {
    try {
        const { question, options, correctAnswer, category, difficulty, points } = req.body;

        const newQuestion = new Question({
            question,
            options,
            correctAnswer,
            category: category || 'General',
            difficulty: difficulty || 'medium',
            points: points || 10
        });

        await newQuestion.save();
        res.status(201).json({
            message: 'Question added successfully',
            question: newQuestion
        });

    } catch (error) {
        console.error('Add question error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// ─────────────────────────────────────────
// ADD MANY QUESTIONS — POST /api/questions/seed
// Add multiple questions at once
// ─────────────────────────────────────────
router.post('/seed', async (req, res) => {
    try {
        const questions = [
            {
                question: "What does HTML stand for?",
                options: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"],
                correctAnswer: 0,
                category: "General",
                difficulty: "easy",
                points: 10
            },
            {
                question: "Which language runs in a web browser?",
                options: ["Java", "C++", "JavaScript", "Python"],
                correctAnswer: 2,
                category: "General",
                difficulty: "easy",
                points: 10
            },
            {
                question: "What does CSS stand for?",
                options: ["Computer Style Sheets", "Cascading Style Sheets", "Creative Style System", "Colorful Style Sheets"],
                correctAnswer: 1,
                category: "General",
                difficulty: "easy",
                points: 10
            },
            {
                question: "Which symbol is used for comments in JavaScript?",
                options: ["//", "##", "**", "$$"],
                correctAnswer: 0,
                category: "General",
                difficulty: "easy",
                points: 10
            },
            {
                question: "What is the correct way to declare a variable in JavaScript?",
                options: ["variable x = 5", "let x = 5", "x := 5", "declare x = 5"],
                correctAnswer: 1,
                category: "General",
                difficulty: "easy",
                points: 10
            },
            {
                question: "Which data structure uses LIFO?",
                options: ["Queue", "Array", "Stack", "Linked List"],
                correctAnswer: 2,
                category: "General",
                difficulty: "medium",
                points: 20
            },
            {
                question: "What is the time complexity of binary search?",
                options: ["O(n)", "O(n²)", "O(log n)", "O(1)"],
                correctAnswer: 2,
                category: "General",
                difficulty: "medium",
                points: 20
            },
            {
                question: "Which HTTP method is used to create data?",
                options: ["GET", "DELETE", "PUT", "POST"],
                correctAnswer: 3,
                category: "General",
                difficulty: "medium",
                points: 20
            },
            {
                question: "What does API stand for?",
                options: ["Application Programming Interface", "Applied Program Integration", "Automated Process Input", "Application Process Integration"],
                correctAnswer: 0,
                category: "General",
                difficulty: "easy",
                points: 10
            },
            {
                question: "Which of these is NOT a JavaScript framework?",
                options: ["React", "Vue", "Django", "Angular"],
                correctAnswer: 2,
                category: "General",
                difficulty: "medium",
                points: 20
            }
        ];

        await Question.insertMany(questions);
        res.json({
            message: `${questions.length} questions added successfully`
        });

    } catch (error) {
        console.error('Seed error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET ALL QUESTIONS
router.get('/all', async (req, res) => {
    try {
        const questions = await Question.find();
        res.json({ questions, total: questions.length });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
// SEED PROGRAMMING + DSA QUESTIONS
router.post('/seed2', async (req, res) => {
    try {
        const questions = [
            // ── OOP ──
            {
                question: "Which OOP concept allows a class to inherit properties from another class?",
                options: ["Encapsulation", "Polymorphism", "Inheritance", "Abstraction"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "easy",
                points: 10
            },
            {
                question: "What does encapsulation mean in OOP?",
                options: [
                    "Hiding data and methods inside a class",
                    "Creating multiple objects",
                    "Overriding parent methods",
                    "Using interfaces"
                ],
                correctAnswer: 0,
                category: "Programming",
                difficulty: "easy",
                points: 10
            },
            {
                question: "What is polymorphism in OOP?",
                options: [
                    "One class inheriting from multiple classes",
                    "Same method behaving differently based on object",
                    "Hiding implementation details",
                    "Creating abstract classes"
                ],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "Which keyword is used to prevent a class from being inherited in Java?",
                options: ["static", "abstract", "final", "private"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "What is an abstract class?",
                options: [
                    "A class with no methods",
                    "A class that cannot be instantiated and may have abstract methods",
                    "A class that inherits from multiple classes",
                    "A class with only static methods"
                ],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "What is the difference between an interface and an abstract class?",
                options: [
                    "No difference",
                    "Interface can have constructors, abstract class cannot",
                    "Abstract class can have method implementations, interface cannot (before Java 8)",
                    "Interface supports multiple inheritance, abstract class does not support any"
                ],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "hard",
                points: 30
            },
            {
                question: "What does the 'super' keyword do in Java?",
                options: [
                    "Creates a new object",
                    "Refers to the current class",
                    "Calls the parent class constructor or method",
                    "Declares a static method"
                ],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "easy",
                points: 10
            },
            {
                question: "Which OOP pillar focuses on hiding internal implementation?",
                options: ["Inheritance", "Polymorphism", "Abstraction", "Encapsulation"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "easy",
                points: 10
            },

            // ── DSA ──
            {
                question: "What is the time complexity of accessing an element in an array by index?",
                options: ["O(n)", "O(log n)", "O(1)", "O(n²)"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "easy",
                points: 10
            },
            {
                question: "Which data structure uses FIFO (First In First Out)?",
                options: ["Stack", "Queue", "Tree", "Graph"],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "easy",
                points: 10
            },
            {
                question: "What is the worst case time complexity of bubble sort?",
                options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "What is the time complexity of binary search?",
                options: ["O(n)", "O(n²)", "O(log n)", "O(1)"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "Which sorting algorithm has the best average case time complexity?",
                options: ["Bubble Sort", "Selection Sort", "Merge Sort", "Insertion Sort"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "What is a linked list?",
                options: [
                    "An array with fixed size",
                    "A collection of nodes where each node points to the next",
                    "A tree with two children per node",
                    "A hash table"
                ],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "easy",
                points: 10
            },
            {
                question: "What is the time complexity of inserting at the beginning of a linked list?",
                options: ["O(n)", "O(n²)", "O(log n)", "O(1)"],
                correctAnswer: 3,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "Which data structure is used for implementing recursion internally?",
                options: ["Queue", "Stack", "Array", "Linked List"],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "What is a binary search tree (BST)?",
                options: [
                    "A tree where each node has exactly 2 children",
                    "A tree where left child is smaller and right child is larger than parent",
                    "A tree with only leaf nodes",
                    "A balanced tree"
                ],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "What is dynamic programming?",
                options: [
                    "Programming with dynamic typing",
                    "A technique that solves problems by breaking them into subproblems and storing results",
                    "A sorting algorithm",
                    "A way to dynamically allocate memory"
                ],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "hard",
                points: 30
            },
            {
                question: "What is the space complexity of merge sort?",
                options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "hard",
                points: 30
            },
            {
                question: "Which traversal visits root first, then left, then right?",
                options: ["Inorder", "Postorder", "Preorder", "Level order"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },

            // ── Algorithms ──
            {
                question: "What algorithm is used to find the shortest path in a graph?",
                options: ["DFS", "Binary Search", "Dijkstra's Algorithm", "Bubble Sort"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "hard",
                points: 30
            },
            {
                question: "What is a greedy algorithm?",
                options: [
                    "An algorithm that uses more memory",
                    "An algorithm that makes the locally optimal choice at each step",
                    "An algorithm that tries all possibilities",
                    "An algorithm that divides problem in half each time"
                ],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "What does BFS stand for?",
                options: [
                    "Binary First Search",
                    "Breadth First Search",
                    "Best First Search",
                    "Backwards First Search"
                ],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "easy",
                points: 10
            },
            {
                question: "What data structure does BFS use?",
                options: ["Stack", "Array", "Queue", "Linked List"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "What data structure does DFS use?",
                options: ["Queue", "Stack", "Array", "Heap"],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },

            // ── Languages ──
            {
                question: "Which of these is NOT a primitive data type in Java?",
                options: ["int", "boolean", "String", "char"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "easy",
                points: 10
            },
            {
                question: "What is the difference between C++ and Java regarding memory management?",
                options: [
                    "No difference",
                    "C++ uses garbage collection, Java does not",
                    "Java uses garbage collection, C++ requires manual memory management",
                    "Both use garbage collection"
                ],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "medium",
                points: 20
            },
            {
                question: "What does 'public static void main' mean in Java?",
                options: [
                    "A private method that returns void",
                    "The main entry point of a Java program accessible without creating an object",
                    "A method that creates static objects",
                    "A constructor method"
                ],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "easy",
                points: 10
            },
            {
                question: "Which operator is used for pointer dereferencing in C++?",
                options: ["&", "->", "*", "::"],
                correctAnswer: 2,
                category: "Programming",
                difficulty: "hard",
                points: 30
            },
            {
                question: "What is a constructor in OOP?",
                options: [
                    "A method that destroys objects",
                    "A special method called automatically when an object is created",
                    "A static method",
                    "A method that returns a value"
                ],
                correctAnswer: 1,
                category: "Programming",
                difficulty: "easy",
                points: 10
            }
        ];

        await Question.insertMany(questions);
        res.json({ message: `${questions.length} Programming & DSA questions added!` });

    } catch (error) {
        console.error('Seed2 error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;