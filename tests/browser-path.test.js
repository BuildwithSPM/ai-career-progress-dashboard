// Browser test for role-path ordering: role items wait for earlier role items in the same category,
// and On Hold Scaler topics are recorded without blocking the next topic.
// Needs the dashboard served locally (python preview_server.py, default http://localhost:8000) and Microsoft Edge.
const test = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const BASE = process.env.DASHBOARD_URL || "http://localhost:8000/";
const STORAGE_KEY = "ai-career-progress-v1";
let browser;

test.before(async () => {
  browser = await chromium.launch({ channel: "msedge", headless: true });
});

test.after(async () => {
  if (browser) await browser.close();
});

async function openWithProgress(t, progress) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, [], "no uncaught page errors");
  });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [STORAGE_KEY, {
    items: progress, gates: {}, stages: {}, preferences: { scalerTrack: "advanced" }
  }]);
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector("#focus-list li");
  return page;
}

test("SQL (A026) stays locked until the earlier architect item in its category (A024) is practised", async (t) => {
  const page = await openWithProgress(t, { S036: { Status: "Practised" } });
  const result = await page.evaluate(() => {
    const item = itemById.get("A026");
    const eligibility = eligibilityFor(item);
    return { unlocked: eligibility.unlocked, missing: eligibility.missing };
  });
  assert.equal(result.unlocked, false);
  assert.ok(result.missing.includes("A024"), "A024 is required before A026");
});

test("architect next focus stays on the Scaler topic, not SQL, while the earlier architect items are open", async (t) => {
  // Advanced track: M02 (S034) is not a core class, so the next core Scaler topic here is S035 (NumPy / Pandas).
  const page = await openWithProgress(t, { S036: { Status: "Practised" } });
  const architect = await page.locator("#focus-list li").nth(0).innerText();
  assert.match(architect, /S035/);
  assert.doesNotMatch(architect, /A026/);
});

test("an On Hold Scaler topic does not block the next topic and is listed for later", async (t) => {
  const page = await openWithProgress(t, { S035: { Status: "On Hold" } });
  const architect = await page.locator("#focus-list li").nth(0).innerText();
  assert.doesNotMatch(architect, /S035/, "the on-hold topic is skipped");
  assert.match(architect, /S036/, "the next Scaler topic is offered");
  const onHold = await page.locator("#focus-list li", { hasText: "On hold" }).innerText();
  assert.match(onHold, /S035/);
});

test("after S035 and S036 are practised, SQL stays locked, lists the pending architect topics, and the list is collapsed", async (t) => {
  const page = await openWithProgress(t, { S035: { Status: "Practised" }, S036: { Status: "Practised" } });
  const result = await page.evaluate(() => {
    const eligibility = eligibilityFor(itemById.get("A026"));
    return { unlocked: eligibility.unlocked, pending: eligibility.pending.map((entry) => entry.id), text: eligibility.text };
  });
  assert.equal(result.unlocked, false);
  for (const id of ["A022", "A023", "A024", "A025"]) assert.ok(result.pending.includes(id), `${id} is pending before A026`);
  assert.match(result.text, /Scaler topic is complete, but/);
  const architect = await page.locator("#focus-list li").nth(0).innerText();
  assert.doesNotMatch(architect, /A026/, "SQL is not the next architect focus");

  await page.evaluate(() => gotoTopic("A026"));
  await page.waitForSelector("#item-A026");
  const pendingList = page.locator("#item-A026 .pending-list");
  assert.equal(await pendingList.count(), 1);
  assert.equal(await pendingList.getAttribute("open"), null, "the pending list starts collapsed");
  await pendingList.locator("> summary").click();
  assert.match(await pendingList.innerText(), /A025/);
});

test("the same strict order applies to the PM track, and the PM next focus is never a locked item", async (t) => {
  const page = await openWithProgress(t, {});
  const result = await page.evaluate(() => {
    const pmItems = items.filter((entry) => entry.kind === "additional" && roleTracks(entry).has("pm"));
    const later = pmItems.find((entry) => earlierRoleSiblings(entry, "pm").length > 0);
    const focus = nextFocusItem("pm");
    return {
      laterId: later ? later.id : null,
      earlierIds: later ? earlierRoleSiblings(later, "pm").map((entry) => entry.id) : [],
      pendingIds: later ? eligibilityFor(later, "pm").pending.map((entry) => entry.id) : [],
      focusUnlocked: focus ? eligibilityFor(focus, "pm").unlocked || focus.kind !== "additional" : true
    };
  });
  assert.ok(result.laterId, "the PM track has a later item with earlier PM items");
  for (const id of result.earlierIds) assert.ok(result.pendingIds.includes(id), `${id} is pending before ${result.laterId}`);
  assert.equal(result.focusUnlocked, true);
});

test("the Pending by role panel lists each role with collapsed groups and counts the architect items before the current Scaler topic", async (t) => {
  const page = await openWithProgress(t, {});
  const groups = page.locator("#focus-list li details.pending-role");
  assert.equal(await groups.count(), 3, "one pending list inside each role card");
  for (let i = 0; i < 3; i += 1) assert.equal(await groups.nth(i).getAttribute("open"), null, "each group starts collapsed");
  const architectSummary = await groups.nth(0).locator("> summary").innerText();
  assert.match(architectSummary, /Pending topics\s+\d+/);
  const count = Number(architectSummary.match(/(\d+)\s*$/)[1]);
  assert.ok(count > 0, "architect items are pending before the current Scaler topic");
});

test("Scaler topics are never locked by role items", async (t) => {
  const page = await openWithProgress(t, {});
  const scalerUnlocked = await page.evaluate(() => eligibilityFor(itemById.get("S035")).unlocked);
  assert.equal(scalerUnlocked, true);
});
