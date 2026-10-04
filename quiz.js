"use strict";

// Pure functions are testable in Node without a DOM.
function calculateScores(questions, answers, categoryKeys) {
  const totals = Object.fromEntries(categoryKeys.map(key => [key, { yes: 0, total: 0 }]));
  questions.forEach(question => {
    const answer = answers[question.id];
    if (!totals[question.category] || (answer !== 0 && answer !== 1)) {
      throw new Error("診断には、すべての質問への回答が必要です。");
    }
    totals[question.category].total += 1;
    totals[question.category].yes += answer;
  });
  return Object.fromEntries(categoryKeys.map(key => {
    if (totals[key].total === 0) throw new Error("カテゴリーに質問がありません。");
    // Preserve precision for priority comparison; round only displayed values.
    return [key, totals[key].yes / totals[key].total * 100];
  }));
}

function getPriorityCategory(scores, priorityOrder) {
  if (!priorityOrder.length || priorityOrder.some(key => !Number.isFinite(scores[key]) || scores[key] < 0 || scores[key] > 100)) {
    throw new Error("スコアは0〜100の範囲で指定してください。");
  }
  const rank = Object.fromEntries(priorityOrder.map((key, index) => [key, index]));
  return [...priorityOrder].sort((a, b) => scores[a] - scores[b] || rank[a] - rank[b])[0];
}

function getResultContent(categoryKey, categories, scores) {
  const content = categories[categoryKey];
  if (!content) throw new Error("診断カテゴリーが見つかりません。");
  const allPrepared = Object.values(scores).every(score => score === 100);
  return {
    ...content,
    title: allPrepared ? `${content.label}をもう一歩深めよう` : content.title,
    message: allPrepared
      ? "3つの分野すべてで準備が進んでいます。これまでの経験を振り返り、自分の軸をもう一度整理してみましょう。"
      : `回答から、次に取り組む分野として${content.label}をおすすめします。以下の方法を参考に、準備を進めてみてください。`
  };
}

function createInitialState() {
  return { screen: "START", currentQuestionIndex: 0, answers: {} };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculateScores, getPriorityCategory, getResultContent, createInitialState };
}
if (typeof document !== "undefined") initializeDiagnostic(CAREER_CHECK_DATA);

