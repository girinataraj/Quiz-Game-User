const pool = require("../config/db");

// ✅ Get quiz by token with questions + options
const getQuizByToken = async (req, res) => {
  const { token } = req.params;

  try {
    const quizResult = await pool.query(
      "SELECT * FROM quizzes WHERE quiz_token = $1 AND is_active = TRUE",
      [token]
    );

    if (quizResult.rows.length === 0) {
      return res.status(404).json({ error: "Quiz not found" });
    }

    const quiz = quizResult.rows[0];

    // Fetch questions + options
    const questionsResult = await pool.query(
      `SELECT q.question_id, q.question_text, q.points,
              json_agg(
                json_build_object('option_id', o.option_id, 'option_text', o.option_text)
              ) as options
       FROM questions q
       JOIN options o ON q.question_id = o.question_id
       WHERE q.quiz_id = $1
       GROUP BY q.question_id`,
      [quiz.quiz_id]
    );

    quiz.questions = questionsResult.rows;

    res.json(quiz);
  } catch (err) {
    console.error("❌ getQuizByToken error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// ✅ Submit answers + calculate score
const submitAnswers = async (req, res) => {
  const { quizId } = req.params;
  const { userId, answers } = req.body; // answers = [{questionId, optionId}]

  if (!userId || !answers) {
    return res.status(400).json({ error: "Missing userId or answers" });
  }

  try {
    // Save or update answers
    for (const ans of answers) {
      await pool.query(
        `INSERT INTO user_answers (user_id, quiz_id, question_id, option_id) 
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, quiz_id, question_id) 
         DO UPDATE SET option_id = EXCLUDED.option_id`,
        [userId, quizId, ans.questionId, ans.optionId]
      );
    }

    // Calculate score
    const scoreResult = await pool.query(
      `SELECT SUM(q.points) AS score
       FROM user_answers ua
       JOIN options o ON ua.option_id = o.option_id
       JOIN questions q ON ua.question_id = q.question_id
       WHERE ua.user_id = $1 AND ua.quiz_id = $2 AND o.is_correct = true`,
      [userId, quizId]
    );

    const score = scoreResult.rows[0].score || 0;

    // Save final result
    await pool.query(
      `INSERT INTO user_results (user_id, quiz_id, score) 
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, quiz_id) 
       DO UPDATE SET score = EXCLUDED.score`,
      [userId, quizId, score]
    );

    res.json({ message: "Answers submitted", score });
  } catch (err) {
    console.error("❌ submitAnswers error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// ✅ Export functions
module.exports = { getQuizByToken, submitAnswers };
