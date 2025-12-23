import json
from pathlib import Path

questions = json.loads(Path("questions.json").read_text(encoding="utf-8"))

content = (
    "const QUESTION_BANK_JSON = "
    + json.dumps(questions, indent=2, ensure_ascii=False)
    + ";\n"
    + "let QUESTION_BANK_CACHE = null;\n"
    + "function getQuestionBankJson_() {\n"
    + "  if (!QUESTION_BANK_CACHE) QUESTION_BANK_CACHE = QUESTION_BANK_JSON.slice();\n"
    + "  return QUESTION_BANK_CACHE;\n"
    + "}\n"
)

Path("apps-script/QuestionBank.gs").write_text(content, encoding="utf-8")
print("Regenerated apps-script/QuestionBank.gs with", len(questions), "entries.")
