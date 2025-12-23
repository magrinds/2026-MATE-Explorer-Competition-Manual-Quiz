function getCategoryTargets_() {
  return {
    mission_tasks: 18,
    new_2026: 10,
    safety: 22,
  };
}

function buildAttemptQuestions_(workDescription, totalQuestions) {
  const targets = getCategoryTargets_();
  const bank = getQuestionBankJson_();
  const deletedIds = typeof getDeletedQuestionIds_ === "function" ? getDeletedQuestionIds_() : [];

  const selected = [];
  const selectedIds = {};

  function take(category, count) {
    if (!count) return;
    const pool = bank.filter(
      (q) => q.category === category && !selectedIds[q.id] && deletedIds.indexOf(q.id) === -1,
    );
    const picked = pickRandom_(pool, count);
    picked.forEach((q) => {
      selectedIds[q.id] = true;
      selected.push(prepareQuestionForAttempt_(q));
    });
  }

  take("mission_tasks", targets.mission_tasks);
  take("new_2026", targets.new_2026);
  take("safety", targets.safety);

  if (selected.length < totalQuestions) {
    const remaining = bank.filter((q) => !selectedIds[q.id] && deletedIds.indexOf(q.id) === -1);
    pickRandom_(remaining, totalQuestions - selected.length).forEach((q) => {
      selectedIds[q.id] = true;
      selected.push(prepareQuestionForAttempt_(q));
    });
  }

  return shuffle_(selected).slice(0, totalQuestions);
}

function prepareQuestionForAttempt_(question) {
  const clone = Object.assign({}, question);
  if (clone.choices && clone.choices.length) {
    const order = shuffle_(clone.choices.map((_, idx) => idx));
    clone.choices = order.map((idx) => question.choices[idx]);
    const originalCorrect = typeof question.correctIndex !== "undefined" ? Number(question.correctIndex) : null;
    clone.correctIndex = originalCorrect !== null ? order.indexOf(originalCorrect) : null;
  }
  return clone;
}

function shuffle_(arr) {
  const result = arr.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pickRandom_(arr, n) {
  if (!arr || !arr.length || n <= 0) return [];
  return shuffle_(arr).slice(0, Math.min(n, arr.length));
}
