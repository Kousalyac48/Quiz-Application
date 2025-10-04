(() => {
  // DOM Elements
  const questionContainer = document.getElementById('question-container');
  const timerEl = document.getElementById('timer');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const submitBtn = document.getElementById('submit-btn');
  const exitBtn = document.getElementById('exit-btn');
  const resultSection = document.getElementById('result-section');
  const quizSection = document.getElementById('quiz-section');
  const resultSummary = document.getElementById('result-summary');
  const resultDetails = document.getElementById('result-details');
  const resultBackBtn = document.getElementById('result-back');
  const historyList = document.getElementById('history-list');
  const clearHistoryBtn = document.getElementById('clear-history-btn');

  // Quiz Data - 5 questions only
  const quiz = {
    time: 5 * 60, // 5 minutes in seconds
    questions: [
      {
        text: "What does HTML stand for?",
        options: [
          "HyperText Markup Language",
          "Hyperlinks and Text Markup Language",
          "Home Tool Markup Language",
          "Hyperlinking Text Marking Language",
        ],
        correct: 0,
      },
      {
        text: "Which language is primarily used for styling web pages?",
        options: ["HTML", "CSS", "JavaScript", "Python"],
        correct: 1,
      },
      {
        text: "What is the purpose of JavaScript in web development?",
        options: [
          "To structure content",
          "To style content",
          "To add interactivity",
          "To create databases",
        ],
        correct: 2,
      },
      {
        text: "What does CSS stand for?",
        options: [
          "Colorful Style Sheets",
          "Cascading Style Sheets",
          "Computer Style Sheets",
          "Creative Style Sheets",
        ],
        correct: 1,
      },
      {
        text: "10. What is DOM?",
        options: ["Application programming interface.", "Hierarchy of objects in ASP.NET", "Convention for representing and interacting with objects in html documents", "None of the mentioned"],
        correct: 3,
      },
    ],
  };

  let currentQuestionIndex = 0;
  let answers = new Array(quiz.questions.length).fill(null);
  let timeLeft = quiz.time;
  let timerInterval = null;
  let quizStartTime = null;

  // History helpers
  function getHistory() {
    const data = localStorage.getItem('quizAttemptHistory');
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  function saveHistory(history) {
    localStorage.setItem('quizAttemptHistory', JSON.stringify(history));
  }

  function addHistoryEntry(score, total, timeUsedSec) {
    const history = getHistory();
    const entry = {
      date: new Date().toLocaleString(),
      score,
      total,
      timeUsedSec,
    };
    history.unshift(entry);
    saveHistory(history);
    renderHistory();
  }

  function renderHistory() {
    const history = getHistory();
    if (!history.length) {
      historyList.innerHTML = "<li>No attempts yet.</li>";
      return;
    }
    historyList.innerHTML = history
      .map(
        (entry) =>
          `<li>
          <strong>${entry.date}</strong> - Score: ${entry.score}/${entry.total}, Time: ${formatTime(
            entry.timeUsedSec
          )}
        </li>`
      )
      .join("");
  }

  function clearHistory() {
    if (confirm("Are you sure you want to clear all attempt history?")) {
      localStorage.removeItem('quizAttemptHistory');
      renderHistory();
    }
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  // Render current question without Previous button functionality
  function renderQuestion() {
    const q = quiz.questions[currentQuestionIndex];
    const qNum = currentQuestionIndex + 1;
    questionContainer.innerHTML = `
      <h3>Question ${qNum} of ${quiz.questions.length}</h3>
      <p>${q.text}</p>
      <form id="options-form" autocomplete="off">
        ${q.options
          .map(
            (opt, idx) => `
          <label>
            <input type="radio" name="option" value="${idx}" ${
              answers[currentQuestionIndex] === idx ? "checked" : ""
            }>
            ${opt}
          </label>
        `
          )
          .join("")}
      </form>
    `;

    // Disable and hide previous button
    prevBtn.disabled = true;
    prevBtn.style.display = "none";

    nextBtn.disabled = currentQuestionIndex === quiz.questions.length - 1;
  }

  function updateTimer() {
    const minutes = Math.floor(timeLeft / 60)
      .toString()
      .padStart(2, "0");
    const seconds = (timeLeft % 60).toString().padStart(2, "0");
    timerEl.textContent = `${minutes}:${seconds}`;
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      alert("Time's up! Submitting quiz...");
      submitQuiz();
    }
  }

  function startTimer() {
    quizStartTime = Date.now();
    updateTimer();
    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimer();
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerInterval);
  }

  function saveAnswer() {
    const selectedOption = document.querySelector('input[name="option"]:checked');
    if (selectedOption) {
      answers[currentQuestionIndex] = parseInt(selectedOption.value);
    }
  }

  function submitQuiz() {
    saveAnswer();
    stopTimer();

    let score = 0;
    const detailsHTML = quiz.questions
      .map((q, idx) => {
        const userAnswer = answers[idx];
        const isCorrect = userAnswer === q.correct;
        if (isCorrect) score++;
        return `
        <div class="q-row">
          <strong>Q${idx + 1}:</strong> ${q.text}<br>
          Your answer: <span class="${isCorrect ? "correct" : "wrong"}">${
          userAnswer !== null ? q.options[userAnswer] : '<em class="muted">No answer</em>'
        }</span><br>
          Correct answer: <strong>${q.options[q.correct]}</strong>
        </div>
        `;
      })
      .join("");

    const timeUsed = Math.min(quiz.time, Math.floor((Date.now() - quizStartTime) / 1000));

    resultSummary.textContent = `You scored ${score} out of ${quiz.questions.length}`;
    resultDetails.innerHTML = detailsHTML;

    addHistoryEntry(score, quiz.questions.length, timeUsed);

    quizSection.classList.add("hidden");
    resultSection.classList.remove("hidden");
  }

  // Button handlers
  prevBtn.addEventListener("click", () => {
    // No previous button functionality, disabled & hidden
  });

  nextBtn.addEventListener("click", () => {
    saveAnswer();
    if (currentQuestionIndex < quiz.questions.length - 1) {
      currentQuestionIndex++;
      renderQuestion();
    }
  });

  submitBtn.addEventListener("click", () => {
    if (
      confirm("Are you sure you want to submit the quiz? You won't be able to change answers.")
    ) {
      submitQuiz();
    }
  });

  exitBtn.addEventListener("click", () => {
    if (confirm("Exit the quiz? Your progress will be lost.")) {
      location.reload();
    }
  });

  resultBackBtn.addEventListener("click", () => {
    answers.fill(null);
    currentQuestionIndex = 0;
    timeLeft = quiz.time;
    quizSection.classList.remove("hidden");
    resultSection.classList.add("hidden");
    startTimer();
    renderQuestion();
  });

  clearHistoryBtn.addEventListener("click", clearHistory);

  // Start quiz
  renderQuestion();
  startTimer();
  renderHistory();
})();
