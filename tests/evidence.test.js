// Run from the project root: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const { validateSource, safeUrl, sourceClassFor } = require("../evidence.js");

const TODAY = "2026-12-28";
const valid = {
  question: "How would you choose between a managed LLM API and a self-hosted model?",
  role: "asa",
  kind: "third-party",
  company: "Microsoft",
  url: "https://dataford.io/interview-guides/microsoft/solutions-architect",
  accessedOn: "2026-12-20",
  checkedOnPage: false
};

test("safeUrl accepts http and https addresses and returns the normalised href", () => {
  assert.equal(safeUrl("https://example.com/a b"), "https://example.com/a%20b");
  assert.equal(safeUrl("http://example.com"), "http://example.com/");
});

test("safeUrl rejects script, data and relative or empty addresses", () => {
  assert.equal(safeUrl("javascript:alert(1)"), "");
  assert.equal(safeUrl("data:text/html,hi"), "");
  assert.equal(safeUrl("example.com"), "");
  assert.equal(safeUrl("   "), "");
  assert.equal(safeUrl(undefined), "");
});

test("a complete third-party entry is valid and class B", () => {
  const result = validateSource(valid, TODAY);
  assert.equal(result.ok, true);
  assert.equal(result.sourceClass, "B");
});

test("a candidate report is class B and needs a company and URL", () => {
  assert.equal(sourceClassFor("candidate"), "B");
  const result = validateSource({ ...valid, kind: "candidate", company: "" }, TODAY);
  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /Company is required/);
});

test("an official-page entry needs the checked-on-page confirmation to be class A", () => {
  const unchecked = validateSource({ ...valid, kind: "official" }, TODAY);
  assert.equal(unchecked.ok, false);
  assert.match(unchecked.errors.join(" "), /I checked this question/);
  const checked = validateSource({ ...valid, kind: "official", checkedOnPage: true }, TODAY);
  assert.equal(checked.ok, true);
  assert.equal(checked.sourceClass, "A");
});

test("a practice question of your own is class C, may have no company, and its link is optional", () => {
  const own = { question: "Design a RAG system for a 10,000-page manual.", role: "asa", kind: "own", company: "", url: "", accessedOn: "" };
  const result = validateSource(own, TODAY);
  assert.equal(result.ok, true);
  assert.equal(result.sourceClass, "C");
  const named = validateSource({ ...own, company: "Google" }, TODAY);
  assert.equal(named.ok, false);
});

test("a company-sourced entry without a URL or access date is rejected", () => {
  const result = validateSource({ ...valid, url: "", accessedOn: "" }, TODAY);
  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /Source URL is required/);
  assert.match(result.errors.join(" "), /access/);
});

test("an unsafe URL is rejected even when the rest of the entry is complete", () => {
  const result = validateSource({ ...valid, url: "javascript:alert(1)" }, TODAY);
  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /must start with https/);
});

test("future access dates and malformed dates are rejected", () => {
  assert.equal(validateSource({ ...valid, accessedOn: "2027-01-01" }, TODAY).ok, false);
  assert.equal(validateSource({ ...valid, accessedOn: "28/12/2026" }, TODAY).ok, false);
});

test("question text, role and source type are required", () => {
  const result = validateSource({ ...valid, question: "  ", role: "", kind: "" }, TODAY);
  assert.equal(result.ok, false);
  assert.match(result.errors.join(" "), /Question text is required/);
  assert.match(result.errors.join(" "), /role/);
  assert.match(result.errors.join(" "), /source type/);
});

test("an unknown source type gives no class", () => {
  assert.equal(sourceClassFor("leaked-doc"), "");
});