function initializeDiagnostic(data) {
  const { questions, categories, priorityOrder, options } = data;
  let state = createInitialState();
  const byId = id => document.getElementById(id);
  const screens = { START: byId("start-screen"), QUESTION: byId("question-screen"), RESULT: byId("result-screen") };
  const nextButton = byId("next-button");
  const previousButton = byId("previous-button");
  const status = byId("status-message");

  function showScreen(screen, headingId) {
    state.screen = screen;
    Object.entries(screens).forEach(([key, section]) => { section.hidden = key !== screen; });
    byId(headingId).focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function updateAnswerState() {
    const question = questions[state.currentQuestionIndex];
    const answer = state.answers[question.id];
    const answeredCount = Object.keys(state.answers).length;
    const percentage = Math.round(answeredCount / questions.length * 100);
    byId("options").querySelectorAll("button").forEach(button => {
      const selected = answer === Number(button.dataset.value);
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("selected", selected);
      button.querySelector(".option-state").textContent = selected ? "選択中" : "";
    });
    nextButton.disabled = answer !== 0 && answer !== 1;
    byId("progress-caption").textContent = `${answeredCount}問回答済み · ${percentage}%`;
    byId("progress-bar").setAttribute("aria-valuenow", String(percentage));
    byId("progress-bar").setAttribute("aria-valuetext", `${questions.length}問中${answeredCount}問回答済み`);
    byId("progress-fill").style.width = `${percentage}%`;
    byId("category-steps").querySelectorAll("li").forEach(step => {
      const complete = questions.filter(item => item.category === step.dataset.category)
        .every(item => state.answers[item.id] === 0 || state.answers[item.id] === 1);
      step.classList.toggle("complete", complete);
      step.querySelector(".step-number").textContent = complete ? "✓" : step.dataset.number;
      step.querySelector(".sr-only").textContent = complete ? "（回答済み）" : "";
    });
  }

  function renderQuestion() {
    const index = state.currentQuestionIndex;
    const question = questions[index];
    byId("progress-text").textContent = `${index + 1}問目 / ${questions.length}問`;
    byId("category-label").textContent = categories[question.category].label;
    byId("category-steps").replaceChildren();
    priorityOrder.forEach((key, stepIndex) => {
      const step = document.createElement("li");
      step.dataset.category = key;
      step.dataset.number = String(stepIndex + 1);
      if (key === question.category) step.setAttribute("aria-current", "step");
      const number = document.createElement("span");
      number.className = "step-number";
      number.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = categories[key].label;
      const completion = document.createElement("span");
      completion.className = "sr-only";
      step.append(number, label, completion);
      byId("category-steps").append(step);
    });
    byId("question-text").textContent = question.question;
    byId("options").replaceChildren();
    options.forEach(option => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option-button";
      button.dataset.value = String(option.value);
      const mark = document.createElement("span");
      mark.className = "option-mark";
      mark.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.className = "option-label";
      label.textContent = option.label;
      const selectedLabel = document.createElement("span");
      selectedLabel.className = "option-state";
      selectedLabel.setAttribute("aria-hidden", "true");
      button.append(mark, label, selectedLabel);
      button.addEventListener("click", () => {
        state.answers[question.id] = option.value;
        updateAnswerState();
        status.textContent = `${option.label}を選択しました。次へ進めます。`;
      });
      byId("options").append(button);
    });
    previousButton.disabled = index === 0;
    nextButton.textContent = index === questions.length - 1 ? "診断結果を見る" : "次へ";
    status.textContent = "";
    updateAnswerState();
  }

  function renderResult() {
    const scores = calculateScores(questions, state.answers, priorityOrder);
    const priority = getPriorityCategory(scores, priorityOrder);
    const content = getResultContent(priority, categories, scores);
    byId("result-title").textContent = content.title;
    byId("result-message").textContent = content.message;
    // Keep Japanese action phrases together on narrow screens.
    const actionBreak = content.action.indexOf("を") + 1;
    byId("action-title").replaceChildren();
    [content.action.slice(0, actionBreak), content.action.slice(actionBreak)].forEach(phrase => {
      const span = document.createElement("span");
      span.className = "action-phrase";
      span.textContent = phrase;
      byId("action-title").append(span);
    });
    byId("action-description").textContent = content.description;
    byId("action-tip").textContent = content.tip;
    byId("score-list").replaceChildren();
    priorityOrder.forEach(key => {
      const score = Math.round(scores[key]);
      const row = document.createElement("div");
      row.className = "score-item";
      const header = document.createElement("div");
      header.className = "score-header";
      const label = document.createElement("span");
      label.textContent = categories[key].label;
      if (key === priority) {
        const badge = document.createElement("span");
        badge.className = "score-badge";
        badge.textContent = "おすすめの分野";
        label.append(badge);
        row.classList.add("priority-score");
      }
      const value = document.createElement("strong");
      value.textContent = `${score}%`;
      const track = document.createElement("div");
      track.className = "score-track";
      track.setAttribute("aria-hidden", "true");
      const fill = document.createElement("span");
      fill.style.width = `${score}%`;
      track.append(fill);
      header.append(label, value);
      row.append(header, track);
      byId("score-list").append(row);
    });
    showScreen("RESULT", "result-title");
    status.textContent = `診断が完了しました。${content.title} ${priorityOrder.map(key => `${categories[key].label}${Math.round(scores[key])}%`).join("、")}`;
  }

  byId("start-button").disabled = false;
  byId("start-button").addEventListener("click", () => {
    renderQuestion();
    showScreen("QUESTION", "question-text");
  });
  previousButton.addEventListener("click", () => {
    if (state.screen !== "QUESTION" || state.currentQuestionIndex === 0) return;
    state.currentQuestionIndex -= 1;
    renderQuestion();
    showScreen("QUESTION", "question-text");
  });
  nextButton.addEventListener("click", () => {
    const answer = state.answers[questions[state.currentQuestionIndex].id];
    if (state.screen !== "QUESTION" || (answer !== 0 && answer !== 1)) return;
    if (state.currentQuestionIndex === questions.length - 1) { renderResult(); return; }
    state.currentQuestionIndex += 1;
    renderQuestion();
    showScreen("QUESTION", "question-text");
  });
  byId("retry-button").addEventListener("click", () => {
    state.screen = "RETRY";
    state = createInitialState();
    byId("score-list").replaceChildren();
    ["result-title", "result-message", "action-title", "action-description", "action-tip"].forEach(id => { byId(id).textContent = ""; });
    renderQuestion();
    showScreen("START", "start-title");
    status.textContent = "回答をリセットしました。新しく診断を始められます。";
  });
}
