const APP_TITLE = "2026 MATE ROV Explorer Manual Quiz";
const APP_VERSION = "1.0.0";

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

function getAppConfig() {
  return {
    title: APP_TITLE,
    quizLength: QUIZ_LENGTH,
    categoryTargets: getCategoryTargets_(),
    version: APP_VERSION,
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
  const totalQuestions = questionsInternal.length;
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
    totalQuestions: totalQuestions,
    answers: {},
    results: {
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
  if (!question) throw new Error("Question not found.");

  const existingAnswer = state.answers ? state.answers[questionId] : null;
  if (existingAnswer && existingAnswer.isCorrect) throw new Error("Question already answered.");

  const graded = question.graded !== false;
  const evaluation = evaluateResponse_(question, response);

  state.answers = state.answers || {};
  const firstAttempt = !existingAnswer;
  const firstAttemptCorrect = firstAttempt
    ? evaluation.isCorrect
    : !!(existingAnswer && existingAnswer.firstAttemptCorrect);
  if (firstAttempt) {
    state.answeredIds.push(questionId);
    state.counts.answered += 1;
    if (graded) {
      state.counts.gradedAnswered += 1;
      if (evaluation.isCorrect) state.counts.correct += 1;
    }
  }

  state.answers[questionId] = {
    response: String(response || ""),
    graded: graded,
    isCorrect: evaluation.isCorrect,
    correctAnswerText: evaluation.correctAnswerText || "",
    firstAttemptCorrect: firstAttemptCorrect,
  };

  const answerIndex = state.answeredIds.indexOf(questionId);
  const questionNumber = answerIndex >= 0 ? answerIndex + 1 : state.answeredIds.length;

  appendAnswerLogRow_(config, {
    attemptId: state.attemptId,
    studentName: state.studentName,
    workDescription: state.workDescription,
    questionNumber: questionNumber,
    totalQuestions: state.totalQuestions,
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
    answers: state.answers || {},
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
    correctIndex: typeof q.correctIndex !== "undefined" ? q.correctIndex : null,
  };
}

function getCountsForClient_(state) {
  const gradedAnswered = state.counts.gradedAnswered || 0;
  const correct = state.counts.correct || 0;
  const percentCorrect = gradedAnswered ? Math.round((correct / gradedAnswered) * 1000) / 10 : 0;

  return {
    answered: state.counts.answered || 0,
    gradedAnswered: gradedAnswered,
    correct: correct,
    percentCorrect: percentCorrect,
    totalQuestions: state.totalQuestions || state.questionsInternal.length,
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

function reportQuestionIssue(attemptId, questionId, reason) {
  if (!reason || !reason.trim()) throw new Error("Provide a reason for reporting.");
  const config = getConfig_();
  const state = loadAttemptState_(attemptId);
  if (!state) throw new Error("Attempt not found.");
  const question = state.questionsInternal.find((q) => q.id === questionId);
  if (!question) throw new Error("Question not found.");

  appendAnswerLogRow_(config, {
    attemptId: state.attemptId,
    studentName: state.studentName,
    workDescription: state.workDescription,
    questionNumber: state.questionsInternal.indexOf(question) + 1,
    totalQuestions: state.totalQuestions || state.questionsInternal.length,
    question: question,
    response: "",
    evaluation: { isCorrect: false, correctAnswerText: "" },
    reportReason: reason.trim(),
  });

  return { success: true };
}

function deleteQuestion(attemptId, questionId) {
  const config = getConfig_();
  const state = loadAttemptState_(attemptId);
  if (!state) throw new Error("Attempt not found.");
  if (!isAdminAttempt_(state)) throw new Error("Only administrator can delete questions.");

  const targetIndex = state.questionsInternal.findIndex((q) => q.id === questionId);
  if (targetIndex === -1) throw new Error("Question not found.");

  markQuestionDeleted_(questionId);
  state.questionsInternal.splice(targetIndex, 1);
  state.answeredIds = state.answeredIds.filter((id) => id !== questionId);
  if (state.answers) delete state.answers[questionId];
  state.totalQuestions = state.questionsInternal.length;

  updateResultsRow_(config, state, { status: state.status });
  saveAttemptState_(attemptId, state);

  return sanitizeAttemptForClient_(state);
}

function isAdminAttempt_(state) {
  return !!(state.studentName && state.studentName.toLowerCase().trim() === "administrator");
}

function getDeletedQuestionIds_() {
  const props = PropertiesService.getScriptProperties();
  const raw = props.getProperty("DELETED_QUESTION_IDS");
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function markQuestionDeleted_(questionId) {
  const props = PropertiesService.getScriptProperties();
  const existing = getDeletedQuestionIds_();
  if (existing.indexOf(questionId) === -1) {
    existing.push(questionId);
    props.setProperty("DELETED_QUESTION_IDS", JSON.stringify(existing));
  }
}
