const APP_TITLE = "2026 MATE ROV Explorer Manual Quiz";

// Option A: hard-code spreadsheet IDs here.
// Option B (recommended): set Script Properties instead:
// - RESULTS_SPREADSHEET_ID
// - ANSWERLOG_SPREADSHEET_ID
const DEFAULT_RESULTS_SPREADSHEET_ID = "1hNJlBLBhX546lmGQaiVgdS9dtMAqm-RUj-OdmkxnBRQ";
const DEFAULT_ANSWERLOG_SPREADSHEET_ID = "170CwUljmhNDYFoxl2Q9zueiSlejYnHPAyiJsmwA9JQU";

const RESULTS_SHEET_NAME = "Results";
const ANSWERLOG_SHEET_NAME = "Answer Log";

const QUIZ_LENGTH = 50;

function doGet() {
  return HtmlService.createTemplateFromFile("Index")
    .evaluate()
    .setTitle(APP_TITLE)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getAppConfig() {
  return {
    title: APP_TITLE,
    quizLength: QUIZ_LENGTH,
    categoryTargets: getCategoryTargets_(),
  };
}

function setup() {
  const config = getConfig_();
  setupSheets_(config);
}

function startAttempt(studentName, workDescription) {
  if (!studentName || !studentName.trim()) throw new Error("Student name is required.");
  workDescription = workDescription || "";

  const config = getConfig_();
  const attemptId = Utilities.getUuid();
  const startedAt = new Date();

  const questionsInternal = buildAttemptQuestions_(workDescription, QUIZ_LENGTH);
  const resultsRow = appendResultsRow_(config, {
    attemptId: attemptId,
    startedAt: startedAt,
    studentName: studentName.trim(),
    workDescription: workDescription.trim(),
    quizLength: questionsInternal.length,
  });

  const state = {
    attemptId: attemptId,
    startedAt: startedAt.toISOString(),
    endedAt: null,
    status: "in_progress",
    studentName: studentName.trim(),
    workDescription: workDescription.trim(),
    questionsInternal: questionsInternal,
    answeredIds: [],
    counts: { answered: 0, gradedAnswered: 0, correct: 0 },
    results: {
      spreadsheetId: config.resultsSpreadsheetId,
      sheetName: RESULTS_SHEET_NAME,
      row: resultsRow,
    },
  };

  saveAttemptState_(attemptId, state);
  return sanitizeAttemptForClient_(state);
}

function resumeAttempt(attemptId) {
  const state = loadAttemptState_(attemptId);
  if (!state) throw new Error("Attempt not found or expired.");
  return sanitizeAttemptForClient_(state);
}

function submitAnswer(attemptId, questionId, response) {
  const config = getConfig_();
  const state = loadAttemptState_(attemptId);
  if (!state) throw new Error("Attempt not found or expired.");
  if (state.status !== "in_progress") throw new Error("This attempt is not in progress.");

  const question = state.questionsInternal.find((q) => q.id === questionId);
  if (!question) throw new Error("Question not found in this attempt.");
  if (state.answeredIds.indexOf(questionId) !== -1) throw new Error("Question already answered.");

  const graded = question.graded !== false;
  const evaluation = evaluateResponse_(question, response);

  state.answeredIds.push(questionId);
  state.counts.answered += 1;
  if (graded) {
    state.counts.gradedAnswered += 1;
    if (evaluation.isCorrect) state.counts.correct += 1;
  }

  appendAnswerLogRow_(config, {
    attemptId: state.attemptId,
    studentName: state.studentName,
    workDescription: state.workDescription,
    questionNumber: state.answeredIds.length,
    totalQuestions: state.questionsInternal.length,
    question: question,
    response: response,
    evaluation: evaluation,
  });

  updateResultsRow_(config, state, { status: "in_progress" });
  saveAttemptState_(attemptId, state);

  return {
    isCorrect: evaluation.isCorrect,
    graded: graded,
    correctAnswerText: evaluation.correctAnswerText,
    explanation: question.explanation || "",
    counts: getCountsForClient_(state),
  };
}

function finalizeAttempt(attemptId, status) {
  const config = getConfig_();
  const state = loadAttemptState_(attemptId);
  if (!state) throw new Error("Attempt not found or expired.");

  if (state.status === "completed" || state.status === "quit") {
    return { status: state.status, counts: getCountsForClient_(state) };
  }

  state.status = status === "completed" ? "completed" : "quit";
  state.endedAt = new Date().toISOString();

  updateResultsRow_(config, state, { status: state.status });
  saveAttemptState_(attemptId, state);

  return { status: state.status, counts: getCountsForClient_(state) };
}

function abandonStaleAttempts(hoursOld) {
  hoursOld = Number(hoursOld || 24);
  const cutoff = Date.now() - hoursOld * 60 * 60 * 1000;
  const props = PropertiesService.getScriptProperties();
  const all = props.getProperties();
  let marked = 0;

  Object.keys(all).forEach((k) => {
    if (!k.startsWith("attempt:")) return;
    try {
      const state = JSON.parse(all[k]);
      if (state.status !== "in_progress") return;
      const started = Date.parse(state.startedAt);
      if (!started || started >= cutoff) return;
      state.status = "abandoned";
      state.endedAt = new Date().toISOString();
      props.setProperty(k, JSON.stringify(state));
      marked += 1;
    } catch (e) {
      // ignore
    }
  });

  return { marked: marked };
}

function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  const resultsSpreadsheetId =
    props.getProperty("RESULTS_SPREADSHEET_ID") || DEFAULT_RESULTS_SPREADSHEET_ID;
  const answerLogSpreadsheetId =
    props.getProperty("ANSWERLOG_SPREADSHEET_ID") || DEFAULT_ANSWERLOG_SPREADSHEET_ID;

  if (!resultsSpreadsheetId) throw new Error("Missing RESULTS_SPREADSHEET_ID configuration.");
  if (!answerLogSpreadsheetId) throw new Error("Missing ANSWERLOG_SPREADSHEET_ID configuration.");

  return {
    resultsSpreadsheetId: resultsSpreadsheetId,
    answerLogSpreadsheetId: answerLogSpreadsheetId,
  };
}

