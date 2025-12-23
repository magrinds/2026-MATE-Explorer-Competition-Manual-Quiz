function saveAttemptState_(attemptId, state) {
  PropertiesService.getScriptProperties().setProperty("attempt:" + attemptId, JSON.stringify(state));
}

function loadAttemptState_(attemptId) {
  const raw = PropertiesService.getScriptProperties().getProperty("attempt:" + attemptId);
  if (!raw) return null;
  try {
    const state = JSON.parse(raw);
    state.answers = state.answers || {};
    state.totalQuestions = state.totalQuestions || (state.questionsInternal ? state.questionsInternal.length : QUIZ_LENGTH);
    return state;
  } catch (e) {
    return null;
  }
}
