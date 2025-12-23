function saveAttemptState_(attemptId, state) {
  PropertiesService.getScriptProperties().setProperty("attempt:" + attemptId, JSON.stringify(state));
}

function loadAttemptState_(attemptId) {
  const raw = PropertiesService.getScriptProperties().getProperty("attempt:" + attemptId);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}
