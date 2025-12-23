#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

const DEFAULT_COUNTS = {
  safety: 100,
  new_2026: 50,
  mission_tasks: 200,
  general: 300,
};

const FACTS_PATH = path.join(__dirname, "../data/question-facts.json");
const DEFAULT_OUTPUT = path.join(__dirname, "../data/generated-questions.json");

function parseCountsArg(countsArg) {
  if (!countsArg) return null;
  return countsArg.split(",").reduce((acc, pair) => {
    const [key, value] = pair.split("=").map((v) => v.trim());
    if (!key || !value || Number.isNaN(Number(value))) return acc;
    acc[key] = Number(value);
    return acc;
  }, {});
}

function buildQuestionFromFact(category, fact, repeatIndex) {
  const type = fact.type || "true_false";
  const idBase = fact.id || `${category.toUpperCase()}-${repeatIndex + 1}`;
  const id = repeatIndex === 0 ? idBase : `${idBase}-${repeatIndex + 1}`;
  const prompt = fact.prompt || fact.statement || "Missing prompt";
  let choices = fact.choices ? fact.choices.slice() : null;

  let correctIndex = typeof fact.correctIndex === "number" ? fact.correctIndex : null;
  if (type === "true_false") {
    if (!choices) choices = ["True", "False"];
    if (correctIndex === null) correctIndex = fact.truth ? 0 : 1;
  } else if (type === "multiple_choice") {
    if (!choices || !choices.length) {
      choices = [
        fact.correctAnswer || "Correct response",
        fact.distractorA || "Distractor A",
        fact.distractorB || "Distractor B",
        fact.distractorC || "Distractor C",
      ].filter(Boolean);
    }
    if (!choices.length) {
      choices = ["Option 1", "Option 2", "Option 3", "Option 4"];
    }
  }

  if (correctIndex === null) {
    if (type === "multiple_choice") {
      correctIndex = 0;
    } else if (type === "true_false") {
      correctIndex = 0;
    }
  }

  return {
    id,
    category,
    type,
    prompt,
    choices,
    correctIndex,
    graded: fact.hasOwnProperty("graded") ? fact.graded : true,
    explanation: fact.source || fact.explanation || "",
  };
}

function generateQuestions(facts, counts) {
  const questions = [];
  Object.entries(counts).forEach(([category, target]) => {
    const factPool = facts[category];
    if (!factPool || !factPool.length) {
      throw new Error(`Missing fact data for category "${category}". Add entries to ${FACTS_PATH}.`);
    }
    for (let i = 0; i < target; i += 1) {
      const fact = factPool[i % factPool.length];
      questions.push(buildQuestionFromFact(category, fact, i));
    }
  });
  return questions;
}

function main() {
  const args = process.argv.slice(2);
  const countsArg = args.find((arg) => arg.startsWith("--counts="));
  const outputArg = args.find((arg) => arg.startsWith("--output="));

  const counts = Object.assign(
    {},
    DEFAULT_COUNTS,
    parseCountsArg(countsArg ? countsArg.replace("--counts=", "") : null),
  );

  let outputPath = DEFAULT_OUTPUT;
  if (outputArg) {
    outputPath = path.isAbsolute(outputArg.replace("--output=", ""))
      ? outputArg.replace("--output=", "")
      : path.join(process.cwd(), outputArg.replace("--output=", ""));
  }

  const factsText = fs.readFileSync(FACTS_PATH, "utf8");
  const facts = JSON.parse(factsText);

  const questions = generateQuestions(facts, counts);
  const dir = path.dirname(outputPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(questions, null, 2));

  console.log(`Generated ${questions.length} questions and wrote them to ${outputPath}`);
  console.log(`Counts: ${JSON.stringify(counts, null, 2)}`);
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error("Failed to generate questions:", error.message);
    process.exit(1);
  }
}
