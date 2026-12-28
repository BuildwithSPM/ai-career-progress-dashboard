// Browser test for the "Interview question sources" panel.
// Needs the dashboard served locally (python preview_server.py, default http://localhost:8000)
// and Microsoft Edge installed. Uses a fresh browser context per test, so saved progress is not touched.
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const BASE = process.env.DASHBOARD_URL || "http://localhost:8000/";
const TODAY = new Date().toISOString().slice(0, 10);
let browser;

test.before(async () => {
  browser = await chromium.launch({ channel: "msedge", headless: true });
});

test.after(async () => {
  if (browser) await browser.close();
});

async function openCareer(page) {
  await page.goto(BASE, { waitUntil: "networkidle" }); // wait for startup fetches so event handlers are attached
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await page.locator('[data-view="career"]').first().click();
    if (await page.locator("#source-new").isVisible().catch(() => false)) break;
    await page.waitForTimeout(250);
  }
  await page.waitForSelector("#source-list", { state: "visible" });
}

const field = (page, id, name) => page.locator(`[data-src-id="${id}"][data-src-field="${name}"]`);
const errorsText = (page) => page.locator("#source-list .source-errors").innerText();
const chipText = (page) => page.locator("#source-list .project-side .state-chip").first().innerText();

async function newContext(t) {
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

test("adding a source shows the required-field errors and an Incomplete badge", async (t) => {
  const page = await newContext(t);
  await openCareer(page);
  await page.click("#source-new");
  await field(page, "IQ-001", "question").waitFor();
  assert.equal(await page.locator("#source-list .project-side .state-chip", { hasText: "Incomplete" }).count(), 1);
  const errors = await errorsText(page);
  assert.match(errors, /Question text is required/);
  assert.match(errors, /Choose the role/);
  assert.match(errors, /source type/);
});

test("a company source with a javascript: link is rejected and never rendered as a link", async (t) => {
  const page = await newContext(t);
  await openCareer(page);
  await page.click("#source-new");
  await field(page, "IQ-001", "question").fill("How would you secure an LLM endpoint?");
  await field(page, "IQ-001", "role").selectOption("asa");
  await field(page, "IQ-001", "kind").selectOption("third-party"); // re-renders, so the URL rule now applies
  await field(page, "IQ-001", "company").fill("Microsoft");
  await field(page, "IQ-001", "url").fill("javascript:alert(1)");
  await field(page, "IQ-001", "accessedOn").fill(TODAY); // date change re-renders the card with the URL error
  await page.waitForSelector("#source-list .source-errors");
  assert.match(await errorsText(page), /must start with https/);
  assert.equal(await page.locator('#source-list a[href^="javascript"]').count(), 0);
  assert.equal(await page.locator("#source-list a.text-link").count(), 0);
});

test("a complete third-party entry becomes class B with a safe external link", async (t) => {
  const page = await newContext(t);
  await openCareer(page);
  await page.click("#source-new");
  await field(page, "IQ-001", "question").fill("Compare Azure Event Grid, Event Hubs and Service Bus.");
  await field(page, "IQ-001", "company").fill("Microsoft");
  await field(page, "IQ-001", "url").fill("https://dataford.io/interview-guides/microsoft/solutions-architect");
  await field(page, "IQ-001", "accessedOn").fill(TODAY);
  await field(page, "IQ-001", "role").selectOption("asa");
  await field(page, "IQ-001", "kind").selectOption("third-party");
  await page.waitForSelector("#source-list .project-side .state-demonstrated");
  assert.equal((await chipText(page)).trim(), "Class B");
  const link = page.locator('#source-list a.text-link[href^="https://dataford.io"]');
  assert.equal(await link.count(), 1);
  assert.equal(await link.getAttribute("target"), "_blank");
  assert.equal(await link.getAttribute("rel"), "noopener noreferrer");
});

test("an official-page source stays Incomplete until the checked-on-page box is ticked", async (t) => {
  const page = await newContext(t);
  await openCareer(page);
  await page.click("#source-new");
  await field(page, "IQ-001", "question").fill("Explain your model selection for an emissions model.");
  await field(page, "IQ-001", "company").fill("Anthropic");
  await field(page, "IQ-001", "url").fill("https://www.anthropic.com/careers");
  await field(page, "IQ-001", "accessedOn").fill(TODAY);
  await field(page, "IQ-001", "role").selectOption("aie");
  await field(page, "IQ-001", "kind").selectOption("official");
  await page.waitForSelector("#source-list .source-errors");
  assert.match(await errorsText(page), /I checked this question/);
  await field(page, "IQ-001", "checkedOnPage").check();
  await page.waitForSelector("#source-list .project-side .state-demonstrated");
  assert.equal((await chipText(page)).trim(), "Class A");
});

test("sources persist after a page reload and can be deleted", async (t) => {
  const page = await newContext(t);
  await openCareer(page);
  await page.click("#source-new");
  await field(page, "IQ-001", "question").fill("What would you monitor in a RAG system after launch?");
  await field(page, "IQ-001", "role").selectOption("asa");
  await field(page, "IQ-001", "kind").selectOption("own");
  await field(page, "IQ-001", "accessedOn").fill(TODAY); // re-render; own practice questions need no URL
  await page.waitForSelector("#source-list .project-side .state-demonstrated");

  await page.reload({ waitUntil: "load" });
  await openCareer(page);
  await page.locator('[data-keep-open="source-IQ-001"] > summary').click(); // cards start collapsed after reload
  await field(page, "IQ-001", "question").waitFor();
  assert.equal(await field(page, "IQ-001", "question").inputValue(), "What would you monitor in a RAG system after launch?");
  assert.equal((await chipText(page)).trim(), "Class C");

  page.once("dialog", (dialog) => dialog.accept());
  await page.click('[data-src-delete="IQ-001"]');
  await page.waitForFunction(() => document.querySelectorAll("[data-src-delete]").length === 0);
  assert.match(await page.locator("#source-list").innerText(), /No question sources saved yet\./);
});
