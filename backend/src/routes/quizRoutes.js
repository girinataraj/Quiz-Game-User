const express = require("express");
const router = express.Router();
const { getQuizByToken, submitAnswers } = require("../controllers/quizController");

// ✅ Get quiz with questions by token
router.get("/:token/questions", getQuizByToken);

// ✅ Submit answers for a quiz
router.post("/:quizId/submit", submitAnswers);

module.exports = router;
