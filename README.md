# 2026 MATE Explorer Manual Quiz (Google Apps Script)

This repo contains a Google Apps Script web app that quizzes students on the **2026 MATE ROV Explorer** competition manual and logs results to Google Sheets.

## What it does
- Prompts for **student name** + **what they’re working on** (free text).
- Prompts for **student name** + **what they’re working on** (free text).
- Runs a **50-question** quiz randomized from a larger question bank.
- Logs:
  - A **results row per attempt** (answered, correct, percent, status).
  - An **answer log row per question** (question, student answer, correct answer, correctness).
- If a student quits mid-quiz, their partial score is still recorded because each answer is logged immediately.
- Multiple-choice answers auto-submit, correct answers flash green and advance the quiz, and learners can go back to review previous questions.
- Students can report any question for review; each report is recorded in the answer log. Administrators may delete a question from the bank while running an attempt, and that question is skipped on future quizzes.

## Files
- `apps-script/Code.gs` – Web app endpoints (start/resume/submit/finalize), config, attempt state
- `apps-script/Questions.gs` – Question bank + random selection logic
- `apps-script/Sheets.gs` – Google Sheets read/write helpers + sheet setup
- `apps-script/Index.html` – UI
- `apps-script/appsscript.json` – Apps Script manifest

## Setup (Google Apps Script)
1. Create two Google Sheets:
   - **Results spreadsheet** (will contain a sheet/tab named `Results`)
   - **Answer log spreadsheet** (will contain a sheet/tab named `Answer Log`)
2. Create a new Apps Script project.
3. Create files in Apps Script matching everything under `apps-script/` in this repo.
4. In Apps Script, run `setup()` once to create headers:
   - In `Code.gs`, update `DEFAULT_RESULTS_SPREADSHEET_ID` and `DEFAULT_ANSWERLOG_SPREADSHEET_ID` (or set script properties; see below).
   - Select function `setup` → Run.
5. Deploy as a web app:
   - Deploy → New deployment → Type: Web app
   - Execute as: **Me**
   - Who has access: **Anyone with the link** (or your domain)

## Configuration options
You can set spreadsheet IDs either by editing constants in `apps-script/Code.gs` or by using Script Properties:
- `RESULTS_SPREADSHEET_ID`
- `ANSWERLOG_SPREADSHEET_ID`

To set Script Properties in Apps Script:
1. Project Settings → Script properties → Add property
2. Add the keys above with your spreadsheet IDs


## Question generator
1. Add question facts to data/question-facts.json. Each fact should include a prompt/pattern, the correct answer (or 	ruth for true/false), and any explanation or source.
2. Run the generator from the repo root to produce a larger bank:
   `ash
   node scripts/question-generator.js
   `
   By default the script cycles through the facts and writes data/generated-questions.json with 100 safety, 50 new-for-2026, 200 mission task, and 300 general requirement questions.
3. Override counts and output path as needed:
   `ash
   node scripts/question-generator.js --counts safety=120,new_2026=60 --output data/custom-bank.json
   `
4. Copy or import the generated JSON into your Apps Script question bank (e.g., update pps-script/QuestionBank.gs or replace questions.json) before deploying.
