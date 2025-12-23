function setupSheets_(config) {
  const results = SpreadsheetApp.openById(config.resultsSpreadsheetId);
  getOrCreateSheet_(results, RESULTS_SHEET_NAME, [
    "Started At",
    "Ended At",
    "Attempt ID",
    "Student Name",
    "What I'm Working On",
    "Total Questions",
    "Answered",
    "Graded Answered",
    "Correct",
    "Percent Correct",
    "Status",
  ]);

  const answerLog = SpreadsheetApp.openById(config.answerLogSpreadsheetId);
  getOrCreateSheet_(answerLog, ANSWERLOG_SHEET_NAME, [
    "Timestamp",
    "Attempt ID",
    "Student Name",
    "What I'm Working On",
    "Question #",
    "Total Questions",
    "Question ID",
    "Category",
    "Question",
    "Student Answer",
    "Correct Answer",
    "Correct?",
    "Graded?",
    "Report Reason",
  ]);
}

function appendResultsRow_(config, attempt) {
  const ss = SpreadsheetApp.openById(config.resultsSpreadsheetId);
  const sheet = ss.getSheetByName(RESULTS_SHEET_NAME);
  if (!sheet) throw new Error("Missing Results sheet.");

  sheet.appendRow([
    attempt.startedAt,
    "",
    attempt.attemptId,
    attempt.studentName,
    attempt.workDescription,
    attempt.quizLength,
    0,
    0,
    0,
    0,
    "in_progress",
  ]);

  return sheet.getLastRow();
}

function updateResultsRow_(config, state, opts) {
  const ss = SpreadsheetApp.openById(config.resultsSpreadsheetId);
  const sheet = ss.getSheetByName(RESULTS_SHEET_NAME);
  if (!sheet) throw new Error("Missing Results sheet.");

  const endedAt = opts.status === "in_progress" ? "" : new Date();
  const gradedAnswered = state.counts.gradedAnswered || 0;
  const correct = state.counts.correct || 0;
  const percentCorrect = gradedAnswered ? (correct / gradedAnswered) * 100 : 0;

  const row = state.results.row;
  sheet.getRange(row, 2).setValue(endedAt);
  sheet.getRange(row, 7).setValue(state.counts.answered || 0);
  sheet.getRange(row, 8).setValue(gradedAnswered);
  sheet.getRange(row, 9).setValue(correct);
  sheet.getRange(row, 10).setValue(percentCorrect);
  sheet.getRange(row, 11).setValue(opts.status);
  sheet.getRange(row, 6).setValue(state.totalQuestions || state.questionsInternal.length);
}

function appendAnswerLogRow_(config, entry) {
  const ss = SpreadsheetApp.openById(config.answerLogSpreadsheetId);
  const sheet = ss.getSheetByName(ANSWERLOG_SHEET_NAME);
  if (!sheet) throw new Error("Missing Answer Log sheet.");

  const q = entry.question;
  const evaluation = entry.evaluation;
  const graded = q.graded !== false;

  let studentAnswerText = "";
  if (q.type === "multiple_choice" || q.type === "true_false") {
    const idx = Number(entry.response);
    studentAnswerText = q.choices && q.choices[idx] ? q.choices[idx] : "";
  } else {
    studentAnswerText = String(entry.response || "");
  }

  sheet.appendRow([
    new Date(),
    entry.attemptId,
    entry.studentName,
    entry.workDescription,
    entry.questionNumber,
    entry.totalQuestions,
    q.id,
    q.category,
    q.prompt,
    studentAnswerText,
    evaluation.correctAnswerText || "",
    graded ? (evaluation.isCorrect ? "Y" : "N") : "",
    graded ? "Y" : "N",
    entry.reportReason || "",
  ]);
}

function getOrCreateSheet_(spreadsheet, sheetName, headers) {
  let sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) sheet = spreadsheet.insertSheet(sheetName);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}
