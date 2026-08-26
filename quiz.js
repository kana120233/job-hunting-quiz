const questionPool = Array.isArray(window.QUIZ_QUESTIONS)
  ? window.QUIZ_QUESTIONS
  : [];
const configuredQuestionCount = Number(window.QUIZ_CONFIG?.questionCount) || 10;

let selectedQuestions = [];
let answers = [];
let currentIndex = 0;

const quizScreen = document.querySelector("#quiz-screen");
const resultScreen = document.querySelector("#result-screen");
const questionText = document.querySelector("#question-text");
const progressText = document.querySelector("#progress-text");
const progressFill = document.querySelector("#progress-fill");
const optionsContainer = document.querySelector("#options");
const errorMessage = document.querySelector("#error-message");
const previousButton = document.querySelector("#previous-button");
const nextButton = document.querySelector("#next-button");
const resultButton = document.querySelector("#result-button");
const retryButton = document.querySelector("#retry-button");

function shuffle(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

function startQuiz() {
  if (questionPool.length === 0) {
    questionText.textContent = "問題データがありません。";
    optionsContainer.replaceChildren();
    previousButton.classList.add("hidden");
    nextButton.classList.add("hidden");
    resultButton.classList.add("hidden");
    return;
  }

  const questionCount = Math.min(configuredQuestionCount, questionPool.length);
  selectedQuestions = shuffle(questionPool).slice(0, questionCount);
  answers = Array(questionCount).fill(null);
  currentIndex = 0;
  quizScreen.classList.remove("hidden");
  resultScreen.classList.add("hidden");
  renderQuestion();
}

function renderQuestion() {
  const currentQuestion = selectedQuestions[currentIndex];
  const selectedAnswer = answers[currentIndex];
  const totalQuestions = selectedQuestions.length;
  const isLastQuestion = currentIndex === totalQuestions - 1;

  progressText.textContent = `${currentIndex + 1} / ${totalQuestions}問`;
  progressFill.style.width = `${((currentIndex + 1) / totalQuestions) * 100}%`;
  questionText.textContent = currentQuestion.question;
  optionsContainer.replaceChildren();
  errorMessage.textContent = "";

  currentQuestion.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-button";
    button.setAttribute("role", "radio");
    button.setAttribute("aria-checked", String(selectedAnswer === index));
    button.textContent = `${String.fromCharCode(65 + index)}：${option}`;

    if (selectedAnswer === index) {
      button.classList.add("selected");
    }

    button.addEventListener("click", () => {
      answers[currentIndex] = index;
      renderQuestion();
    });

    optionsContainer.append(button);
  });

  previousButton.disabled = currentIndex === 0;
  nextButton.classList.toggle("hidden", isLastQuestion);
  resultButton.classList.toggle("hidden", !isLastQuestion);
}

function requireAnswer() {
  if (answers[currentIndex] !== null) {
    return true;
  }

  errorMessage.textContent = "回答を1つ選んでください。";
  return false;
}

function goToNextQuestion() {
  if (!requireAnswer()) {
    return;
  }

  currentIndex += 1;
  renderQuestion();
}

function goToPreviousQuestion() {
  if (currentIndex === 0) {
    return;
  }

  currentIndex -= 1;
  renderQuestion();
}

function getDeviationValue(score, total) {
  const percentage = (score / total) * 100;

  if (percentage <= 20) return 35;
  if (percentage <= 40) return 43;
  if (percentage <= 50) return 50;
  if (percentage <= 70) return 58;
  if (percentage <= 80) return 65;
  if (percentage < 100) return 70;
  return 75;
}

function getResultMessage(deviationValue) {
  if (deviationValue >= 70) {
    return "就活の基礎知識がかなり身についています。この調子で選考対策を進めましょう。";
  }

  if (deviationValue >= 50) {
    return "就活の基礎知識が身についてきています。解説を振り返ってさらに力を伸ばしましょう。";
  }

  return "これから伸びしろがあります。解説を確認して、もう一度挑戦してみましょう。";
}

function showResult() {
  if (!requireAnswer()) {
    return;
  }

  const score = selectedQuestions.reduce((total, question, index) => (
    total + (answers[index] === question.correctIndex ? 1 : 0)
  ), 0);
  const total = selectedQuestions.length;
  const deviationValue = getDeviationValue(score, total);
  const reviewText = selectedQuestions.map((question, index) => {
    const isCorrect = answers[index] === question.correctIndex;
    const result = isCorrect ? "正解" : "不正解";
    const correctOption = String.fromCharCode(65 + question.correctIndex);
    return `${index + 1}. ${result}（正解：${correctOption}）\n${question.explanation}`;
  }).join("\n\n");

  document.querySelector("#deviation-value").textContent = deviationValue;
  document.querySelector("#score-text").textContent = `${total}問中${score}問正解！`;
  document.querySelector("#result-message").textContent = getResultMessage(deviationValue);
  document.querySelector("#answer-review").textContent = reviewText;

  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");
}

previousButton.addEventListener("click", goToPreviousQuestion);
nextButton.addEventListener("click", goToNextQuestion);
resultButton.addEventListener("click", showResult);
retryButton.addEventListener("click", startQuiz);

startQuiz();
