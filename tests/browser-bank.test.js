// Browser test for the interview question bank, recorded attempts, the project ladder and the topic list layout.
// Needs the dashboard served locally (python preview_server.py, default http://localhost:8000) and Microsoft Edge.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright-core");

const BASE = process.env.DASHBOARD_URL || "http://localhost:8000/";
const BANK_COUNT = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "interview-questions.json"), "utf8")).questions.length;
let browser;

test.before(async () => {
  browser = await chromium.launch({ channel: "msedge", headless: true });
});

test.after(async () => {
  if (browser) await browser.close();
});

async function newPage(t) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, [], "no uncaught page errors");
  });
  return page;
}

async function openCareer(page) {
  await page.goto(BASE, { waitUntil: "networkidle" }); // wait for startup fetches so event handlers are attached
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await page.locator('[data-view="career"]').first().click();
    if (await page.locator("#question-bank-list .bank-card").first().isVisible().catch(() => false)) break;
    await page.waitForTimeout(250);
  }
  await page.waitForSelector("#question-bank-list .bank-card");
}

async function openCard(page, id) {
  const card = page.locator(`[data-bank-card="${id}"]`);
  await card.locator("> summary").click();
  await card.locator(".bank-attempt > summary").click();
  return card;
}

test("the bank shows every question in the file and filters by role", async (t) => {
  const page = await newPage(t);
  await openCareer(page);
  assert.equal(await page.locator("#question-bank-list .bank-card").count(), BANK_COUNT);
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "interview-questions.json"), "utf8")).questions;
  const architects = all.filter((q) => q.role === "asa").length;
  const classB = all.filter((q) => q.sourceClass === "B").length;
  await page.selectOption("#bank-role", "asa");
  assert.equal(await page.locator("#question-bank-list .bank-card").count(), architects);
  await page.selectOption("#bank-class", "B");
  assert.equal(await page.locator("#question-bank-list .bank-card").count(), classB);
});

test("the topic filter shows only questions whose linked topics are attended (fresh profile: general questions only)", async (t) => {
  const page = await newPage(t);
  await openCareer(page);
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "interview-questions.json"), "utf8")).questions;
  const general = all.filter((q) => !(q.scalerTopics || []).length).length;
  await page.selectOption("#bank-topic", "ready");
  assert.equal(await page.locator("#question-bank-list .bank-card").count(), general);
  await page.selectOption("#bank-topic", "notready");
  assert.equal(await page.locator("#question-bank-list .bank-card").count(), all.length - general);
});

test("criteria stay hidden until the first attempt", async (t) => {
  const page = await newPage(t);
  await openCareer(page);
  const card = await openCard(page, "Q-ASA-001");
  assert.equal(await card.locator(".detail-block", { hasText: "Assessor criteria" }).count(), 0);
  assert.match(await card.innerText(), /criteria appear after your first attempt/);
});

test("a save without an answer or with a short tutor excerpt is refused", async (t) => {
  const page = await newPage(t);
  await openCareer(page);
  const card = await openCard(page, "Q-ASA-001");
  await card.locator('[data-bank-save="Q-ASA-001"]').click();
  assert.match(await card.locator(".attempt-errors").innerText(), /Write your answer/);

  await card.locator('[data-attempt="answer"]').fill("RAG for citations; fine-tuning for behaviour.");
  await card.locator('[data-attempt="method"]').selectOption("Written explanation");
  await card.locator('[data-attempt="score"]').selectOption("4");
  await card.locator('[data-attempt="scoredBy"]').selectOption("tutor");
  await card.locator('[data-attempt="excerpt"]').fill("too short");
  await card.locator('[data-bank-save="Q-ASA-001"]').click();
  assert.match(await card.locator(".attempt-errors").innerText(), /200 characters/);
  const saved = await page.evaluate(() => (JSON.parse(localStorage.getItem("ai-career-progress-v1") || "{}").interviewAttempts || []).length);
  assert.equal(saved, 0, "refused attempts are not stored");
});

test("a self-scored attempt is kept as practice and labelled as not counting", async (t) => {
  const page = await newPage(t);
  await openCareer(page);
  const card = await openCard(page, "Q-AIE-001");
  await card.locator('[data-attempt="answer"]').fill("A model that always predicts the majority class gets 99% accuracy.");
  await card.locator('[data-attempt="method"]').selectOption("Written explanation");
  await card.locator('[data-attempt="score"]').selectOption("5");
  await card.locator('[data-attempt="scoredBy"]').selectOption("self");
  await card.locator('[data-bank-save="Q-AIE-001"]').click();
  await page.waitForSelector('[data-bank-card="Q-AIE-001"] .attempt-history');
  const history = await page.locator('[data-bank-card="Q-AIE-001"] .attempt-history').innerText();
  assert.match(history, /practice only, does not count/);
});

test("an assessed mock-interview attempt is recorded, counted as L3 and survives a reload", async (t) => {
  const page = await newPage(t);
  await openCareer(page);
  const card = await openCard(page, "Q-ASA-001");
  await card.locator('[data-attempt="answer"]').fill("Use RAG when knowledge changes and citations matter; fine-tune for style or format.");
  await card.locator('[data-attempt="method"]').selectOption("Mock interview");
  await card.locator('[data-attempt="score"]').selectOption("5");
  await card.locator('[data-attempt="scoredBy"]').selectOption("human");
  await card.locator('[data-attempt="reviewer"]').fill("Peer reviewer");
  await card.locator('[data-bank-save="Q-ASA-001"]').click();
  await page.waitForSelector('[data-bank-card="Q-ASA-001"] .attempt-history');
  assert.match(await page.locator('[data-bank-card="Q-ASA-001"] .attempt-history').innerText(), /ATT-001.*counts as L3/);

  await page.reload({ waitUntil: "load" });
  await openCareer(page);
  await page.locator('[data-bank-card="Q-ASA-001"] > summary').click();
  assert.match(await page.locator('[data-bank-card="Q-ASA-001"] .attempt-history').innerText(), /ATT-001.*counts as L3/);
  // The assessed attempt also drives the competency readiness row for AR1 (collapsed rows show their summary).
  const ar1 = page.locator("#career-tracks details.comp-row", { hasText: "Model selection and justification" }).first();
  assert.match(await ar1.locator("> summary").innerText(), /Interview L3/);
  await ar1.locator("> summary").click();
  assert.match(await ar1.innerText(), /ATT-001 interview attempt \(L3\)/);
});

test("Scaler topics in a competency are stacked one per line", async (t) => {
  const page = await newPage(t);
  await openCareer(page);
  const row = page.locator("#career-tracks details.comp-row").first();
  await row.locator("> summary").click();
  const items = row.locator(".topic-stack > li");
  assert.ok(await items.count() >= 2, "at least two topics to compare");
  const first = await items.nth(0).boundingBox();
  const second = await items.nth(1).boundingBox();
  assert.ok(second.y >= first.y + first.height - 1, "second topic starts below the first");
});

test("the project ladder shows L1 to L5 with their projects", async (t) => {
  const page = await newPage(t);
  await openCareer(page);
  assert.equal(await page.locator("#project-ladder .ladder-level").count(), 5);
  assert.match(await page.locator("#project-ladder").innerText(), /L5 - Top-tier/);
});
