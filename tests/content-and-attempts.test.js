// Run from the project root: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const R = require("../evidence.js");

const root = path.join(__dirname, "..");
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(root, name), "utf8"));
const roadmap = readJson("roadmap.json");
const perspectives = readJson("perspectives.json");
const bank = readJson("interview-questions.json").questions;
const ladder = readJson("project-ladder.json");
const known = {
  competencies: new Set(perspectives.competencies.map((comp) => comp.id)),
  topics: new Set(roadmap.scaler_topics.map((topic) => topic.id))
};
const TODAY = "2026-12-28";

const attempt = (overrides) => ({
  id: "ATT-001", questionId: "Q-ASA-001", competency: "AR1", method: "Written explanation", score: 3,
  scoredBy: "human", reviewer: "Reviewer A", excerpt: "", answer: "answer", date: "2026-12-27",
  createdAt: "2026-12-27T10:00:00.000Z", ...overrides
});
const LONG_EXCERPT = "Tutor evaluation: ".padEnd(R.EXCERPT_MIN + 10, "x");

test("every interview question in the bank passes validation against roadmap and perspectives IDs", () => {
  const failures = bank.map((q) => ({ id: q.id, errors: R.validateBankQuestion(q, known).errors })).filter((row) => row.errors.length);
  assert.deepEqual(failures, []);
});

test("question IDs are unique and cover all three roles", () => {
  const ids = bank.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const role of ["asa", "apm", "aie"]) assert.ok(bank.some((q) => q.role === role), `role ${role} has questions`);
});

test("the bank includes top-tier difficulty (3 and 4) for the architect role", () => {
  assert.ok(bank.some((q) => q.role === "asa" && q.difficulty === 4));
});

test("class B questions have a company, a third-party source URL and an access date; class C names no company", () => {
  for (const q of bank.filter((entry) => entry.sourceClass === "B")) {
    assert.ok(q.company && R.safeUrl(q.sourceUrl) && q.accessedOn, q.id);
  }
  for (const q of bank.filter((entry) => entry.sourceClass === "C")) assert.equal(q.company, undefined, q.id);
});

test("no question is labelled class A without verification", () => {
  assert.equal(bank.filter((q) => q.sourceClass === "A").length, 0);
});

test("project ladder covers L1 to L5 and every project reference exists", () => {
  assert.deepEqual(ladder.levels.map((level) => level.id), ["L1", "L2", "L3", "L4", "L5"]);
  const projectIds = new Set(roadmap.projects.map((project) => project.id));
  projectIds.add("co2");
  for (const level of ladder.levels) for (const ref of level.projects) assert.ok(projectIds.has(ref.id), ref.id);
});

test("an assessed attempt needs a method and an integer score from 0 to 5", () => {
  assert.equal(R.validateAttempt(attempt({ score: 6 }), TODAY).ok, false);
  assert.equal(R.validateAttempt(attempt({ score: 2.5 }), TODAY).ok, false);
  assert.equal(R.validateAttempt(attempt({ method: "Self-check" }), TODAY).ok, false);
});

test("a tutor score needs an excerpt of at least 200 characters", () => {
  const short = R.validateAttempt(attempt({ scoredBy: "tutor", reviewer: "", excerpt: "too short" }), TODAY);
  assert.equal(short.ok, false);
  assert.match(short.errors.join(" "), /200 characters/);
  assert.equal(R.validateAttempt(attempt({ scoredBy: "tutor", reviewer: "", excerpt: LONG_EXCERPT }), TODAY).ok, true);
});

test("a human score needs the reviewer name", () => {
  assert.equal(R.validateAttempt(attempt({ scoredBy: "human", reviewer: "  " }), TODAY).ok, false);
});

test("self-scored attempts are kept as practice and never count", () => {
  const check = R.validateAttempt(attempt({ scoredBy: "self", reviewer: "" }), TODAY);
  assert.equal(check.ok, true);
  assert.equal(check.countsFor, "practice");
  assert.equal(R.attemptLevel(attempt({ scoredBy: "self", reviewer: "", score: 5, method: "Mock interview" }), TODAY), 0);
  assert.equal(R.latestAssessment([attempt({ scoredBy: "self", reviewer: "" })], "AR1", TODAY), null);
});

test("L3 needs score 4 or higher with an L3 method; a written answer caps at L2", () => {
  assert.equal(R.attemptLevel(attempt({ score: 5, method: "Mock interview" }), TODAY), 3);
  assert.equal(R.attemptLevel(attempt({ score: 5, method: "Written explanation" }), TODAY), 2);
  assert.equal(R.attemptLevel(attempt({ score: 4, method: "Practical exercise" }), TODAY), 3);
  assert.equal(R.attemptLevel(attempt({ score: 3, method: "Practical exercise" }), TODAY), 2);
  assert.equal(R.attemptLevel(attempt({ score: 2, method: "Written explanation" }), TODAY), 1);
  assert.equal(R.attemptLevel(attempt({ score: 0, method: "Written explanation" }), TODAY), 0);
});

test("the latest valid assessment decides the competency level; history is kept by the caller", () => {
  const attempts = [
    attempt({ id: "ATT-001", score: 5, method: "Mock interview", createdAt: "2026-12-01T00:00:00.000Z", date: "2026-12-01" }),
    attempt({ id: "ATT-002", score: 1, method: "Written explanation", createdAt: "2026-12-20T00:00:00.000Z", date: "2026-12-20" })
  ];
  const latest = R.latestAssessment(attempts, "AR1", TODAY);
  assert.equal(latest.attempt.id, "ATT-002");
  assert.equal(latest.level, 1);
  assert.equal(attempts.length, 2, "earlier attempts are not removed");
});

test("attempts for another competency do not change this one", () => {
  assert.equal(R.latestAssessment([attempt({ competency: "PM1" })], "AR1", TODAY), null);
});

test("a future-dated attempt is rejected", () => {
  assert.equal(R.validateAttempt(attempt({ date: "2027-01-01" }), TODAY).ok, false);
});

test("legacy hand-set interview levels count only with an assessed basis", () => {
  assert.equal(R.legacyInterviewRank("L2", "Self-check"), 0);
  assert.equal(R.legacyInterviewRank("L2", "Multiple choice"), 0);
  assert.equal(R.legacyInterviewRank("L2", "Written explanation"), 2);
  assert.equal(R.legacyInterviewRank("L3", "Written explanation"), 0, "L3 needs an L3 basis");
  assert.equal(R.legacyInterviewRank("L3", "Mock interview"), 3);
  assert.equal(R.legacyInterviewRank("", ""), 0);
});
