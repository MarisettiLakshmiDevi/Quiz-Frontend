import React from "react";
import { motion } from "framer-motion";
import "../styles/QuizX.css";

export default function QuestionCard({
  question,
  selectedIndex,
  setSelectedIndex,
}) {
  if (!question) return null;

  const questionText =
    question.questionText ||
    question.text ||
    question.question?.text ||
    "Untitled Question";

  const options = Array.isArray(question.options)
    ? question.options.map((opt) => (typeof opt === "object" ? opt.text : opt))
    : [];

  return (
    <motion.div
      className="qx-card-modern"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {/* Question */}
      <motion.h4
        className="qx-question-text"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {questionText}
      </motion.h4>

      {/* Options */}
      <div className="qx-options-wrapper">
        {options.length ? (
          options.map((opt, idx) => {
            const active = idx === selectedIndex;

            return (
              <motion.div
                key={idx}
                className={`qx-option-modern ${active ? "active" : ""}`}
                onClick={() => setSelectedIndex(idx)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                <input
                  type="radio"
                  checked={active}
                  onChange={() => setSelectedIndex(idx)}
                  name={`q-${question._id}`}
                />

                <span className="qx-option-index">
                  {String.fromCharCode(65 + idx)}
                </span>

                <span className="qx-option-text">{opt}</span>

                {active && <span className="qx-option-glow"></span>}
              </motion.div>
            );
          })
        ) : (
          <p className="qx-empty-options">No options available</p>
        )}
      </div>
    </motion.div>
  );
}