function sanitizeAttemptForClient_(state) {
  return {
    attemptId: state.attemptId,
    startedAt: state.startedAt,
    status: state.status,
    studentName: state.studentName,
    workDescription: state.workDescription,
    counts: getCountsForClient_(state),
    questions: state.questionsInternal.map((q) => sanitizeQuestionForClient_(q)),
  };
}

function sanitizeQuestionForClient_(q) {
  return {
    id: q.id,
    category: q.category,
    type: q.type,
    prompt: q.prompt,
    choices: q.choices || null,
    graded: q.graded !== false,
  };
}

function getCountsForClient_(state) {
  const gradedAnswered = state.counts.gradedAnswered || 0;
  const correct = state.counts.correct || 0;
  const percentCorrect = gradedAnswered
    ? Math.round((correct / gradedAnswered) * 1000) / 10
    : 0;

  return {
    answered: state.counts.answered || 0,
    gradedAnswered: gradedAnswered,
    correct: correct,
    percentCorrect: percentCorrect,
    totalQuestions: state.questionsInternal.length,
  };
}

function evaluateResponse_(question, response) {
  const graded = question.graded !== false;
  if (!graded) return { isCorrect: false, correctAnswerText: "" };

  if (question.type === "multiple_choice" || question.type === "true_false") {
    const selectedIndex = Number(response);
    const correctIndex = Number(question.correctIndex);
    const isCorrect = selectedIndex === correctIndex;
    const correctAnswerText =
      question.choices && question.choices[correctIndex] ? question.choices[correctIndex] : "";
    return { isCorrect: isCorrect, correctAnswerText: correctAnswerText };
  }

  if (question.type === "short_answer") {
    const given = String(response || "").trim().toLowerCase();
    const correct = String(question.correctAnswerText || "").trim().toLowerCase();
    const isCorrect = !!correct && given === correct;
    return { isCorrect: isCorrect, correctAnswerText: question.correctAnswerText || "" };
  }

  throw new Error("Unsupported question type: " + question.type);
}

